import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MUSIC_CHAPTERS } from '../src/data/musicData';
import { INLINE_RHYTHM_SCORES } from '../src/data/inlineRhythmScores';

const chapter=MUSIC_CHAPTERS.find(c=>c.id==='ritmus');
if(!chapter)throw Error('Missing rhythm chapter');

test('Requested 1.1 and 1.2 labels are exact; rest values belong in 1.1 only',()=>{
  const one=chapter!.subchapters.find(s=>s.id==='ritmus-alapok');
  const two=chapter!.subchapters.find(s=>s.id==='ritmuskepsz');
  assert.equal(one?.title,'1.1 Ritmus, ritmusértékek, szünetek');
  assert.equal(two?.title,'1.2 Ritmusképletek');
  assert.match(one!.content[8],/^Szünetjelek:/);
  assert.ok(two!.content.every(text=>!text.startsWith('Szünetjelek:')));
  assert.equal(one!.content.length,9);
  assert.equal(two!.content.length,4);
  const legacy=readFileSync('src/data/lessonIllustrations.ts','utf8');
  assert.doesNotMatch(legacy,/['"]ritmus-alapok['"]\s*:/,'1.1 bottom gallery must be removed');
  assert.doesNotMatch(legacy,/['"]ritmuskepsz['"]\s*:/,'1.2 bottom gallery must be removed');
});

test('All 10 original MuseScore SVGs map precisely next to relevant lesson prose',()=>{
  const expectations:{
    subId:string,indices:number[],ids:string[],patterns:RegExp[]
  }[]=[
    {
      subId:'ritmus-alapok',indices:[3,4,5,6,7,8],
      ids:['egesz','fel','negyed','nyolcad','tizenhatod','szunetek'],
      patterns:[/^Egész érték/,/^Fél érték/,/^Negyed érték/,/^Nyolcad érték/,/^Tizenhatod érték/,/^Szünetjelek/]
    },
    {
      subId:'ritmuskepsz',indices:[0,1,2,3],
      ids:['szinkopa','eles','nyujtott','triola'],
      patterns:[/^Szinkópa/,/^Éles ritmus/,/^Nyújtott ritmus/,/^Triola/]
    }
  ];
  for(const entry of expectations){
    const sub=chapter!.subchapters.find(s=>s.id===entry.subId);
    assert.ok(sub);
    const images=INLINE_RHYTHM_SCORES[entry.subId];
    assert.deepEqual(Object.keys(images).map(Number),entry.indices);
    entry.indices.forEach((index,j)=>{
      assert.match(sub!.content[index],entry.patterns[j]);
      const image=images[index]?.image;
      assert.equal(image,'/notation/ritmus/'+entry.ids[j]+'.svg');
      const svg=readFileSync('public'+image,'utf8');
      assert.match(svg,/<svg\b/);
      assert.match(svg,/<\/svg>/);
      assert.doesNotMatch(svg,/<script\b|<foreignObject\b|onload\s*=|onerror\s*=/i);
    });
  }
  const renderer=readFileSync('src/components/ChapterDetailView.tsx','utf8');
  assert.match(renderer,/INLINE_RHYTHM_SCORES\[currentSub\.id\]\?\.\[i\]/);
  assert.match(renderer,/setZoom\(\{src:score\.image,alt:score\.title\}\)/);
});

test('Uploaded rhythm-formula MusicXML retains original pulse values and meter',()=>{
  const specs=[
    {id:'szinkopa',types:['eighth','quarter','eighth'],durations:[1,2,1],beats:'2',divisions:2},
    {id:'eles',types:['eighth','quarter'],durations:[1,3],beats:'2',divisions:2},
    {id:'nyujtott',types:['quarter','eighth'],durations:[3,1],beats:'2',divisions:2},
    {id:'triola',types:['eighth','eighth','eighth'],durations:[2,2,2],beats:'1',divisions:6}
  ];
  for(const s of specs){
    const xml=readFileSync('public/musicxml/ritmus/'+s.id+'.musicxml','utf8');
    assert.match(xml,/<score-partwise\s+version="4.0">/);
    assert.match(xml,/<software>MuseScore Studio 4\.7\.7<\/software>/);
    assert.match(xml,new RegExp('<beats>'+s.beats+'</beats>'));
    assert.match(xml,/<beat-type>4<\/beat-type>/);
    assert.match(xml,new RegExp('<divisions>'+s.divisions+'</divisions>'));
    const ns=[...xml.matchAll(/<note\b[^>]*>([\s\S]*?)<\/note>/g)].map(m=>m[1]);
    assert.deepEqual(ns.map(n=>n.match(/<type>([^<]+)<\/type>/)?.[1]),s.types);
    assert.deepEqual(ns.map(n=>Number(n.match(/<duration>([^<]+)<\/duration>/)?.[1])),s.durations);
    const svg=readFileSync('public/notation/ritmus/'+s.id+'.svg','utf8');
    assert.match(svg,/<svg\b/);
    assert.equal((xml.match(/<line-detail line="[1-5]" print-object="no"\/>/g)||[]).length,5);
    if(s.id==='triola'){
      assert.equal((xml.match(/<actual-notes>3<\/actual-notes>/g)||[]).length,3);
      assert.match(xml,/<tuplet type="start"/);
      assert.match(xml,/<tuplet type="stop"/);
    }
  }
});

test('Tutor AI whitelisted rhythm pictures follow the new inline source mapping',()=>{
  const tutor=readFileSync('src/data/tutorVisuals.ts','utf8');
  assert.match(tutor,/ritmus:\s*fromInline\('ritmus', 'ritmuskepsz', 0\)/);
  assert.match(tutor,/szunetek:\s*fromInline\('szunetek', 'ritmus-alapok', 8\)/);
  assert.doesNotMatch(tutor,/fromLesson\('ritmus', 'ritmuskepsz'/);
  assert.doesNotMatch(tutor,/fromLesson\('szunetek', 'ritmuskepsz'/);
});

test('Offline PWA contains all 10 inline score images and refreshes on their change',()=>{
  const file=readFileSync('scripts/build-pwa.mjs','utf8');
  for(const imgs of Object.values(INLINE_RHYTHM_SCORES)){
    for(const entry of Object.values(imgs))assert.ok(file.includes("'"+entry.image+"'"),entry.image);
  }
  assert.match(file,/for\(const item of shell\.filter\(p=>p\.startsWith\('\/notation\/ritmus\/'\)\)\)/);
});
