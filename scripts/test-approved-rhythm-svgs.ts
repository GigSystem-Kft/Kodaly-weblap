import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';

const approvedFiles:Record<string,string>={
 'notation/ritmus/egesz.svg':'bc5e7b6bc635272dd2b6eef5c783c89625ab32181c1f852964ac0c0ccc1a0ff5',
 'notation/ritmus/fel.svg':'437521b2257147fac960806cac16272f877a5ce5ca15314b7bd6e3333e6413f9',
 'notation/ritmus/negyed.svg':'68a6ac715c12df014efeea23810fc9016941e844b641a8b03dcb59fa19c57618',
 'notation/ritmus/nyolcad.svg':'4ca285d290bca82355af82ef795d50d8f692fc07b1edf0c840369649a071eef4',
 'notation/ritmus/tizenhatod.svg':'12551b14ba237d1fcbc640a64f8b9d44c0e2a00bf6a2a0e7483cd85e6ca56609',
 'notation/ritmus/szunetek.svg':'d23bd8b08935e994375e38d8bf97f6982e4336539d7d52fba8bbb0c077bcf534',
 'musicxml/ritmus/egesz-feliratos.musicxml':'4d459011ac4b6d1c7ca9b67afef0e283d2d3692a322716c1a71c55e7d7462545',
 'musicxml/ritmus/negyed-feliratos.musicxml':'01bbd7db23ed18e73a8ab01681e5b81606bd2b2d0bcba20f5360395547d41135',
 'musicxml/ritmus/nyolcad-feliratos.musicxml':'e964e03ada949bf65d57d4d41c20c9b22eecf3d9c55a0a466ff5f824864c2485',
 'musicxml/ritmus/tizenhatod-feliratos.musicxml':'1f03aa8eb4ccf05abf3c4c8901c6c8db9251596194c8619770b89f441f897273',
 'musicxml/ritmus/szunetek.musicxml':'17b82cc8deedbef8a9c3c600f849afddf9f18116935b19782e233209323f3d60'
};

const readApproved=(name:string)=>readFileSync(resolve('public',name),'utf8');

test('All 11 approved source files are byte-for-byte unchanged and SVGs remain passive',()=>{
 for(const [name,sha] of Object.entries(approvedFiles)){
  const content=readFileSync(resolve('public',name));
  const actual=createHash('sha256').update(content).digest('hex');
  assert.equal(actual,sha,'Original MuseScore bytes changed: '+name);
  if(name.endsWith('.svg')){
   const svg=content.toString('utf8');
   assert.match(svg,/^<\?xml[^>]+>\s*<svg /);
   assert.match(svg,/<\/svg>\s*$/);
   assert.doesNotMatch(svg,/<script\b|<foreignObject\b|<image\b|onload\s*=|onerror\s*=|javascript:/i);
   assert.match(svg,/<path\b/);
  }
 }
});

function notes(xml:string):string[]{
 return [...xml.matchAll(/<note\b[^>]*>([\s\S]*?)<\/note>/g)].map(m=>m[1]);
}
function beats(xml:string):number{
 const d=Number(xml.match(/<divisions>(\d+)<\/divisions>/)?.[1]);
 return notes(xml).reduce((sum,n)=>sum+Number(n.match(/<duration>(\d+)<\/duration>/)?.[1])/d,0);
}
function beams(xml:string):number[][]{
 let current:number[]=[];
 const output:number[][]=[];
 for(const [i,n] of notes(xml).entries()){
   const b=n.match(/<beam number="1">(begin|continue|end)<\/beam>/)?.[1];
   if(b==='begin')current=[i+1];
   else if(b==='continue')current.push(i+1);
   else if(b==='end'){current.push(i+1);output.push(current);current=[];}
 }
 assert.equal(current.length,0,'unterminated beam group');
 return output;
}

test('New annotated examples retain pedagogical TI and RI labels and authored beam groups',()=>{
 const n=readApproved('musicxml/ritmus/nyolcad-feliratos.musicxml');
 const t=readApproved('musicxml/ritmus/tizenhatod-feliratos.musicxml');
 assert.equal(notes(n).length,8);
 assert.equal(notes(t).length,16);
 assert.equal(beats(n),4);
 assert.equal(beats(t),4);
 assert.equal((n.match(/<text>TI<\/text>/g)||[]).length,8);
 assert.equal((t.match(/<text>RI<\/text>/g)||[]).length,16);
 assert.deepEqual(beams(n),[[1,2,3,4],[5,6]]);
 assert.deepEqual(beams(t),[[1,2,3,4],[5,6,7,8],[9,10],[11,12]]);
 assert.match(readApproved('musicxml/ritmus/egesz-feliratos.musicxml'),/TÁ\s+-\s+Á/);
 assert.match(readApproved('musicxml/ritmus/negyed-feliratos.musicxml'),/TÁ\s+TÁ/);
});

test('Five printed rests are preserved; extra sixteenth rest remains hidden',()=>{
 const xml=readApproved('musicxml/ritmus/szunetek.musicxml');
 const r=notes(xml);
 assert.deepEqual(r.map(n=>n.match(/<type>([^<]+)<\/type>/)?.[1]),
   ['16th','eighth','quarter','half','whole','16th']);
 assert.ok(r.every(n=>n.includes('<rest/>')),'rest score must contain no pitched notes');
 assert.equal((xml.match(/<note\b[^>]*print-object="no"[^>]*>/g)||[]).length,1,
   'The extra layout-only sixteenth rest must remain invisible');
 assert.match(xml,/<note[^>]*print-object="no"[^>]*>\s*<rest\/>/);
 assert.match(xml,/<time print-object="no">[\s\S]*?<beats>8<\/beats>/);
 assert.equal(beats(xml),8);
 assert.equal((xml.match(/<line-detail line="\d" print-object="no"\/>/g)||[]).length,5);
});

test('Rhythm tables and paragraph-adjacent illustrations use original MuseScore SVG',()=>{
 for(const filename of ['src/components/NotationTable.tsx','src/components/NoteGallery.tsx']){
  const source=readFileSync(filename,'utf8');
  for(const name of ['egesz','fel','negyed','nyolcad','tizenhatod','szunetek']){
   assert.ok(source.includes('/notation/ritmus/'+name+'.svg'),filename+': '+name);
  }
  assert.doesNotMatch(source,/assets\/images\/ritmus_(egesz|fel|negyed|nyolcad|tizenhatod|szunetek)\.png/);
 }
 const inline=readFileSync('src/data/inlineRhythmScores.ts','utf8');
 for(const name of ['egesz','fel','negyed','nyolcad','tizenhatod','szunetek'])
   assert.ok(inline.includes("'"+name+"'"),'Inline score missing: '+name);
 const lessons=readFileSync('src/data/lessonIllustrations.ts','utf8');
 assert.doesNotMatch(lessons,/['"]ritmus-alapok['"]\s*:/);
 assert.doesNotMatch(lessons,/['"]ritmuskepsz['"]\s*:/);
 const pwa=readFileSync('scripts/build-pwa.mjs','utf8');
 assert.ok(pwa.includes('/notation/ritmus/szunetek.svg'));
 assert.ok(pwa.includes('/notation/ritmus/tizenhatod.svg'));
});
