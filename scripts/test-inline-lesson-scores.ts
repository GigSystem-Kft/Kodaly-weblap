import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MUSIC_CHAPTERS } from '../src/data/musicData';
import { ADDITIONAL_LESSONS } from '../src/data/extendedMusicData';
import { INLINE_LESSON_SCORES } from '../src/data/inlineLessonScores';

test('Requested 1.1 and 1.2 titles and rest text are in the correct lessons',()=>{
 const chapter=MUSIC_CHAPTERS.find(c=>c.id==='ritmus');
 assert.ok(chapter);
 const first=chapter.subchapters.find(s=>s.id==='ritmus-alapok');
 const second=chapter.subchapters.find(s=>s.id==='ritmuskepsz');
 assert.equal(first?.title,'1.1 Ritmus, ritmusértékek, szünetek');
 assert.equal(second?.title,'1.2 Ritmusképletek');
 assert.match(first!.content[8],/^Szünetértékek:/);
 assert.equal(first!.content.length,9);
 assert.equal(second!.content.length,4);
 assert.ok(second!.content.every(s=>!s.startsWith('Szünetjelek:')));
});

test('All twelve author SVGs are safe, valid and attached to matching paragraphs',()=>{
 const first=MUSIC_CHAPTERS.find(c=>c.id==='ritmus')!;
 const clef=MUSIC_CHAPTERS.find(c=>c.id==='hangok-kulcsok')!;
 const scoreSections=[
  {id:'ritmus-alapok',lesson:first.subchapters.find(c=>c.id==='ritmus-alapok')!,list:[[3,'egesz'],[4,'fel'],[5,'negyed'],[6,'nyolcad'],[7,'tizenhatod'],[8,'szunetek']]},
  {id:'ritmuskepsz',lesson:first.subchapters.find(c=>c.id==='ritmuskepsz')!,list:[[0,'szinkopa'],[1,'eles'],[2,'nyujtott'],[3,'triola']]},
  {id:'abszolutm-hangok',lesson:clef.subchapters.find(c=>c.id==='abszolutm-hangok')!,list:[[0,'vonalkoz'],[1,'kulcsok']]},
  {id:'kottaolvasas',lesson:ADDITIONAL_LESSONS['hangok-kulcsok'].find(c=>c.id==='kottaolvasas')!,list:[[0,'vonalkoz'],[2,'kulcsok']]}
 ] as const;
 for(const {id,lesson,list} of scoreSections){
  assert.ok(lesson,id+' lesson exists');
  const scores=INLINE_LESSON_SCORES[id];
  assert.deepEqual(Object.keys(scores).map(Number),list.map(([i])=>i),id+' correct positions');
  for(const [index,name] of list) {
    assert.ok(lesson.content[index],id+'/'+index+' associated prose');
    const score=scores[index]!;
    assert.ok(score.image.endsWith('/'+name+'.svg'));
    const svg=readFileSync('public'+score.image,'utf8');
    assert.match(svg,/<svg\b/);
    assert.match(svg,/<\/svg>/);
    assert.doesNotMatch(svg,/<script\b|<foreignObject\b|onload\s*=|onerror\s*=|javascript:/i);
  }
 }
 const view=readFileSync('src/components/ChapterDetailView.tsx','utf8');
 assert.match(view,/INLINE_LESSON_SCORES\[currentSub\.id\]\?\.\[i\]/);
 assert.match(view,/INLINE_LESSON_SCORES\[currentSub\.id\]\s*\?\s*\[\]/);
});

test('The PWA includes and fingerprints all source-score SVGs',()=>{
 const script=readFileSync('scripts/build-pwa.mjs','utf8');
 const unique=new Set(Object.values(INLINE_LESSON_SCORES).flatMap(v=>Object.values(v).map(s=>s.image)));
 assert.equal(unique.size,12);
 for(const p of unique) assert.ok(script.includes("'"+p+"'"),'PWA shell missing '+p);
 assert.match(script,/for\(const item of shell\.filter\(p=>p\.startsWith\('\/notation\/'\)\)\)/);
});
