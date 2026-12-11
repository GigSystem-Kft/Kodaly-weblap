import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { MATCHING_PAIRS, QUIZ_QUESTIONS } from '../src/data/musicData.ts';
import { formatHungarianPitchText } from '../src/utils/noteNotation.ts';

const browser = await chromium.launch({headless:true});
const root='http://127.0.0.1:4173/';
const context=await browser.newContext({viewport:{width:1280,height:900}});
const page=await context.newPage();
const failures=[];
async function checkAccessibility(page, label) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const serious = results.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
  if (serious.length) {
    const details = serious.map(v => `${v.id}: ${v.nodes.length} elem – ${v.help}; ${v.nodes.slice(0, 45).map(node => `${node.target.join(' ')}: ${node.failureSummary?.slice(0, 300)}`).join(' | ')}`).join('; ');
    failures.push(`WCAG ${label}: ${details}`);
    console.error(`WCAG ${label}: ${details}`);
  }
  console.log(`Accessibility ${label}: ${results.violations.length} total findings, ${serious.length} serious/critical`);
}

try {
  await page.goto(root,{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Zeneelméleti Műhely'}).waitFor();
  const siteBrand = page.getByRole('button', {name:'Zeneelméleti Műhely – vissza a tananyag főoldalára'});
  const siteLogo = siteBrand.getByRole('img',{name:'Zeneelméleti Műhely – Zenei Ismeretek és Oktatási Portál'});
  await siteLogo.waitFor();
  if (!await siteLogo.evaluate(img => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0)) {
    throw new Error('Header brand image did not decode correctly');
  }
  console.log('Guest: branded header image loaded');
  console.log('Guest: landing page loaded');
  await checkAccessibility(page, 'főoldal');

  // PWA: the install manifest, generated icons and cached public shell must
  // work offline without ever storing authenticated API responses.
  const pwaContext=await browser.newContext({serviceWorkers:'allow'});
  const pwaPage=await pwaContext.newPage();
  try {
    await pwaPage.goto(root,{waitUntil:'domcontentloaded'});
    const manifest=await pwaPage.evaluate(async () => {
      const response=await fetch('/manifest.webmanifest');
      if(!response.ok) throw new Error('PWA manifest is absent');
      return response.json();
    });
    if(manifest.display!=='standalone' || manifest.lang!=='hu' ||
       !manifest.icons.some(i=>i.sizes==='192x192') ||
       !manifest.icons.some(i=>i.sizes==='512x512'))
      throw new Error('PWA manifest has incomplete install metadata');
    for (const filename of ['/icons/pwa-192.png','/icons/pwa-512.png','/icons/apple-touch-icon.png']) {
      const result=await pwaPage.evaluate(async name => {
        const response=await fetch(name);
        const content=new Uint8Array(await response.arrayBuffer());
        return {ok:response.ok,signature:[...content.slice(0,8)]};
      }, filename);
      if(!result.ok || result.signature.join(',')!=='137,80,78,71,13,10,26,10')
        throw new Error('PWA PNG icon is missing or malformed: '+filename);
    }
    await pwaPage.evaluate(async () => {
      if(!('serviceWorker' in navigator)) throw new Error('Browser has no service worker');
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_,reject) => setTimeout(() => reject(new Error('PWA registration did not activate')), 12000))
      ]);
    });
    await pwaPage.waitForFunction(() => navigator.serviceWorker.controller !== null, null, {timeout:15000});
    const initialCache=await pwaPage.evaluate(async () => {
      const keys=await caches.keys();
      const pwa=keys.filter(name=>name.startsWith('zm-public-shell-'));
      if(pwa.length!==1) throw new Error('Invalid PWA cache count: '+pwa.length);
      const cache=await caches.open(pwa[0]);
      const urls=(await cache.keys()).map(request=>new URL(request.url).pathname);
      return urls;
    });
    if (!initialCache.includes('/index.html') ||
        !initialCache.includes('/manifest.webmanifest') ||
        !initialCache.includes('/vendor/opensheetmusicdisplay.min.js') ||
        !initialCache.some(url=>url.startsWith('/assets/') && url.endsWith('.js')) ||
        initialCache.some(url=>url.startsWith('/api/')))
      throw new Error('PWA shell cache incomplete or contains a private API route');
    await pwaContext.setOffline(true);
    await pwaPage.reload({waitUntil:'domcontentloaded'});
    await pwaPage.getByRole('heading',{name:'Zeneelméleti Műhely'}).waitFor();
    await pwaPage.getByRole('button',{name:'Kurzus indítása'}).click();
    await pwaPage.getByText('Ritmus', {exact:false}).first().waitFor();
    const cacheOffline=await pwaPage.evaluate(async () => {
      const names=await caches.keys();
      const items=await Promise.all(names.filter(n=>n.startsWith('zm-public-shell-')).map(async name => {
        const cache=await caches.open(name);
        return (await cache.keys()).map(req=>new URL(req.url).pathname);
      }));
      return items.flat();
    });
    if(cacheOffline.some(url=>url.startsWith('/api/') || url.includes('progress') ||
        url.includes('auth/me')))
      throw new Error('Private API response was persisted by service worker');
    console.log('PWA: manifest, 192/512 PNG icons, offline lessons and private-API exclusion passed');
  } finally {
    await pwaContext.close();
  }


  await page.getByRole('button',{name:'Kurzus indítása'}).click();
  await page.getByRole('button',{name:'Mintaválasz megmutatása'}).first().click();
  if (await page.getByRole('button',{name:'Válasz elrejtése'}).count()!==1)
    throw new Error('Self-check answer did not open');
  await page.getByRole('button',{name:/1\.2 /}).first().click();
  await page.getByRole('heading',{name:'1.2 Ritmusképletek',exact:true}).waitFor();
  for(const name of ['szinkopa','eles','nyujtott','triola']) {
    if(await page.locator('img[src="/notation/ritmus/'+name+'.svg"]').count()!==1)
      throw new Error('1.2 missing/duplicate inline score: '+name);
  }
  if(await page.locator('section[aria-label="A lecke szemléltető képei"]').count()!==0)
    throw new Error('1.2 still has bottom illustration gallery');
  if (await page.getByRole('button',{name:'Válasz elrejtése'}).count()!==0)
    throw new Error('Self-check answer leaked to another subchapter');
  // New native 1.2a lesson: the existing React navigation, MusicXML and
  // Web Audio must work without navigating to a separate HTML page.
  await page.getByRole('button',{name:/1\.2a A szinkópa/}).click();
  await page.getByRole('heading',{name:'1.2a A szinkópa – interaktív mintafejezet',exact:true}).waitFor();
  await page.getByRole('heading',{name:'2. Hallgasd meg, érezd a különbséget!'}).waitFor();
  await page.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await page.locator('.musicxml-engraved-score svg').count()!==2)
    throw new Error('1.2a did not render both MusicXML comparison scores');
  await page.getByRole('button',{name:'Meghallgatom'}).first().click();
  await page.getByText(/Egyenletes nyolcadok – lejátszás indítva/).waitFor();
  await page.getByRole('button',{name:'Leállítás'}).click();
  await page.getByRole('button',{name:'Titkos ritmus lejátszása'}).click();
  const blindPlaybackStatus=page.locator('#szinkopa-hallgasd [role="status"]');
  await blindPlaybackStatus.getByText('Hangzó feladat – lejátszás indítva', {exact:false}).waitFor();
  await page.getByRole('button',{name:'Újrahallgatom'}).click();
  const replayMessage=(await blindPlaybackStatus.textContent())||'';
  if(!replayMessage.startsWith('Hangzó feladat –') ||
     replayMessage.includes('Szinkópa') || replayMessage.includes('Egyenletes nyolcadok'))
    throw new Error('Blind ear exercise exposes its answer through audio status');
  if(await page.locator('input[name^="szinkopa-quiz-"]').count()!==12)
    throw new Error('1.2a knowledge check does not contain four three-choice questions');
  await checkAccessibility(page, 'szinkópa mintafejezet');
  console.log('1.2a: native lesson, both MusicXML scores, audio controls and knowledge check passed');

  // The second lesson must use the SAME React template, score engine and audio scheduler.
  await page.getByRole('button',{name:/1\.2b A nyújtott és az éles ritmus/}).click();
  await page.getByRole('heading',{name:'1.2b A nyújtott és az éles ritmus – interaktív tananyag',exact:true}).waitFor();
  const dottedLesson=page.locator('article[aria-label="Interaktív nyújtott és éles ritmus mintafejezet"]');
  await dottedLesson.getByRole('heading',{name:'2. Hallgasd meg, érezd a különbséget!'}).waitFor();
  await dottedLesson.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await dottedLesson.locator('.musicxml-engraved-score svg').count()!==2)
    throw new Error('1.2b needs two OSMD MusicXML scores with dotted quarters');
  if(await dottedLesson.locator('.vf-stavenote').count()!==4)
    throw new Error('1.2b must contain exactly two score noteheads in each pattern');
  await dottedLesson.getByRole('button',{name:'Meghallgatom'}).first().click();
  await dottedLesson.getByText(/Nyújtott ritmus – lejátszás indítva/).waitFor();
  await dottedLesson.getByRole('button',{name:'Titkos ritmus lejátszása'}).click();
  await dottedLesson.getByRole('button',{name:'Újrahallgatom'}).click();
  const hidden=(await dottedLesson.locator('#nyujtott-eles-hallgasd [role="status"]').textContent())||'';
  if(!hidden.startsWith('Hangzó feladat –') || hidden.includes('Nyújtott ritmus') || hidden.includes('Éles ritmus'))
    throw new Error('1.2b hidden listening answers are disclosed');
  if(await dottedLesson.locator('input[name^="nyujtott-eles-quiz-"]').count()!==12)
    throw new Error('1.2b knowledge check needs four questions with three options');
  await checkAccessibility(page,'nyújtott és éles ritmus mintafejezet');
  console.log('1.2b: shared rhythm template, dotted MusicXML, playback, listening and quiz passed');

  // Third lesson extends the shared score engine to real 3:2 tuplet notation.
  await page.getByRole('button',{name:/1\.2c A triola/}).click();
  await page.getByRole('heading',{name:'1.2c A triola – interaktív tananyag',exact:true}).waitFor();
  const triolaLesson=page.locator('article[aria-label="Interaktív triola mintafejezet"]');
  await triolaLesson.getByRole('heading',{name:'3. Értsd meg a ritmust!'}).waitFor();
  await triolaLesson.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await triolaLesson.locator('.musicxml-engraved-score svg').count()!==2)
    throw new Error('1.2c needs two actual OSMD MusicXML scores');
  if(await triolaLesson.locator('.vf-stavenote').count()!==10)
    throw new Error('1.2c score must contain four eighths versus six triplet eighths');
  await triolaLesson.getByRole('button',{name:'Meghallgatom'}).last().click();
  await triolaLesson.getByText(/Hármas osztás – két triola – lejátszás indítva/).waitFor();
  await triolaLesson.getByRole('button',{name:'Titkos ritmus lejátszása'}).click();
  await triolaLesson.getByRole('button',{name:'Újrahallgatom'}).click();
  const blindTriola=(await triolaLesson.locator('#triola-hallgasd [role="status"]').textContent())||'';
  if(!blindTriola.startsWith('Hangzó feladat –') ||
     blindTriola.includes('Hármas osztás') || blindTriola.includes('Kettős osztás'))
    throw new Error('1.2c ear training discloses the triplet answer');
  if(await triolaLesson.locator('input[name^="triola-quiz-"]').count()!==12)
    throw new Error('1.2c knowledge check must have four three-choice questions');
  await checkAccessibility(page,'triola mintafejezet');
  console.log('1.2c: true 3:2 MusicXML triplets, audio, cards and blind ear test passed');

  // 1.2d: A secret dictation must not expose the solution until checked.
  await page.getByRole('button',{name:/1\.2d Ritmusdiktálás és önálló ritmusalkotás/}).click();
  const workshop=page.locator('article[aria-label="Interaktív ritmusdiktálás és ritmusalkotás műhely"]');
  await workshop.getByRole('heading',{name:'Ritmusdiktálás és saját ritmusalkotás'}).waitFor();
  await workshop.getByRole('button',{name:'Titkos ritmus meghallgatása'}).click();
  await workshop.getByText(/Hangzó diktálás – lejátszás indítva/).waitFor();
  if(await workshop.getByText(/A helyes ritmus:/).count()!==0)
    throw new Error('1.2d dictation reveals target before answer');
  const palette=workshop.locator('section[aria-label="Ritmuskártyák és kotta"]');
  await palette.getByRole('button',{name:/TÁ · negyed/}).click();
  await palette.getByRole('button',{name:/TÁ · negyed/}).click();
  await palette.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await palette.locator('.vf-stavenote').count()!==2)
    throw new Error('1.2d notation of two quarters failed');
  await workshop.getByRole('button',{name:'Lejegyzés ellenőrzése'}).click();
  await workshop.getByText(/A helyes ritmus:/).waitFor();
  if(await workshop.locator('.musicxml-engraved-score svg').count()!==2)
    throw new Error('1.2d dictation did not reveal the correct score after checking');
  await workshop.getByRole('button',{name:'Saját ritmus alkotása'}).click();
  const levelSelect=workshop.getByRole('combobox',{name:'Ritmusműhely nehézségi szintje'});
  await levelSelect.selectOption('kozep');
  await palette.getByRole('button',{name:/TÁ · negyed/}).click();
  await palette.getByRole('button',{name:/TÁ · negyed/}).click();
  await palette.getByRole('button',{name:/Negyedszünet/}).click();
  await palette.getByRole('button',{name:/TÁ · negyed/}).click();
  await palette.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await palette.locator('.vf-stavenote').count()!==4)
    throw new Error('1.2d two-bar score must contain three notes and one quarter rest');
  if(await palette.locator('[aria-label*="szünet – nincs hang"]').count()!==1)
    throw new Error('1.2d rest must be accessible and non-playable');
  await workshop.getByRole('button',{name:'Saját ritmus meghallgatása'}).click();
  await workshop.getByText(/Saját ritmus – lejátszás indítva/).waitFor();
  const downloadWait=page.waitForEvent('download');
  await workshop.getByRole('button',{name:'MusicXML letöltése'}).click();
  const musicDownload=await downloadWait;
  if(musicDownload.suggestedFilename()!=='sajat-ritmus-2-4-2-utem.musicxml')
    throw new Error('1.2d export must include the two-bar score');

  // Advanced: four different bars, true triplets, rests and dotted rhythm.
  await levelSelect.selectOption('halado');
  for(const name of [
    /TRI–O–LA · triola/, /TÁ · negyed/,
    /Negyedszünet/, /TÁ · negyed/,
    /TÁM · pontozott negyed/, /ti · nyolcad/,
    /TÁ · negyed/, /TRI–O–LA · triola/
  ])await palette.getByRole('button',{name}).click();
  await palette.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await palette.locator('.vf-stavenote').count()!==12)
    throw new Error('1.2d four-bar rhythm must contain two triplets and a rest');
  await workshop.getByRole('button',{name:'Saját ritmus meghallgatása'}).click();
  const fourBarDownload=page.waitForEvent('download');
  await workshop.getByRole('button',{name:'MusicXML letöltése'}).click();
  if((await fourBarDownload).suggestedFilename()!=='sajat-ritmus-2-4-4-utem.musicxml')
    throw new Error('1.2d four-bar export filename mismatch');

  await checkAccessibility(page,'ritmusdiktálás és alkotás');
  console.log('1.2d: hidden dictation, checked answer, custom rhythm, real MusicXML and export passed');



  await page.getByRole('button',{name:/1\.1 /}).first().click();
  await page.getByRole('heading',{name:'1.1 Ritmus, ritmusértékek, szünetek',exact:true}).waitFor();
  for(const name of ['egesz','fel','negyed','nyolcad','tizenhatod','szunetek']) {
    if(await page.locator('img[src="/notation/ritmus/'+name+'.svg"]').count()!==1)
      throw new Error('1.1 missing/duplicate inline score: '+name);
  }
  if(await page.locator('section[aria-label="A lecke szemléltető képei"]').count()!==0)
    throw new Error('1.1 still has bottom illustration gallery');
  await checkAccessibility(page, 'alapfejezet');
  await page.getByRole('button',{name:'Alfejezet tanulmányozva'}).click();
  await page.getByText('Tanulmányozottnak jelölve').waitFor();
  await page.getByRole('button',{name:'Fejezet Teljesítése'}).click();
  await page.getByText('Teljesítve',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Vissza a fejezetekhez'}).click();
  const keyboardChapter=page.locator('[role="button"][tabindex="0"]').first();
  await keyboardChapter.focus();
  await keyboardChapter.press('Enter');
  await page.getByText('Tanulmányozottnak jelölve').waitFor();
  await page.getByText('Teljesítve',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Vissza a fejezetekhez'}).click();
  console.log('Guest: chapter and subchapter completion preserved; keyboard chapter navigation OK');

  // A-12/A-19: the overview must count all five core chapters AND the four
  // extended modules, and each extended module's completion must persist.
  await page.getByText('TELJESÍTVE: 1/9 TANANYAGEGYSÉG').waitFor();
  const modules = [
    'Kreatív zenei nevelés', 'Zenetörténet',
    'Ének-zene tantárgy-pedagógia', 'Zenei kifejezések'
  ];
  for (let i=0; i<modules.length; i++) {
    const title = modules[i];
    await page.getByRole('button',{name:new RegExp(title)}).click();
    await page.getByRole('heading',{name:title,exact:true}).waitFor();
    if(title==='Zenetörténet'){
      await page.getByRole('button',{name:/Ókor és az európai zene kezdetei/}).click();
      await page.getByRole('heading',{name:'Zenetörténeti elemzés és hangzó műhely'}).waitFor();
      await page.getByRole('heading',{name:'Két összehasonlítható hangzó példa'}).waitFor();
      const modelA=page.getByRole('button',{name:'A – Egyetlen énekszerű dallamvonal lejátszása'});
      await modelA.click();
      const modelStop=page.getByRole('button',{name:'A – Egyetlen énekszerű dallamvonal leállítása'});
      await modelStop.waitFor({timeout:5000});
      if(await modelStop.getAttribute('aria-pressed')!=='true')
        throw new Error('Zenetörténet: WebAudio player has no accessible active state');
      await modelStop.click();
      await page.getByRole('button',{name:'B – Ugyanez a dallam külön kísérő réteggel lejátszása'}).click();
      await page.getByRole('button',{name:'B – Ugyanez a dallam külön kísérő réteggel leállítása'}).click();
      await page.getByRole('heading',{name:'Kipróbálható tanítási forgatókönyv'}).waitFor();
      await page.getByText('Valódi zenetörténeti művek – külső hallgatási források').waitFor();
      await page.getByRole('button',{name:/Középkor/}).click();
      await page.getByRole('button',{name:'B – Egyszerű, párhuzamos kétszólamú modell lejátszása'}).waitFor();
      await page.getByRole('button',{name:/Középkor/}).click();
      await page.getByPlaceholder('Például: Bach, motetta, romantika…').fill('osztinátó');
      await page.getByRole('button',{name:/20. század és napjaink/}).waitFor();
      await page.getByPlaceholder('Például: Bach, motetta, romantika…').fill('');
      console.log('History: 7 detailed eras, original A/B WebAudio, source recordings and extended search OK');
    }
    if(title==='Ének-zene tantárgy-pedagógia'){
      await page.getByRole('heading',{name:'Módszertani magyarázat és alkalmazás'}).first().waitFor();
      await page.getByRole('heading',{name:'Kipróbálható mikrotanítási forgatókönyv'}).first().waitFor();
      await page.getByRole('button',{name:/Kodály zenepedagógiai koncepciója/}).click();
      const visual=page.getByRole('img',{name:/Saját szerkesztésű négyfokú pedagógiai folyamatábra/});
      await visual.waitFor();
      const loaded=await visual.evaluate(img=>img instanceof HTMLImageElement && img.complete && img.naturalWidth>0);
      if(!loaded)throw new Error('Original pedagogy SVG did not load from static assets');
      const originalSource=page.getByRole('link',{name:/Kodály zenepedagógiai koncepciója – eredeti egyetemi forrás/});
      if(!((await originalSource.getAttribute('href'))??'').endsWith('#page=20'))
        throw new Error('Pedagogy PDF link must point to the exact printed book page');
      await page.getByLabel('Keresés a feldolgozott tananyagban').fill('szolmizáció');
      await page.getByRole('heading',{name:'Módszertani magyarázat és alkalmazás'}).first().waitFor();
      await page.getByLabel('Keresés a feldolgozott tananyagban').fill('');
      console.log('Pedagogy: 17 detailed cases, original SVG and exact source-page link are visible');
    }
    await page.getByRole('button',{name:'Modul tanulmányozva'}).click();
    await page.getByText('Tanulmányozottnak jelölve').waitFor();
    await page.getByRole('button',{name:'Vissza a tananyaghoz'}).click();
    await page.getByText('TELJESÍTVE: '+(i+2)+'/9 TANANYAGEGYSÉG').waitFor();
  }
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByText('TELJESÍTVE: 5/9 TANANYAGEGYSÉG').waitFor();
  console.log('Guest: all four extended modules navigate and retain completion in nine-unit overview');

  // A-12: complete the four remaining core chapters and verify 9/9
  // survives a full reload. The separate signed-in server check remains open.
  for (let index = 1; index < 5; index++) {
    await page.locator('[role="button"][tabindex="0"]').nth(index).click();
    if(index===3) {
      // The collection score MUST be engraved by OSMD from MusicXML, not the
      // previous hard-coded five lines and notehead ellipses.
      const engraved=page.locator('.musicxml-engraved-score');
      await engraved.locator('.vf-stavenote').first().waitFor({timeout:20000});
      if(await engraved.locator('.vf-stavenote').count()!==4)
        throw new Error('Biton MusicXML did not engrave all four noteheads');
      await page.getByRole('button',{name:'Pentaton – öt hang'}).click();
      await page.waitForTimeout(500);
      const diagnostics=await page.evaluate(()=>{
        const groups=[...document.querySelectorAll('.musicxml-engraved-score .vf-stavenote')];
        return {count:groups.length,roles:groups.map(g=>g.getAttribute('role')),
          errors:[...document.querySelectorAll('[role="alert"]')].map(e=>e.textContent),
          svgCount:document.querySelectorAll('.musicxml-engraved-score svg').length};
      });
      console.log('MusicXML pentaton diagnostic:',JSON.stringify(diagnostics));
      if(diagnostics.count!==9)
        throw new Error('Pentaton OSMD note count: '+diagnostics.count+'; errors: '+diagnostics.errors.join('; '));
      const note=engraved.locator('.vf-stavenote').first();
      await note.click();
      if(await note.getAttribute('role')!=='button' || await note.getAttribute('tabindex')!=='0')
        throw new Error('OSMD notehead is not keyboard accessible');
      console.log('Guest: genuine OSMD MusicXML notation renders biton and pentaton, interactive noteheads work');
    }
    if(index===1) {
      for(const name of ['kulcsok','vonalkoz']) {
        const imgs=page.locator('img[src="/notation/hangok-kulcsok/'+name+'.svg"]');
        if(await imgs.count()!==1)
          throw new Error('2.1 inline score missing: '+name);
      }
      if(await page.locator('section[aria-label="A lecke szemléltető képei"]').count()!==0)
        throw new Error('2.1 has a duplicate bottom gallery');

    }
    await page.getByRole('button',{name:'Fejezet Teljesítése'}).click();
    await page.getByRole('button',{name:'Vissza a fejezetekhez'}).click();
    await page.getByText('TELJESÍTVE: '+(index+5)+'/9 TANANYAGEGYSÉG').waitFor();
  }
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByText('TELJESÍTVE: 9/9 TANANYAGEGYSÉG').waitFor();
  console.log('Guest: all nine learning units remain complete after full reload');


  await page.getByRole('button',{name:/02\. Szókártyák/}).click();
  await page.getByRole('heading',{name:'Zenei Szakkifejezések Gyakorlása'}).waitFor();
  const flashcard=page.locator('[aria-label^="Szókártya:"]');
  await flashcard.waitFor();
  await flashcard.focus();
  await flashcard.press('Enter');
  if(await flashcard.getAttribute('aria-pressed') !== 'true') {
    throw new Error('Flashcard not operable with keyboard Enter');
  }
  console.log('Guest: flashcards keyboard interaction OK');

  await page.getByRole('button',{name:/03\. Játék/}).click();
  await page.getByRole('heading',{name:/Párosítás|Párosítsd össze/}).waitFor();
  console.log('Guest: matching screen loaded');
  // Complete the randomized round by matching visible terms against the actual
  // source bank. This verifies successful completion, not only initial rendering.
  const termButtons = page.getByRole('button', { name: /^Fogalom:/ });
  await termButtons.first().waitFor({ state: 'visible' });
  const initialPairs = await termButtons.count();
  if (initialPairs < 1 || initialPairs > 6)
    throw new Error('Unexpected matching round size: ' + initialPairs);
  const normalized = text => text.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('hu-HU');
  for (const [label, selector] of [
    ['terms', page.getByRole('button', { name: /^Fogalom:/ })],
    ['answers', page.getByRole('button', { name: /^Jelentés:/ })]
  ]) {
    const values = (await selector.allTextContents()).map(normalized);
    if (values.length !== initialPairs || new Set(values).size !== values.length)
      throw new Error('Ambiguous or missing visible matching ' + label);
  }
  if (initialPairs > 1) {
    const firstTerm = termButtons.first();
    const firstLabel = (await firstTerm.textContent())?.trim();
    const firstCandidates = MATCHING_PAIRS.filter(pair => pair.term === firstLabel);
    const wrongAnswer = [];
    for (const answer of await page.getByRole('button', { name: /^Jelentés:/ }).all()) {
      const answerText = (await answer.textContent())?.trim();
      if (answerText && !firstCandidates.some(pair => pair.match === answerText))
        wrongAnswer.push(answer);
    }
    if (!wrongAnswer.length) throw new Error('No nonmatching answer available to exercise mistake feedback');
    await firstTerm.click();
    await wrongAnswer[0].click();
    if ((await page.getByRole('status').textContent())?.trim() !== 'Ez a két elem nem tartozik össze. Próbáld újra!')
      throw new Error('Incorrect matching attempt lacks accessible feedback');
    if ((await firstTerm.getAttribute('aria-pressed')) !== 'false')
      throw new Error('Incorrect matching attempt was not deselected immediately');
    // A former 500 ms reset timer used to erase a fresh choice after a mistake.
    await firstTerm.click();
    await page.waitForTimeout(550);
    if ((await firstTerm.getAttribute('aria-pressed')) !== 'true')
      throw new Error('Fresh selection was erased after the previous mistake');
  }
  for (let index = 0; index < initialPairs; index++) {
    const term = termButtons.nth(index);
    const termLabel = (await term.textContent())?.trim();
    const candidatePairs = MATCHING_PAIRS.filter(pair => pair.term === termLabel);
    const matching = [];
    for (const candidate of candidatePairs) {
      const answer = page.getByRole('button', { name: 'Jelentés: ' + candidate.match, exact: true });
      if (await answer.count() === 1 && await answer.isEnabled()) matching.push(answer);
    }
    if (matching.length !== 1)
      throw new Error('Cannot uniquely resolve visible matching term: ' + termLabel);
    await term.click();
    await matching[0].click();
    const spokenFeedback = (await page.getByRole('status').textContent())?.trim();
    if (spokenFeedback !== `Helyes párosítás! ${index + 1} / ${initialPairs} pár megtalálva.`)
      throw new Error('Accessible matching announcement mismatch: ' + spokenFeedback);
  }
  await page.getByRole('heading', { name: 'Gratulálok! Sikeres Párosítás!' }).waitFor();
  await page.getByRole('button', { name: 'Új játék indítása' }).click();
  await page.getByText('Megtalált párok:').waitFor();
  if ((await page.getByRole('status').textContent())?.trim())
    throw new Error('Matching restart retained stale spoken feedback');
  if (await page.getByRole('heading', { name: 'Gratulálok! Sikeres Párosítás!' }).count())
    throw new Error('Matching restart did not clear completion state');
  console.log('Guest: full matching round completed and restarted');

  // Guest achievements must survive an actual browser reload, not just
  // navigation. Check both matching IDs and XP.
  await page.waitForFunction(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('kodaly_progress') || 'null');
      return saved && Array.isArray(saved.matchingCompleted) &&
        saved.matchingCompleted.length >= 1 && saved.xp > 0;
    } catch { return false; }
  });
  const beforeReload = await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('kodaly_progress'));
    return { matchingCompleted: [...saved.matchingCompleted].sort(), xp: saved.xp };
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Zeneelméleti Műhely' }).waitFor();
  const afterReload = await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('kodaly_progress'));
    return { matchingCompleted: [...saved.matchingCompleted].sort(), xp: saved.xp };
  });
  if (JSON.stringify(afterReload) !== JSON.stringify(beforeReload))
    throw new Error('Guest matching achievements were lost or changed after reload');
  console.log('Guest: matching progress and XP persist across browser reload');


  await page.getByRole('button',{name:/04\. Teszt/}).click();
  await page.getByRole('heading',{name:'Interaktív Ellenőrző Teszt'}).waitFor();
  const category=page.locator('#quiz-chapter');
  // A-03: don't just render the fourth and fifth chapter quizzes. Complete
  // both actual randomized sessions using the correct keys from the source
  // bank, verify each graded answer and retain the saved 100% attempts.
  // This is a technical correctness check, NOT independent music proofreading.
  for (const [chapterId, grade] of [
    ['hangkeszletek','04. hangkészletek'],
    ['hetfoku-hangsorok','05. hangsorok és hármashangzatok']
  ]) {
    await category.selectOption(chapterId);
    await page.getByText(/Kérdés 1 \/ /).waitFor();
    if (await page.getByRole('heading',{name:'Ehhez a témakörhöz még nincs kérdés'}).count())
      throw new Error('Empty A-03 topic quiz: '+chapterId);
    const bank=QUIZ_QUESTIONS.filter(q=>q.chapterId===chapterId);
    if(bank.length<5)throw new Error('A-03 topic bank lacks breadth: '+chapterId+' ('+bank.length+')');
    const roundLength=Math.min(15,bank.length);
    if(grade.startsWith('04.'))await checkAccessibility(page,'04. hangkészletek kvíz');
    else await checkAccessibility(page,'05. hangsorok kvíz');
    const completedBefore=await page.evaluate(id=>
      (JSON.parse(localStorage.getItem('kodaly_progress')||'null')?.quizAttempts??[])
        .filter(a=>a.chapterId===id).length,chapterId);
    for(let index=0;index<roundLength;index++){
      await page.getByText('Kérdés '+(index+1)+' / '+roundLength,{exact:true}).waitFor();
      const shownPrompt=await page.locator('h3.text-xl.font-bold.text-white').innerText();
      const options=page.locator('div.space-y-3.mb-6 > button');
      const shownOptions=(await options.locator('span').allTextContents()).map(x=>x.trim());
      const matches=bank.filter(item=>
        formatHungarianPitchText(item.question)===shownPrompt &&
        JSON.stringify(item.options.map(x=>formatHungarianPitchText(x)))===JSON.stringify(shownOptions));
      if(!matches.length)
        throw new Error('A-03 visible quiz key cannot be identified: '+chapterId+' / '+shownPrompt);
      const keys=new Set(matches.map(item=>item.correctIndex));
      if(keys.size!==1)throw new Error('A-03 contradictory keys: '+chapterId+' / '+shownPrompt);
      const correctIndex=[...keys][0];
      await options.nth(correctIndex).click();
      await page.getByText('Magyarázat',{exact:true}).waitFor();
      if(!(await options.nth(correctIndex).getAttribute('class')||'').includes('border-emerald-500'))
        throw new Error('A-03 correct option not marked correct: '+chapterId+' / '+shownPrompt);
      await page.getByRole('button',{
        name:index===roundLength-1?'Kvíz befejezése':'Következő kérdés'
      }).click();
    }
    await page.getByRole('heading',{name:'Kvíz Teljesítve!'}).waitFor();
    await page.waitForFunction(({id,before,count})=>{
      const saved=JSON.parse(localStorage.getItem('kodaly_progress')||'null');
      const entries=(saved?.quizAttempts??[]).filter(a=>a.chapterId===id);
      return entries.length===before+1 &&
        entries[entries.length-1]?.correct===count &&
        entries[entries.length-1]?.total===count &&
        entries[entries.length-1]?.score===100;
    },{id:chapterId,before:completedBefore,count:roundLength});
    console.log('Guest: '+grade+' chapter quiz graded '+roundLength+
      '/'+roundLength+' correct and saved a 100% practice attempt');
  }
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Zeneelméleti Műhely'}).waitFor();
  const topicSummary=await page.evaluate(()=>{
    const saved=JSON.parse(localStorage.getItem('kodaly_progress')||'null');
    return ['hangkeszletek','hetfoku-hangsorok'].map(id=>{
      const entry=(saved?.quizAttempts??[]).filter(a=>a.chapterId===id).at(-1);
      return {id,valid:!!entry && entry.score===100 && entry.correct===entry.total && entry.total>=5};
    });
  });
  if(topicSummary.some(item=>!item.valid))
    throw new Error('A-03 completed chapter practice attempts lost after reload: '+JSON.stringify(topicSummary));
  await page.getByRole('button',{name:/04\. Teszt/}).click();
  await page.getByRole('heading',{name:'Interaktív Ellenőrző Teszt'}).waitFor();
  console.log('Guest: A-03 both subject quiz attempts survive full reload');

  // Hungarian octave notation in the *rendered* G-clef quiz, not only source data.
  // The chapter quiz is randomized; visit its entire question set if needed.
  await category.selectOption('hangok-kulcsok');
  await page.getByText(/Kérdés 1 \/ /).waitFor();
  const chapterQuestionCount=Number((await page.locator('span').filter({hasText:/^Kérdés 1 \/ \d+$/}).first().textContent())?.match(/\/ (\d+)/)?.[1]);
  if(!Number.isInteger(chapterQuestionCount)||chapterQuestionCount<1||chapterQuestionCount>15)
    throw new Error('Unexpected G-clef quiz length: '+chapterQuestionCount);
  let sawGclefQuestion=false;
  for(let index=0;index<chapterQuestionCount;index++){
    const title=(await page.locator('h3').filter({hasText:'Mi a G-kulcs második vonalának hangja?'}).count());
    if(title){
      const answers=await page.locator('div.space-y-3.mb-6 > button > span').allTextContents();
      if(JSON.stringify([...answers].sort())!==JSON.stringify(['G′','C′','F','A'].sort()))
        throw new Error('G-clef quiz still renders legacy note names: '+answers.join(', '));
      sawGclefQuestion=true;
      break;
    }
    await page.locator('div.space-y-3.mb-6 > button').first().click();
    await page.getByRole('button',{name:index===chapterQuestionCount-1?'Kvíz befejezése':'Következő kérdés'}).click();
  }
  if(!sawGclefQuestion)
    throw new Error('G-clef second-line question was absent from the entire chapter quiz');
  console.log('Guest: G-clef second-line answers render G′, C′, F, A, not MIDI octave numbers');
  // A-17: completing a whole mixed round with 15 wrong answers must
  // retain all 15 question IDs, not silently clip the last three.
  await category.selectOption('all');
  await page.getByText('Kérdés 1 / 15').waitFor();
  const mixedBefore = await page.evaluate(() =>
    (JSON.parse(localStorage.getItem('kodaly_progress')||'null')?.quizAttempts??[])
      .filter(a => a.chapterId === 'vegyes-gyakorlas').length);
  for (let n=0; n<15; n++) {
    const question = await page.locator('h3.text-xl.font-bold.text-white').innerText();
    const answers = page.locator('div.space-y-3.mb-6 button');
    const visibleOptions = (await answers.allTextContents()).map(s => s.trim());
    // Some pedagogical banks reuse a question prompt with different option
    // sets. Matching solely by prompt can select the *correct* answer, making
    // the 15-errors persistence test intermittent and misleading.
    const candidates = QUIZ_QUESTIONS.filter(item => item.question === question &&
      JSON.stringify(item.options.map(s => s.trim())) === JSON.stringify(visibleOptions));
    if (!candidates.length || visibleOptions.length < 2)
      throw new Error('Cannot identify visible quiz item and options: '+question+
        ' | '+JSON.stringify(visibleOptions));
    const indexes = new Set(candidates.map(item => item.correctIndex));
    if (indexes.size !== 1)
      throw new Error('Conflicting answer keys for identical quiz question and options: '+question);
    const correctIndex = [...indexes][0];
    const wrongOption = (correctIndex + 1) % visibleOptions.length;
    if(n===0){
      // Two synchronous click events must count as a single mistaken answer.
      await answers.nth(wrongOption).evaluate(el => { el.click(); el.click(); });
      await page.waitForFunction(index =>
        document.querySelectorAll('div.space-y-3.mb-6 button')[index]
          ?.classList.contains('border-rose-500'), wrongOption);
    } else {
      await answers.nth(wrongOption).click();
    }
    // The selected wrong answer must actually be marked as incorrect before
    // advancing, otherwise the final progress assertion has no meaning.
    const feedbackClass = await answers.nth(wrongOption).getAttribute('class') || '';
    if (!feedbackClass.includes('border-rose-500'))
      throw new Error('Expected wrong-answer feedback was not shown for: '+question);
    const next = page.getByRole('button',{name:n===14 ? 'Kvíz befejezése' : 'Következő kérdés'});
    if (n===1 || n===14) {
      // Rapid clicks must neither skip a question nor create duplicate history.
      await next.evaluate(el => { el.click(); el.click(); });
    } else {
      await next.click();
    }
    if(n<14) await page.getByText(`Kérdés ${n+2} / 15`).waitFor();
  }
  await page.getByRole('heading',{name:'Kvíz Teljesítve!'}).waitFor();
  const mixedAfter = await page.evaluate(() =>
    (JSON.parse(localStorage.getItem('kodaly_progress')||'null')?.quizAttempts??[])
      .filter(a => a.chapterId === 'vegyes-gyakorlas').length);
  if(mixedAfter !== mixedBefore+1)
    throw new Error('Double clicking Finish recorded duplicate quiz attempts: '+
      mixedBefore+' → '+mixedAfter);
  try {
    await page.waitForFunction(() => {
      const value=JSON.parse(localStorage.getItem('kodaly_progress')||'null');
      const attempts=value?.quizAttempts??[];
      return attempts.some(attempt => attempt.chapterId==='vegyes-gyakorlas' &&
        attempt.correct===0 && attempt.total===15 &&
        attempt.wrongQuestionIds?.length===15);
    }, null, { timeout: 5000 });
  } catch {
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('kodaly_progress') || 'null'));
    throw new Error('15-error quiz summary missing or invalid: '+JSON.stringify({
      quizAttempts:saved?.quizAttempts?.slice(-3), quizScores:saved?.quizScores
    }));
  }
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => {
    const attempts=JSON.parse(localStorage.getItem('kodaly_progress')||'null')?.quizAttempts??[];
    return attempts.some(attempt => attempt.chapterId==='vegyes-gyakorlas' &&
      attempt.wrongQuestionIds?.length===15);
  });
  console.log('Guest: all 15 wrong quiz answers and question IDs persisted across reload');

  await page.getByRole('button',{name:/07\. Tankönyvek/}).click();
  await page.getByRole('button',{name:/Énekzene 1\. osztály/}).click();
  const search=page.locator('#textbook-search');
  await search.waitFor();
  await search.fill('ének');
  await page.waitForTimeout(200);
  const accentCount = await page.locator('article').count();
  if (accentCount === 0) throw new Error('Textbook search returned no matches');
  for (const variant of ['ÉNEK', 'enek', '  eNeK   ']) {
    await search.fill(variant);
    await page.waitForTimeout(100);
    const count = await page.locator('article').count();
    if (count !== accentCount) throw new Error(`Accent/case/whitespace search mismatch for "${variant}": ${count} vs ${accentCount}`);
  }
  await page.locator('article button').first().click();
  await page.getByRole('dialog').waitFor();
  await page.getByRole('button',{name:'Bezár'}).click();
  if(await page.getByRole('dialog').count()!==0) throw new Error('Textbook lightbox did not close');
  console.log('Guest: textbook search and lightbox OK');
  await checkAccessibility(page, 'tankönyv');
  // A-02: exercise all four grade textbooks, not only the first.
  // The live-server acceptance remains a separate release requirement.
  for (const grade of [2, 3, 4]) {
    await page.getByRole('button',{name:/07\. Tankönyvek/}).click();
    await page.getByRole('button',{name:new RegExp('Énekzene '+grade+'\\. osztály')}).click();
    const gradeSearch = page.locator('#textbook-search');
    await gradeSearch.waitFor();
    await gradeSearch.fill('ének');
    await page.waitForTimeout(150);
    const gradeAccentHits = await page.locator('article').count();
    if (gradeAccentHits === 0)
      throw new Error('Textbook '+grade+' has no searchable results for ének');
    for (const variant of ['ÉNEK', 'enek', '  eNeK   ']) {
      await gradeSearch.fill(variant);
      await page.waitForTimeout(100);
      const hits = await page.locator('article').count();
      if (hits !== gradeAccentHits)
        throw new Error('Textbook '+grade+' search differs for '+variant+
          ': '+hits+' vs '+gradeAccentHits);
    }
    await page.locator('article button').first().click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('button',{name:'Bezár'}).click();
    if (await page.getByRole('dialog').count() !== 0)
      throw new Error('Textbook '+grade+' lightbox did not close');
  }
  console.log('Guest: all four grade textbooks search accent/case/whitespace and page zoom/close work');

  await page.getByRole('button',{name:/06\. Profil/}).click();
  await page.getByRole('heading',{name:'Személyes tanulási napló'}).waitFor();
  console.log('Guest: personal learning dashboard loaded');
  const missedQuestions = page.locator('details').filter({hasText:'Átismétlendő kérdések (15)'});
  await missedQuestions.getByText('Átismétlendő kérdések (15)').click();
  if (await missedQuestions.locator('li').count()!==15)
    throw new Error('Learner dashboard does not show all 15 mistakes from the quiz');
  console.log('Guest: all 15 missed questions are reviewable in the learning dashboard');
  await checkAccessibility(page, 'tanulási profil');

  await page.getByRole('button',{name:/01\. Tananyag/}).click();
  await page.getByRole('button',{name:/09 Zenei kifejezések/}).click();
  await page.getByRole('heading',{name:'Zenei kifejezések'}).waitFor();
  await page.getByRole('button',{name:'Kedvencekhez adás'}).first().click();
  await page.getByRole('checkbox',{name:/Csak a megjelölt kedvencek/}).check();
  if(await page.locator('article').count()!==1) throw new Error('Glossary favorite filtering failed');
  await page.getByRole('button',{name:/Vissza a tananyaghoz/}).click();
  await page.getByRole('button',{name:/09 Zenei kifejezések/}).click();
  await page.getByRole('checkbox',{name:/Csak a megjelölt kedvencek/}).check();
  if(await page.locator('article').count()!==1) throw new Error('Glossary favorites lost on view remount');
  console.log('Guest: glossary favorites persist across page navigation');
  await checkAccessibility(page, 'fogalomtár');

  // A mobile touch device exercises actual click-to-open navigation without hover.
  const touchContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const touch=await touchContext.newPage();
  await touch.goto(root,{waitUntil:'domcontentloaded'});
  await touch.getByRole('button',{name:/07\. Tankönyvek/}).click();
  await touch.getByRole('button',{name:/Énekzene 1\. osztály/}).click();
  await touch.locator('#textbook-search').waitFor();
  // A-05: test a real mobile touch selection and matching result.
  await touch.getByRole('button',{name:/03\. Játék/}).click();
  const mobileTerm = touch.getByRole('button',{name:/^Fogalom:/}).first();
  await mobileTerm.waitFor();
  const mobileTermText = (await mobileTerm.textContent())?.trim();
  const mobileCandidates = MATCHING_PAIRS.filter(pair => pair.term === mobileTermText);
  const mobileAnswers = [];
  for (const candidate of mobileCandidates) {
    const answer = touch.getByRole('button',{name:'Jelentés: '+candidate.match,exact:true});
    if (await answer.count()===1 && await answer.isEnabled()) mobileAnswers.push(answer);
  }
  if (mobileAnswers.length!==1) throw new Error('Mobile matching pair is ambiguous');
  await mobileTerm.tap();
  await mobileAnswers[0].tap();
  const mobileFeedback = (await touch.getByRole('status').textContent())?.trim();
  if (!/^Helyes párosítás! 1 \/ \d+ pár megtalálva\.$/.test(mobileFeedback??''))
    throw new Error('Mobile matching touch did not register a correct pair: '+mobileFeedback);
  // Mobile-specific release gate for the new native rhythm lesson.
  await touch.getByRole('button',{name:/01\. Tananyag/}).tap();
  await touch.getByRole('button',{name:'Kurzus indítása'}).tap();
  await touch.getByRole('button',{name:/1\.2a A szinkópa/}).tap();
  const mobileLesson=touch.locator('article[aria-label="Interaktív szinkópa mintafejezet"]');
  await mobileLesson.getByRole('heading',{name:'2. Hallgasd meg, érezd a különbséget!'}).waitFor();
  await mobileLesson.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await mobileLesson.locator('.musicxml-engraved-score svg').count()!==2)
    throw new Error('Mobile Szinkópa is missing one or more OSMD scores');
  const mobileBounds=await mobileLesson.boundingBox();
  if(!mobileBounds || mobileBounds.x< -1 || mobileBounds.x+mobileBounds.width>392)
    throw new Error('Mobile Szinkópa main content overflows viewport');
  await mobileLesson.getByRole('button',{name:'Meghallgatom'}).last().tap();
  await mobileLesson.getByText(/Szinkópa – lejátszás indítva/).waitFor();
  await mobileLesson.getByRole('button',{name:'Titkos ritmus lejátszása'}).tap();
  await mobileLesson.getByRole('button',{name:'Újrahallgatom'}).tap();
  const blindOnMobile=await mobileLesson.locator('#szinkopa-hallgasd [role="status"]').textContent();
  if(!blindOnMobile?.startsWith('Hangzó feladat –') ||
     blindOnMobile.includes('Szinkópa') || blindOnMobile.includes('Egyenletes nyolcadok'))
    throw new Error('Mobile blind rhythm reveals its answer');
  await mobileLesson.getByRole('button',{name:'Egyenletes nyolcadok',exact:true}).tap();
  await mobileLesson.getByText(/Halláspróba: \d+ helyes \/ 1 próbálkozás/).waitFor();
  await mobileLesson.getByRole('button',{name:/Mit jelent a szinkópa/}).tap();
  await mobileLesson.getByRole('button',{name:/Gyengébb metrikai helyen induló/}).waitFor();
  await mobileLesson.getByRole('button',{name:'Következő',exact:true}).tap();
  await mobileLesson.getByRole('button',{name:/Mi a magyar iskolai szinkópaképlet/}).waitFor();
  await mobileLesson.getByRole('button',{name:'Nyújtott ritmus',exact:true}).tap();
  await mobileLesson.getByRole('button',{name:'1½ + ½',exact:true}).tap();
  await mobileLesson.getByText(/Helyes pár!/).waitFor();
  for(const [index,value] of [[0,1],[1,0],[2,1],[3,1]])
    await mobileLesson.locator('input[name="szinkopa-quiz-'+index+'"][value="'+value+'"]').check();
  await mobileLesson.getByRole('button',{name:'Válaszok ellenőrzése'}).tap();
  await mobileLesson.getByText('Eredmény: 4 / 4 helyes.').waitFor();
  await checkAccessibility(touch, 'mobil szinkópa mintafejezet');
  console.log('Mobile: Szinkópa notation, blind ear training, cards, matching and full self-check passed');
  await touch.getByRole('button',{name:/1\.2b A nyújtott és az éles ritmus/}).tap();
  const mobileDotted=touch.locator('article[aria-label="Interaktív nyújtott és éles ritmus mintafejezet"]');
  await mobileDotted.getByRole('heading',{name:'3. Értsd meg a ritmust!'}).waitFor();
  await mobileDotted.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await mobileDotted.locator('.musicxml-engraved-score svg').count()!==2)
    throw new Error('1.2b mobile dotted rhythms do not render');
  await mobileDotted.getByRole('button',{name:'Meghallgatom'}).last().tap();
  await mobileDotted.getByText(/Éles ritmus – lejátszás indítva/).waitFor();
  await mobileDotted.getByRole('button',{name:'Titkos ritmus lejátszása'}).tap();
  await mobileDotted.getByRole('button',{name:'Újrahallgatom'}).tap();
  const earStatus=await mobileDotted.locator('#nyujtott-eles-hallgasd [role="status"]').textContent();
  if(!earStatus?.startsWith('Hangzó feladat –') || earStatus.includes('Nyújtott ritmus') || earStatus.includes('Éles ritmus'))
    throw new Error('1.2b mobile ear exercise exposed the answer');
  for(const [index,value] of [[0,1],[1,1],[2,0],[3,1]])
    await mobileDotted.locator('input[name="nyujtott-eles-quiz-'+index+'"][value="'+value+'"]').check();
  await mobileDotted.getByRole('button',{name:'Válaszok ellenőrzése'}).tap();
  await mobileDotted.getByText('Eredmény: 4 / 4 helyes.').waitFor();
  await checkAccessibility(touch,'mobil nyújtott és éles ritmus');
  console.log('Mobile: 1.2b dotted-rhythm score, audio, blind listening and self-check passed');

  await touch.getByRole('button',{name:/1\.2c A triola/}).tap();
  const mobileTriola=touch.locator('article[aria-label="Interaktív triola mintafejezet"]');
  await mobileTriola.getByRole('heading',{name:'3. Értsd meg a ritmust!'}).waitFor();
  await mobileTriola.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await mobileTriola.locator('.musicxml-engraved-score svg').count()!==2 ||
     await mobileTriola.locator('.vf-stavenote').count()!==10)
    throw new Error('1.2c mobile MusicXML did not show 4 versus 6 notes');
  const boundsTriola=await mobileTriola.boundingBox();
  if(!boundsTriola || boundsTriola.x < -1 || boundsTriola.x+boundsTriola.width>392)
    throw new Error('1.2c mobile layout exceeds viewport');
  await mobileTriola.getByRole('button',{name:'Meghallgatom'}).last().tap();
  await mobileTriola.getByText(/Hármas osztás – két triola – lejátszás indítva/).waitFor();
  await mobileTriola.getByRole('button',{name:'Titkos ritmus lejátszása'}).tap();
  await mobileTriola.getByRole('button',{name:'Újrahallgatom'}).tap();
  const triolaStatus=(await mobileTriola.locator('#triola-hallgasd [role="status"]').textContent())||'';
  if(!triolaStatus.startsWith('Hangzó feladat –') || triolaStatus.includes('Hármas osztás') || triolaStatus.includes('Kettős osztás'))
    throw new Error('1.2c mobile blind test reveals its answer');
  for(const [index,value] of [[0,1],[1,2],[2,0],[3,1]])
    await mobileTriola.locator('input[name="triola-quiz-'+index+'"][value="'+value+'"]').check();
  await mobileTriola.getByRole('button',{name:'Válaszok ellenőrzése'}).tap();
  await mobileTriola.getByText('Eredmény: 4 / 4 helyes.').waitFor();
  await checkAccessibility(touch,'mobil triola mintafejezet');
  console.log('Mobile: 1.2c triplet notation, audio, listening, 4/4 quiz and accessibility passed');

  await touch.getByRole('button',{name:/1\.2d Ritmusdiktálás és önálló ritmusalkotás/}).tap();
  const mobileWorkshop=touch.locator('article[aria-label="Interaktív ritmusdiktálás és ritmusalkotás műhely"]');
  await mobileWorkshop.getByRole('heading',{name:'Ritmusdiktálás és saját ritmusalkotás'}).waitFor();
  await mobileWorkshop.getByRole('button',{name:'Saját ritmus alkotása'}).tap();
  await mobileWorkshop.getByRole('combobox',{name:'Ritmusműhely nehézségi szintje'}).selectOption('kozep');
  const mobilePalette=mobileWorkshop.locator('section[aria-label="Ritmuskártyák és kotta"]');
  await mobilePalette.getByRole('button',{name:/Negyedszünet/}).tap();
  await mobilePalette.getByRole('button',{name:/TÁ · negyed/}).tap();
  await mobilePalette.getByRole('button',{name:/TÁ · negyed/}).tap();
  await mobilePalette.getByRole('button',{name:/TÁ · negyed/}).tap();
  await mobilePalette.locator('.musicxml-engraved-score svg').first().waitFor({timeout:20000});
  if(await mobilePalette.locator('.vf-stavenote').count()!==4)
    throw new Error('1.2d mobile two-bar score must show quarter rest and three notes');
  if(await mobilePalette.locator('[aria-label*="szünet – nincs hang"]').count()!==1)
    throw new Error('1.2d mobile screen reader must identify the silent rest');
  await mobileWorkshop.getByRole('button',{name:'Saját ritmus meghallgatása'}).tap();
  await mobileWorkshop.getByText(/Saját ritmus – lejátszás indítva/).waitFor();
  const workshopBounds=await mobileWorkshop.boundingBox();
  if(!workshopBounds||workshopBounds.x< -1||workshopBounds.x+workshopBounds.width>392)
    throw new Error('1.2d mobile workshop is wider than viewport');
  await checkAccessibility(touch,'mobil ritmusdiktálás és alkotás');
  console.log('Mobile: 1.2d custom rhythm, correct MusicXML and touch controls passed');


  await touchContext.close();
  console.log('Mobile: textbook menu and matching game respond to touch');

  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Tanársegéd AI megnyitása'}).click();
  await page.getByRole('heading',{name:'Zeneelmélet Tanársegéd'}).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('placeholder') === 'Kérdezz a ritmusról, hangközökről...');
  console.log('Tutor: opening the panel focuses the question field');
  const panel=page.locator('div.fixed').filter({has:page.getByRole('heading',{name:'Zeneelmélet Tanársegéd'})}).first();
  const bounds=await panel.boundingBox();
  if(!bounds || bounds.x < -1 || bounds.x+bounds.width>391 ||
      bounds.y< -1 || bounds.y+bounds.height>845) throw new Error('Tutor panel overflows mobile viewport');
  console.log('Mobile: assistant remains inside screen');
  const levelSelector=page.getByRole('combobox',{name:'Tanársegéd magyarázatának szintje'});
  if(await levelSelector.inputValue()!=='secondary')
    throw new Error('Tutor must default to the existing reviewed secondary level');
  await levelSelector.selectOption('basic');
  if(await levelSelector.inputValue()!=='basic')
    throw new Error('Student cannot choose primary-school wording');
  await checkAccessibility(page, 'mobil Tanársegéd');

  // A-23: all tutor image zooms must form real keyboard-operated dialogs.
  // A controlled chat fixture exercises both pre-approved diagrams and
  // page scans without requiring access to the live PHP/MySQL service.
  const tutorPostedLevels=[];
  page.on('request',request=>{
    if(request.method()==='POST' && request.url().includes('route=chat')) {
      try { tutorPostedLevels.push(request.postDataJSON()?.level); } catch { /* malformed test requests checked server-side */ }
    }
  });
  await page.route('**/api/index.php?route=chat', route => route.fulfill({
    status:200, contentType:'application/json',
    body:JSON.stringify({
      mode:'fallback',
      reply:'A kvintkör mellé egy jegyzetoldal is tartozik. [[kep: 1]]',
      visuals:['kvintkor'],
      generatedImage:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO1pYhQAAAAASUVORK5CYII='
    })
  }));
  await page.getByPlaceholder('Kérdezz a ritmusról, hangközökről...').fill('Mutasd a kvintkört és a jegyzetet!');
  await page.getByRole('button',{name:'Kérdés elküldése'}).click();
  const visualTrigger=page.getByRole('button',{name:'Kvintkör nagyítása'});
  await visualTrigger.waitFor();
  await visualTrigger.click();
  const imageDialog=page.getByRole('dialog',{name:'Kottakép nagyítása'});
  await imageDialog.waitFor();
  if(!(await imageDialog.getByRole('button',{name:'Bezárás'}).evaluate(element => document.activeElement === element)))
    throw new Error('Tutor diagram did not focus its modal close button');
  await page.keyboard.press('Tab');
  if(!(await imageDialog.getByRole('button',{name:'Bezárás'}).evaluate(element => document.activeElement === element)))
    throw new Error('Tutor diagram leaked keyboard focus outside modal');
  await page.keyboard.press('Escape');
  await imageDialog.waitFor({state:'detached'});
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Kvintkör nagyítása');

  const pageTrigger=page.getByRole('button',{name:/1\. oldal · nagyítás/});
  await pageTrigger.waitFor();
  await pageTrigger.click();
  const pageDialog=page.getByRole('dialog',{name:'Jegyzetkép nagyítása'});
  await pageDialog.waitFor();
  await pageDialog.getByRole('button',{name:'Bezárás'}).click();
  await pageDialog.waitFor({state:'detached'});
  await page.waitForFunction(() => document.activeElement?.textContent?.includes('1. oldal · nagyítás'));
  const generatedTrigger=page.getByRole('button',{name:'AI által készített ábra nagyítása'});
  await generatedTrigger.waitFor();
  await generatedTrigger.click();
  const generatedDialog=page.getByRole('dialog',{name:'Generált ábra nagyítása'});
  await generatedDialog.waitFor();
  await page.keyboard.press('Escape');
  await generatedDialog.waitFor({state:'detached'});
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'AI által készített ábra nagyítása');
  console.log('Tutor: zoomed illustrations and notes restore keyboard focus and close with Escape');
  // Esc works for the chat popover as well, returning the user to its launcher.
  await page.getByPlaceholder('Kérdezz a ritmusról, hangközökről...').focus();
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Tanársegéd AI megnyitása'}).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Tanársegéd AI megnyitása');
  console.log('Tutor: Escape closes conversation and restores launcher focus');
  if(!tutorPostedLevels.includes('basic'))
    throw new Error('The student level choice was not sent with chat request');

  // A real click must navigate from an assistant answer to the EXACT existing
  // MusicXML example, not merely open the chapter's default exercise.
  await page.getByRole('button',{name:'Tanársegéd AI megnyitása'}).click();
  await page.getByPlaceholder('Kérdezz a ritmusról, hangközökről...').fill('Mi a triton hangkészlet?');
  await page.getByRole('button',{name:'Kérdés elküldése'}).click();
  const tutorPractice=page.getByRole('button',{
    name:'Triton – MusicXML-kotta – interaktív gyakorlat megnyitása'});
  await tutorPractice.waitFor();
  await tutorPractice.click();
  await page.getByRole('button',{name:'Triton – három hang'}).waitFor();
  if(await page.getByRole('button',{name:'Triton – három hang'}).getAttribute('aria-pressed')!=='true')
    throw new Error('Tutor linked the wrong MusicXML example instead of selected triton');
  await page.locator('.musicxml-engraved-score .vf-stavenote').first().waitFor({timeout:20000});
  if(await page.locator('.musicxml-engraved-score .vf-stavenote').count()!==5)
    throw new Error('Tutor-linked triton did not load its five playable MusicXML notes');
  await page.getByRole('button',{name:'Tanársegéd AI megnyitása'}).waitFor();
  await page.getByRole('button',{name:'Tanársegéd AI megnyitása'}).click();
  if(await levelSelector.inputValue()!=='basic')
    throw new Error('Closing tutor cleared the selected learning level unexpectedly');
  await levelSelector.selectOption('university');
  await page.getByPlaceholder('Kérdezz a ritmusról, hangközökről...').fill('Mondj valamit az abszolút hangnevekről!');
  const universityResponse=page.waitForResponse(response=>response.url().includes('route=chat') && response.request().method()==='POST');
  await page.getByRole('button',{name:'Kérdés elküldése'}).click();
  await universityResponse;
  if(!tutorPostedLevels.includes('university'))
    throw new Error('New learning level was not included in the second request');
  await page.getByRole('button',{name:'Tanársegéd bezárása'}).click();
  console.log('Tutor: all-level selector survives close/reopen and sends validated choices');
  console.log('Tutor: curated interactive link opened selected triton MusicXML, playable and keyboard-accessible');


  // A-21: a successful auth/login followed by a failed progress GET must
  // revoke the newly created session and keep guest work isolated.
  const halfLoginContext = await browser.newContext();
  const halfLoginPage = await halfLoginContext.newPage();
  let halfLoginPosts=0;
  let rolledBackSessions=0;
  await halfLoginPage.route('**/api/index.php?*', route => {
    const endpoint=new URL(route.request().url()).searchParams.get('route');
    const payload=endpoint==='auth/me'
      ? {user:null}
      : endpoint==='auth/status'
      ? {available:true,registrationEnabled:false}
      : endpoint==='auth/login'
      ? (++halfLoginPosts,{user:{id:'partial-login',displayName:'Félbeszakadt fiók',
          email:'partial@example.invalid',role:'student'}})
      : endpoint==='auth/logout'
      ? (++rolledBackSessions,{success:true})
      : endpoint==='progress'
      ? {error:'A tanulási napló ideiglenesen nem érhető el.'}
      : endpoint==='chat/status'
      ? {mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}}
      : {error:'Fixture route unavailable'};
    return route.fulfill({
      status:payload.error?503:200,contentType:'application/json',
      body:JSON.stringify(payload)
    });
  });
  try {
    await halfLoginPage.goto(root,{waitUntil:'domcontentloaded'});
    await halfLoginPage.getByRole('button',{name:/06\. Profil/}).click();
    await halfLoginPage.getByLabel('E-mail-cím').fill('partial@example.invalid');
    await halfLoginPage.getByLabel('Jelszó',{exact:true}).fill('sample-password-12345');
    await halfLoginPage.locator('form button[type="submit"]').click();
    await halfLoginPage.getByRole('alert')
      .filter({hasText:'A fiók létrejött, de a tanulási adatok betöltése nem sikerült.'})
      .waitFor();
    if (halfLoginPosts!==1 || rolledBackSessions!==1 ||
        await halfLoginPage.getByText('Félbeszakadt fiók',{exact:true}).count()!==0)
      throw new Error('Failed initial progress load did not revoke half-open login');
    console.log('Account UI: failed progress load revokes half-open login session');
  } finally {
    await halfLoginContext.close();
  }

  // UI role visibility tests use intercepted API responses; the real PHP
  // authorization is independently tested against the disposable MySQL server.
  for(const role of ['student','teacher','admin']){
    const accountPage=await browser.newPage();
    if (role==='student') {
      await accountPage.addInitScript(() => {
        localStorage.setItem('kodaly_pending_progress_role-fixture',
          JSON.stringify({
            version: 1, ownerId:'role-fixture', base:{},
            local:{favoriteExpressions:['recovered-offline-favorite']}
          }));
      });
    }
    await accountPage.route('**/api/index.php?*', route => {
      const endpoint=new URL(route.request().url()).searchParams.get('route');
      let data;
      if(endpoint==='auth/me'){
        data={user:{id:'role-fixture',email:'example@example.invalid',displayName:'Próbafiók',role}};
      } else if(endpoint==='progress'){
        data=role==='student' && route.request().method()==='PUT'
          ? {error:'Offline save simulated for account safety test'}
          : {progress:null,revision:'0'.repeat(64)};
      } else if(endpoint==='auth/status'){
        data={available:true,registrationEnabled:false};
      } else if(endpoint==='chat/status'){
        data={mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}};
      } else {
        data={error:'Fixture endpoint unavailable'};
      }
      return route.fulfill({status:data.error?404:200,contentType:'application/json',body:JSON.stringify(data)});
    });
    await accountPage.goto(root,{waitUntil:'domcontentloaded'});
    await accountPage.getByRole('button',{name:/06\. Profil/}).click();
    await accountPage.getByText('Próbafiók').first().waitFor();
    if (role==='student') {
      const favoritesCount = accountPage.locator('div.bg-slate-50')
        .filter({hasText:'Kedvenc fogalmak'}).first();
      await favoritesCount.getByText('1',{exact:true}).waitFor();
      console.log('Account UI: pending offline favorite restored after simulated reload');
      // A password change logs the user out of all devices; declining the
      // unsaved-progress warning must prevent the destructive POST.
      await accountPage.getByText(/Mentés folyamatban – az utolsó változások/).waitFor();
      await accountPage.getByRole('button', { name: 'Jelszó módosítása' }).click();
      await accountPage.getByLabel('Jelenlegi jelszó').fill('test-current-password');
      await accountPage.getByLabel('Új jelszó (legalább 12 karakter)').fill('test-new-password-safe');
      let dialogs = 0;
      let passwordPosts = 0;
      accountPage.on('dialog', async dialog => {
        dialogs++;
        await dialog.dismiss();
      });
      accountPage.on('request', request => {
        if (request.method() === 'POST' && request.url().includes('change-password')) passwordPosts++;
      });
      await accountPage.getByRole('button', { name: 'Jelszó mentése és kijelentkezés' }).click();
      if (dialogs !== 1 || passwordPosts !== 0)
        throw new Error('Password change ignored declined unsaved-progress warning');
      console.log('Account UI: declined password change preserves unsaved progress');
    }
    const adminButton=accountPage.getByRole('button',{name:'Admin',exact:true});
    if(role==='admin' && await adminButton.count()!==1) throw new Error('Admin navigation missing for admin role');
    if(role!=='admin' && await adminButton.count()!==0) throw new Error('Admin navigation exposed to '+role);
    if (role === 'admin' && await accountPage.getByRole('button',{name:'Fiók törlése'}).count() !== 0)
      throw new Error('Administrator self-erasure control must not appear');
    await accountPage.close();
    console.log('Account UI: '+role+' navigation verified');
  }

  // 1.2 editor: real browser draft/preview/publish flow using a mock API.
  // PHP's real MySQL authorization/locking is independently tested in CI.
  const editorPage=await browser.newPage();
  let publishedCopy={};
  let draftCopy={};
  let contentVersion=0;
  let editorPublishes=0;
  await editorPage.route('**/api/index.php?*', route => {
    const req=route.request();
    const endpoint=new URL(req.url()).searchParams.get('route');
    let body;
    if (endpoint==='auth/me') {
      body={user:{id:'editor-fixture',email:'editor@example.invalid',
        displayName:'Szerkesztő admin',role:'admin'}};
    } else if (endpoint==='progress') {
      body={progress:null,revision:'0'.repeat(64)};
    } else if (endpoint==='content/published') {
      body={revision:contentVersion,entries:publishedCopy};
    } else if (endpoint==='admin/site-content') {
      if (req.method()==='POST') {
        const input=req.postDataJSON();
        if(input.revision!==contentVersion){
          return route.fulfill({status:409,contentType:'application/json',
            body:JSON.stringify({error:'Verzióütközés'})});
        }
        if(input.action==='save') draftCopy=input.draft;
        else if(input.action==='publish'){
          publishedCopy=draftCopy;
          editorPublishes++;
        }
        contentVersion++;
        body={message:input.action==='save'?'A vázlat mentve.':'A módosítások közzétéve.',
          revision:contentVersion};
      } else {
        body={revision:contentVersion,draft:draftCopy,published:publishedCopy,
          history:[],updatedAt:null,publishedAt:editorPublishes?'most':null};
      }
    } else if(endpoint==='admin/users'){
      body={users:[]};
    } else if(endpoint==='admin/invitations'){
      body={invitations:[]};
    } else if(endpoint==='admin/sources'){
      body={sources:[]};
    } else if(endpoint==='admin/source-coverage'){
      body={generatedAt:'',indexChunks:0,indexedCharacters:0,sources:[],omitted:[],missing:[],limitations:[]};
    } else if(endpoint==='auth/deployment-check'){
      body={ready:false,checkedAt:'',missing:[],publicArchives:[],scanComplete:false,
        buildConsistent:false,mailConfigured:false,scope:'local mock'};
    } else if(endpoint==='chat/status'){
      body={mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}};
    } else {
      body={error:'Fixture route unavailable'};
    }
    return route.fulfill({status:body.error?404:200,contentType:'application/json',
      body:JSON.stringify(body)});
  });
  editorPage.on('dialog', dialog => dialog.accept());
  try {
    await editorPage.goto(root,{waitUntil:'domcontentloaded'});
    await editorPage.getByRole('button',{name:'Admin',exact:true}).click();
    const editor=editorPage.locator('section[aria-label="Tananyag- és szövegszerkesztő"]');
    await editor.getByRole('heading',{name:'Tananyag- és szövegszerkesztő'}).waitFor();
    await editor.locator('textarea').fill('Új **főoldali** cím');
    const preview=editor.getByText('Előnézet – csak neked látható');
    await preview.waitFor();
    if(await editor.locator('strong').filter({hasText:'főoldali'}).count()===0)
      throw new Error('Editor Markdown emphasis preview missing');
    await editor.getByRole('button',{name:'Vázlat mentése'}).click();
    await editor.getByText('A vázlat mentve.').waitFor();
    if(!draftCopy['home.title'] || Object.keys(publishedCopy).length!==0)
      throw new Error('Saving draft leaked unpublished text to public');
    await editor.getByRole('button',{name:'Vázlat közzététele'}).click();
    await editor.getByText('A módosítások közzétéve.').waitFor();
    if(publishedCopy['home.title']?.text!=='Új **főoldali** cím' ||
       editorPublishes!==1)
      throw new Error('Editor explicit publish failed');
    await editorPage.getByRole('button',{name:/01\. Tananyag/}).click();
    await editorPage.getByText('Új főoldali cím').waitFor();
    console.log('Admin editor: preview, draft isolation and published copy visible on homepage');
  } finally {
    await editorPage.close();
  }

  // Account isolation: a delayed initial auth/me must not overwrite the
  // new account after the learner logs in during the bootstrap request.
  const accountRaceContext = await browser.newContext();
  const accountRacePage = await accountRaceContext.newPage();
  let releaseOldBootstrap;
  const oldBootstrapGate = new Promise(resolve => { releaseOldBootstrap = resolve; });
  let initialRequestSeen;
  const initialRequestGate = new Promise(resolve => { initialRequestSeen = resolve; });
  let progressReads = 0;
  await accountRacePage.route('**/api/index.php?*', async route => {
    const endpoint = new URL(route.request().url()).searchParams.get('route');
    if (endpoint === 'auth/me') {
      initialRequestSeen();
      await oldBootstrapGate;
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({
        user:{id:'stale-user',email:'stale@example.invalid',displayName:'Régi fiók',role:'admin'}
      })});
    }
    if (endpoint === 'progress') {
      progressReads++;
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({
        progress:{completedChapters:['ritmus'],xp:17},revision:'0'.repeat(64)
      })});
    }
    const data = endpoint === 'auth/status'
      ? {available:true,registrationEnabled:false}
      : endpoint === 'auth/login'
      ? {user:{id:'fresh-user',email:'fresh@example.invalid',displayName:'Friss fiók',role:'student'}}
      : endpoint === 'chat/status'
      ? {mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}}
      : {error:'Fixture endpoint unavailable'};
    return route.fulfill({status:data.error?404:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  try {
    await accountRacePage.goto(root,{waitUntil:'domcontentloaded'});
    await initialRequestGate;
    await accountRacePage.getByRole('button',{name:/06\. Profil/}).click();
    await accountRacePage.getByLabel('E-mail-cím').fill('fresh@example.invalid');
    await accountRacePage.getByLabel('Jelszó',{exact:true}).fill('new-account-password');
    await accountRacePage.locator('form button[type="submit"]').click();
    await accountRacePage.getByText('Friss fiók',{exact:true}).waitFor();
    const staleResponse = accountRacePage.waitForResponse(response =>
      new URL(response.url()).searchParams.get('route') === 'auth/me');
    releaseOldBootstrap();
    await staleResponse;
    await accountRacePage.waitForTimeout(250);
    if (!await accountRacePage.getByText('Friss fiók',{exact:true}).isVisible() ||
        await accountRacePage.getByText('Régi fiók',{exact:true}).count() !== 0 ||
        await accountRacePage.getByRole('button',{name:'Admin',exact:true}).count() !== 0)
      throw new Error('Stale startup session replaced newly logged-in learner');
    if (progressReads !== 1)
      throw new Error('Stale bootstrap unexpectedly loaded another account progress');
    console.log('Account UI: late startup auth response cannot replace newly signed-in user');
  } finally {
    releaseOldBootstrap();
    await accountRaceContext.close();
  }

  // A-06: two independent browser storage contexts start with the same
  // server revision and different offline achievements. Delaying the first PUT
  // makes the conflict deterministic, proving the real React 409 retry path
  // preserves BOTH sets of results after a reload.
  const deviceContexts = [await browser.newContext(), await browser.newContext()];
  const devicePages = await Promise.all(deviceContexts.map(ctx => ctx.newPage()));
  let sharedProgress = null;
  let sharedRevision = '0'.repeat(64);
  let successfulSaves = 0;
  let conflicts = 0;
  let pendingFirstSave = null;
  let finishReconciliation;
  const reconciliationDone = new Promise(resolve => { finishReconciliation = resolve; });
  const sendJson = (route, status, data) => route.fulfill({
    status, contentType:'application/json', body:JSON.stringify(data)
  });
  const acceptDeviceSave = async (route, payload) => {
    if (payload.revision !== sharedRevision) {
      conflicts++;
      return sendJson(route, 409, {progress:sharedProgress,revision:sharedRevision});
    }
    sharedProgress = payload.progress;
    successfulSaves++;
    sharedRevision = String(successfulSaves).repeat(64);
    const response = await sendJson(route, 200, {revision:sharedRevision});
    const values = sharedProgress?.favoriteExpressions ?? [];
    if (successfulSaves>=2 && conflicts>=1 &&
        values.includes('device-one-offline') &&
        values.includes('device-two-offline')) finishReconciliation();
    return response;
  };
  const deviceRoute = async route => {
    const endpoint=new URL(route.request().url()).searchParams.get('route');
    if (endpoint==='auth/me')
      return sendJson(route,200,{user:{
        id:'two-browser-fixture',email:'two@example.invalid',
        displayName:'Két eszköz próba',role:'student'
      }});
    if (endpoint==='auth/status')
      return sendJson(route,200,{available:true,registrationEnabled:false});
    if (endpoint==='chat/status')
      return sendJson(route,200,{mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}});
    if (endpoint==='progress') {
      if (route.request().method()==='GET')
        return sendJson(route,200,{progress:sharedProgress,revision:sharedRevision});
      const payload=JSON.parse(route.request().postData() || '{}');
      // Do not apply first PUT until both clients have already loaded their
      // old revision and attempted to save their own offline result.
      if (!pendingFirstSave) {
        return new Promise(resolve => {
          pendingFirstSave={route,payload,resolve};
        });
      }
      if (pendingFirstSave !== true) {
        const first=pendingFirstSave;
        pendingFirstSave=true;
        await acceptDeviceSave(first.route,first.payload);
        first.resolve();
      }
      return acceptDeviceSave(route,payload);
    }
    return sendJson(route,404,{error:'Fixture endpoint unavailable'});
  };
  try {
    for (let i=0; i<2; i++) {
      const favorite = i===0?'device-one-offline':'device-two-offline';
      await devicePages[i].addInitScript(value => {
        localStorage.setItem('kodaly_pending_progress_two-browser-fixture',
          JSON.stringify({
            version:1, ownerId:'two-browser-fixture', base:{},
            local:{favoriteExpressions:[value]}
          }));
      },favorite);
      await devicePages[i].route('**/api/index.php?*',deviceRoute);
    }
    await Promise.all(devicePages.map(page=>page.goto(root,{waitUntil:'domcontentloaded'})));
    await Promise.all(devicePages.map(async page => {
      await page.getByRole('button',{name:/06\. Profil/}).click();
      await page.getByText('Két eszköz próba',{exact:true}).first().waitFor();
    }));
    await Promise.race([
      reconciliationDone,
      new Promise((_,reject)=>setTimeout(() =>
        reject(new Error('Two-browser offline reconciliation timed out: '+
          JSON.stringify({successfulSaves,conflicts,sharedProgress}))),15000))
    ]);
    if (successfulSaves!==2 || conflicts!==1)
      throw new Error('Expected one stale-write 409 and two successful saves: '+
        JSON.stringify({successfulSaves,conflicts}));
    // Re-reading the server from device one must recover the new contribution
    // made from device two as well, not only the locally cached favorite.
    await devicePages[0].reload({waitUntil:'domcontentloaded'});
    await devicePages[0].getByRole('button',{name:/06\. Profil/}).click();
    await devicePages[0].getByText('Két eszköz próba',{exact:true}).first().waitFor();
    await devicePages[0].locator('div.bg-slate-50')
      .filter({hasText:'Kedvenc fogalmak'}).first().getByText('2',{exact:true}).waitFor();
    console.log('A-06: two isolated browser contexts reconciled offline favorites after 409');
  } finally {
    await Promise.all(deviceContexts.map(ctx=>ctx.close()));
  }

  // The admin coverage panel must not silently present build-time statistics
  // as live PHP results, especially after a partial server restore.
  const reportFixture = (sources, chunks) => ({
    generatedAt: '2026-11-08T20:00:00Z',
    indexChunks: chunks, indexedCharacters: chunks * 200,
    sources: sources.map((source, i) => ({source, chunks: Math.floor(chunks / sources.length) + (i === 0 ? chunks % sources.length : 0), characters: 200, kind: 'indexed'})),
    omitted: [], missing: [], limitations: []
  });
  const liveFixture = {...reportFixture(['Tananyag', 'Fogalomtár'], 2800), chapter09GlossaryEntries: 1793};
  const staticFixture = reportFixture(['Tananyag', 'Fogalomtár', 'Szemléltetés'], 3800);
  for (const reportMode of ['live', 'static', 'incomplete', 'mixed']) {
    const reportContext = await browser.newContext();
    const reportPage = await reportContext.newPage();
    let extraSource = null;
    let corruptSourceReceipt = false;
    let rejectedSourceFile = false;
    let invitationAttempts = 0;
    let sourceReportLoads = 0;
    await reportPage.route('**/source-inventory.json', route =>
      route.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify(staticFixture)})
    );
    await reportPage.route('**/api/index.php?*', route => {
      const endpoint = new URL(route.request().url()).searchParams.get('route');
      if (endpoint === 'admin/source-upload') extraSource = {id:'1'.repeat(32),title:'Új kontroll forrás',createdAt:'2026-11-08',size:100};
      if (endpoint === 'admin/source-delete') extraSource = null;
      if (endpoint === 'admin/source-coverage') sourceReportLoads++;
      const currentReport = {...liveFixture,
        rejectedSourceIds:rejectedSourceFile ? ['f'.repeat(32)] : [],
        missing:rejectedSourceFile
          ? ['Sérült, veszélyes vagy nem olvasható tanári forrásfájl: '+'f'.repeat(32)] : [],
        indexChunks:2800+(extraSource ? 1 : 0),
        sources:extraSource
          ? [...liveFixture.sources, {source:extraSource.title,sourceId:extraSource.id,
              chunks:1,characters:100,kind:'teacher-upload'}]
          : liveFixture.sources,
        privateSourceIntegrity:extraSource ? [{
          id:extraSource.id,title:extraSource.title,sourceBytes:100,
          indexedBytes:corruptSourceReceipt ? 88 : 100,indexedChunks:1,
          sha256:'a'.repeat(64),complete:!corruptSourceReceipt
        }] : []
      };
      const data = endpoint === 'auth/me'
        ? {user:{id:'coverage-admin',email:'admin@example.invalid',displayName:'Próba admin',role:'admin'}}
        : endpoint === 'auth/status'
        ? {available:true,registrationEnabled:false}
        : endpoint === 'progress'
        ? {progress:null,revision:'0'.repeat(64)}
        : endpoint === 'chat/status'
        ? {mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}}
        : endpoint === 'auth/deployment-check'
        ? {checkedAt:'2026-11-09T00:41:00Z',ready:reportMode!=='live',
          missing:reportMode==='live' ? ['api/admin.php'] : [],
          publicArchives:reportMode==='live' ? ['api/archive.zip'] : [],
          scanComplete:reportMode!=='incomplete',scannedItems:1342,
          buildConsistent:reportMode!=='mixed',
          releaseRevision:reportMode==='mixed' ? null : 'a'.repeat(40),
          mailConfigured:false,scope:'Files only'}
        : endpoint === 'admin/users'
        ? {users:[]}
        : endpoint === 'admin/invitations'
        ? {invitations:[]}
        : endpoint === 'admin/sources'
        ? {sources:extraSource ? [extraSource] : []}
        : endpoint === 'admin/source-upload' || endpoint === 'admin/source-delete'
        ? {success:true}
        : endpoint === 'admin/invite'
        ? (++invitationAttempts === 1
          ? {error:'Az SMTP jelenleg nem érhető el.'}
          : {success:true,message:'Meghívó elküldve.'})
        : endpoint === 'admin/source-coverage' && reportMode === 'live'
        ? currentReport
        : {error:'Fixture: live PHP report unavailable'};
      const status = data.error ? 503 : ['admin/source-upload','admin/invite'].includes(endpoint) ? 201 : 200;
      return route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
    });
    await reportPage.goto(root,{waitUntil:'domcontentloaded'});
    await reportPage.getByRole('button',{name:'Admin',exact:true}).click();
    if (reportMode === 'live') {
      await reportPage.getByText('A telepítés fájlkészlete ellenőrzést igényel.').waitFor();
      await reportPage.getByText('api/archive.zip').waitFor();
      await reportPage.getByText('api/admin.php').waitFor();
    } else if (reportMode === 'incomplete') {
      // Even a stale backend answering ready:true must not get a green badge
      // unless the complete recursive scan is explicitly confirmed.
      await reportPage.getByText('A telepítés fájlkészlete ellenőrzést igényel.').waitFor();
      await reportPage.getByText(/A nyilvános mappák teljes biztonsági átvizsgálása nem igazolt/).waitFor();
    } else if (reportMode === 'mixed') {
      await reportPage.getByText('A telepítés fájlkészlete ellenőrzést igényel.').waitFor();
      await reportPage.getByText(/Nem igazolt az egységes telepítőverzió/).waitFor();
    } else {
      await reportPage.getByText(/A kötelező fájlok és belépési állományok jelen vannak; a nyilvános fájlfák ellenőrzése teljes/).waitFor();
      await reportPage.getByText(/Ellenőrzött közös Git-verzió/).waitFor();
    }
    if (reportMode === 'live') {
      await checkAccessibility(reportPage, 'adminisztráció');
      await reportPage.getByText(/Élő PHP keresőindex – a kiszolgáló/).waitFor();
      await reportPage.getByText(/PHP: 2 forráscsoport, 2800 szövegrész · Csomag: 3 forráscsoport, 3800 szövegrész/).waitFor();
      await reportPage.getByText(/A két jelentés eltér/).waitFor();
      await reportPage.getByText(/09. fejezet – Zenei kifejezések: 1793 \/ 1793 tétel/).waitFor();
      // A failed invitation must not erase the destination address.
      const inviteEmail = reportPage.getByPlaceholder('hallgato@pelda.hu');
      await inviteEmail.fill('learner@example.invalid');
      await reportPage.getByRole('button',{name:'Meghívó küldése'}).click();
      await reportPage.getByRole('alert').filter({hasText:'Az SMTP jelenleg nem érhető el.'}).waitFor();
      if (await inviteEmail.inputValue() !== 'learner@example.invalid')
        throw new Error('Failed invitation cleared the entered email address');
      await reportPage.getByRole('button',{name:'Meghívó küldése'}).click();
      await reportPage.getByText('Meghívó elküldve.',{exact:false}).waitFor();
      if (await inviteEmail.inputValue() !== '')
        throw new Error('Successful invitation did not clear the email address');
      // A newly uploaded private source must immediately refresh the live
      // index comparison, and deletion must remove it without reload.
      await reportPage.getByRole('textbox',{name:'Forrás címe'}).fill('Új kontroll forrás');
      await reportPage.locator('#tutor-source-file').setInputFiles({
        name:'audit.txt',mimeType:'text/plain',
        buffer:Buffer.from('Szakmailag ellenőrzött, eredeti magyarázat. Hangértékek, ütemek, ritmus és szólamok.')
      });
      await reportPage.getByRole('button',{name:'Forrás feltöltése'}).click();
      await reportPage.getByText(/PHP: 3 forráscsoport, 2801 szövegrész/).waitFor();
      await reportPage.getByText(/1 \/ 1 forrás teljes UTF-8 szövege/).waitFor();
      await reportPage.getByText('Egyezik',{exact:true}).waitFor();
      // A same-sized or truncated private source must become visibly red in
      // the admin panel rather than looking like a healthy upload.
      corruptSourceReceipt = true;
      rejectedSourceFile = true;
      await reportPage.reload({waitUntil:'domcontentloaded'});
      await reportPage.getByRole('button',{name:'Admin',exact:true}).click();
      await reportPage.getByText(/0 \/ 1 forrás teljes UTF-8 szövege/).waitFor();
      await reportPage.getByText('HIÁNYOS / ELTÉR',{exact:true}).waitFor();
      await reportPage.getByText(/1 sérült vagy nem biztonságosan olvasható tanári forrásfájl/).waitFor();
      await reportPage.getByText(/Hiányzó kötelező tartalom és forráshibák/).waitFor();
      await reportPage.getByRole('button',{name:'Eltávolítás'}).waitFor();
      reportPage.once('dialog', dialog => dialog.accept());
      await reportPage.getByRole('button',{name:'Eltávolítás'}).click();
      await reportPage.getByText(/PHP: 2 forráscsoport, 2800 szövegrész/).waitFor();
      if (sourceReportLoads < 3)
        throw new Error('Private source mutations did not refresh PHP coverage');
      console.log('Admin UI: invitation failure retained email; source upload/delete refreshed coverage');
    } else {
      await reportPage.getByText(/Az élő PHP keresőindex nem érhető el/).waitFor();
      if (await reportPage.getByText(/Élő PHP keresőindex – a kiszolgáló/).count())
        throw new Error('Static coverage report mislabeled as live PHP');
    }
    await reportContext.close();
  }
  console.log('Admin UI: PHP versus build source report comparison and explicit fallback verified');

  // Self-service erasure is an irreversible operation. Verify browser-side
  // confirmation and scoped offline cleanup without touching a real account.
  const eraseContext = await browser.newContext();
  const erasePage = await eraseContext.newPage();
  let erasureRequests = 0;
  await erasePage.route('**/api/index.php?*', route => {
    const request = route.request();
    const endpoint = new URL(request.url()).searchParams.get('route');
    if (endpoint === 'auth/export-data') {
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({
        format:'zeneelmeleti-muhely-personal-data-v1',
        exportedAt:'2026-11-08T22:00:00Z',
        profile:{id:'erase-fixture',email:'erase@example.invalid',display_name:'Törlési próbafiók',role:'student'},
        progress:{completedChapters:['ritmus'],xp:10},progressUpdatedAt:null
      })});
    }
    if (endpoint === 'auth/delete-account') {
      erasureRequests++;
      const body = request.postDataJSON();
      if (request.method() !== 'POST' || body.currentPassword !== 'correct-learner-pass' ||
          body.confirmation !== 'FIÓKOM TÖRLÉSE')
        return route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:'Malformed deletion'})});
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true})});
    }
    const data = endpoint === 'auth/me'
      ? {user:{id:'erase-fixture',email:'erase@example.invalid',displayName:'Törlési próbafiók',role:'student'}}
      : endpoint === 'auth/status'
      ? {available:true,registrationEnabled:false}
      : endpoint === 'progress'
      ? {progress:null,revision:'0'.repeat(64)}
      : endpoint === 'chat/status'
      ? {mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}}
      : {error:'Fixture endpoint unavailable'};
    return route.fulfill({status:data.error?404:200,contentType:'application/json',body:JSON.stringify(data)});
  });
  await erasePage.goto(root,{waitUntil:'domcontentloaded'});
  await erasePage.getByRole('button',{name:/06\. Profil/}).click();
  await erasePage.getByText('Törlési próbafiók').first().waitFor();
  const [personalDownload] = await Promise.all([
    erasePage.waitForEvent('download'),
    erasePage.getByRole('button',{name:'Saját adataim exportálása (JSON)'}).click()
  ]);
  if (!personalDownload.suggestedFilename().startsWith('zeneelmeleti-muhely-sajat-adataim-'))
    throw new Error('Personal data export did not download a user-scoped JSON file');
  await erasePage.evaluate(() => {
    localStorage.setItem('kodaly_pending_progress_erase-fixture', 'TEST_OFFLINE_SNAPSHOT');
  });
  await erasePage.getByRole('button',{name:'Fiók törlése'}).click();
  await checkAccessibility(erasePage, 'fiók megszüntetése');
  await erasePage.getByLabel('Jelenlegi jelszó').fill('correct-learner-pass');
  await erasePage.getByLabel(/A megerősítéshez írd be pontosan/).fill('FIÓKOM TÖRLÉSE');
  erasePage.once('dialog', dialog => dialog.dismiss());
  await erasePage.getByRole('button',{name:'Fiókom és adataim végleges törlése'}).click();
  if (erasureRequests !== 0) throw new Error('Cancelled account deletion sent an HTTP request');
  erasePage.once('dialog', dialog => dialog.accept());
  await erasePage.getByRole('button',{name:'Fiókom és adataim végleges törlése'}).click();
  await erasePage.getByText(/A fiókod törölve/).waitFor();
  if (erasureRequests !== 1) throw new Error('Confirmed deletion did not send exactly one request');
  if (await erasePage.evaluate(() => localStorage.getItem('kodaly_pending_progress_erase-fixture')) !== null)
    throw new Error('Deleted account retained its offline progress snapshot');
  await eraseContext.close();
  console.log('Account UI: erasure confirmation and per-account offline cleanup verified');

  // Storage is not always available (privacy mode, denied site permissions).
  // Both a guest and an authenticated learner must remain usable.
  for (const accountAvailable of [false,true]) {
    const lockedContext = await browser.newContext();
    await lockedContext.addInitScript(() => {
      Object.defineProperty(window,'localStorage',{
        configurable:true,
        get(){ throw new DOMException('Storage blocked by browser','SecurityError'); }
      });
    });
    const lockedPage = await lockedContext.newPage();
    await lockedPage.route('**/api/index.php?*', route => {
      const endpoint = new URL(route.request().url()).searchParams.get('route');
      const data = endpoint === 'auth/me'
        ? {user:accountAvailable
          ? {id:'storage-locked-user',email:'locked@example.invalid',displayName:'Tárolástiltás-fiók',role:'student'}
          : null}
        : endpoint === 'progress'
        ? {progress:null,revision:'0'.repeat(64)}
        : endpoint === 'auth/status'
        ? {available:true,registrationEnabled:false}
        : endpoint === 'chat/status'
        ? {mode:'fallback',knowledge:{indexedSources:0,lessonChunks:0}}
        : {error:'Fixture endpoint unavailable'};
      return route.fulfill({status:data.error?404:200,contentType:'application/json',body:JSON.stringify(data)});
    });
    await lockedPage.goto(root,{waitUntil:'domcontentloaded'});
    if(!accountAvailable){
      await lockedPage.getByRole('alert').filter({hasText:/helyi tárolója/}).waitFor();
    }
    await lockedPage.getByRole('button',{name:/06\. Profil/}).click();
    if(accountAvailable){
      await lockedPage.getByText('Tárolástiltás-fiók').first().waitFor();
    }else{
      await lockedPage.getByRole('alert').filter({hasText:/helyi tárolója/}).waitFor();
    }
    await lockedContext.close();
    console.log('Storage denied: '+(accountAvailable?'authenticated':'guest')+' UI usable');
  }

  // A-14 / A-20: two same-tick activations must not award the same
  // ear-training question twice. Use a fresh guest and deterministic shuffle
  // to exercise the actual React click handlers, not just the static data.
  const earContext = await browser.newContext({viewport:{width:1280,height:900}});
  await earContext.addInitScript(() => { Math.random = () => 0; });
  const earPage = await earContext.newPage();
  try {
    await earPage.goto(root,{waitUntil:'domcontentloaded'});
    await earPage.getByRole('button',{name:/05\. Hallás/}).click();
    await earPage.getByRole('heading',{name:'Hangközök felismerése'}).waitFor();
    const pressTwice = async (label) => earPage.getByRole('button',{name:label,exact:true})
      .evaluate(button => { button.click(); button.click(); });
    const guestXp = () => earPage.evaluate(() => {
      try {return JSON.parse(localStorage.getItem('kodaly_progress') || 'null')?.xp ?? 0;}
      catch {return 0;}
    });
    const startXp = await guestXp();
    await pressTwice('Kis Szekund (k2)');
    await earPage.getByText(/Helyes válasz! Szereztél/).waitFor();
    await earPage.waitForFunction(previous => {
      try{return (JSON.parse(localStorage.getItem('kodaly_progress') || 'null')?.xp ?? 0)>previous;}
      catch{return false;}
    },startXp);
    if ((await guestXp()) - startXp !== 25)
      throw new Error('Interval ear exercise awarded XP more than once');
    await earPage.getByRole('button',{name:'Következő kihívás'}).click();
    await earPage.getByRole('button',{name:'Hangsorok, ritmusok, hangértékek'}).click();
    await earPage.getByRole('heading',{name:'Hangzó felismerés és gyakorlás'}).waitFor();
    const afterInterval = await guestXp();
    await pressTwice('G-dúr');
    await earPage.getByText(/Helyes! \+25 XP/).waitFor();
    await earPage.waitForFunction(previous => {
      try{return (JSON.parse(localStorage.getItem('kodaly_progress') || 'null')?.xp ?? 0)>previous;}
      catch{return false;}
    },afterInterval);
    if ((await guestXp()) - afterInterval !== 25)
      throw new Error('Extended scale ear exercise awarded XP more than once');
    await earPage.getByRole('button',{name:'Következő feladat'}).click();
    await earPage.getByRole('button',{name:'Ritmusképletek'}).click();
    await earPage.getByRole('heading',{name:'Hangzó felismerés és gyakorlás'}).waitFor();
    const afterScale = await guestXp();
    await pressTwice('Nyújtott ritmus'); // Shuffle index 1 at Math.random=0
    await earPage.getByText(/Helyes! \+25 XP/).waitFor();
    await earPage.waitForFunction(previous => {
      try{return (JSON.parse(localStorage.getItem('kodaly_progress') || 'null')?.xp ?? 0)>previous;}
      catch{return false;}
    },afterScale);
    if ((await guestXp()) - afterScale !== 25)
      throw new Error('Extended rhythm ear exercise awarded XP more than once');
    // The fourth 25-XP exercise fills the daily 100-XP limit.
    await earPage.getByRole('button',{name:'Hangértékek',exact:true}).click();
    const beforeFourth = await guestXp();
    await pressTwice('Fél hangérték');
    await earPage.getByText('Helyes! +25 XP',{exact:true}).waitFor();
    await earPage.waitForFunction(previous => {
      try{return (JSON.parse(localStorage.getItem('kodaly_progress') || 'null')?.xp ?? 0)>previous;}
      catch{return false;}
    },beforeFourth);
    if ((await guestXp())-beforeFourth!==25)
      throw new Error('Fourth aural challenge did not fill the daily cap');
    // A correct answer remains educational, but must not claim +25 XP
    // after the common cap has been reached by different exercise modes.
    await earPage.getByRole('button',{name:'Ütemmutatók',exact:true}).click();
    const beforeCap = await guestXp();
    await pressTwice('3/4');
    await earPage.getByText('Helyes! A napi 100 XP-s gyakorlási kereted betelt.').waitFor();
    if ((await guestXp())!==beforeCap)
      throw new Error('Capped ear exercise credited extra XP');
    // The seven-era listening game must play actual WebAudio and must not
    // alter the already capped XP ledger.
    await earPage.getByRole('button',{name:'Zenetörténeti hangzásnyomozó'}).click();
    await earPage.getByRole('heading',{name:'Találd ki, melyik zenei jelenséget hallod!'}).waitFor();
    await earPage.getByRole('button',{name:'Zenetörténeti titkos hangminta lejátszása'}).click();
    const beforeHistory=await guestXp();
    await earPage.getByRole('group',{name:'Hallás alapján választható zenei jelenségek'})
      .getByRole('button').first().click();
    await earPage.getByRole('button',{name:'Következő korszak'}).waitFor();
    if((await guestXp())!==beforeHistory)throw new Error('Zenetörténeti önellenőrző játék tévesen XP-t adott');
    await earPage.getByRole('button',{name:'Következő korszak'}).click();
    await earPage.getByText('Kihívás 2 / 7').waitFor();
    console.log('Ear: seven-era original sound detective plays, grades and preserves XP');

    await earPage.getByRole('button',{name:/02\. Szókártyák/}).click();
    await earPage.getByLabel('Szókártyák témaköre')
      .selectOption('Zenetörténet – hangzó jelenségek');
    await earPage.getByLabel('Csak a még gyakorlandó szókártyák').check();
    await earPage.getByText('14 szókártya a kiválasztott témakörben').waitFor();
    await earPage.getByLabel('Csak a még gyakorlandó szókártyák').uncheck();
    console.log('Flashcards: 14 new history concepts and focused practice visible');

    await earPage.getByRole('button',{name:/03\. Játék/}).click();
    await earPage.getByLabel('Párosító témaköre')
      .selectOption('Ének-zene tantárgy-pedagógia – óragyakorlat');
    await earPage.getByText('Téves próbák:').waitFor();
    console.log('Matching: new source-based teaching scenarios and mistake challenge visible');

    await earPage.getByRole('button',{name:/04\. Teszt/}).click();
    await earPage.getByRole('button',{name:'Villámkvíz (5)'}).click();
    await earPage.getByText('5 kérdés a kiválasztott témakörben').waitFor();
    await earPage.getByText(/nem ment pontszámot/).waitFor();
    console.log('Quiz: optional ungraded five-question lightning round visible');
    console.log('Ear training: shared 100 XP cap and capped-answer feedback are consistent');
    console.log('Ear training: interval, scale and rhythm award at most one XP event on rapid clicks');
  } finally {
    await earContext.close();
  }

  console.log('Browser smoke checks PASSED');
} catch(error) {
  failures.push(error instanceof Error ? error.stack : String(error));
} finally {
  await browser.close();
}
if(failures.length) {
  console.error(failures.join('\n'));
  process.exitCode=1;
}
