import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MUSIC_CHAPTERS} from '../src/data/musicData';
import {COLLECTION_EXAMPLES} from '../src/data/collectionLessonExamples';
import {INTERVAL_EXAMPLES} from '../src/components/IntervalExamplesVisual';
import {MAJOR_SCALES,MINOR_SCALES,TRIADS,C_MAJOR_INVERSIONS} from '../src/data/tonalExamples';
import {TUTOR_EXERCISES,recommendTutorExercises} from '../src/data/tutorExercises';

const ids=(question:string,answer='A forrás ellenőrzött magyarázata.')=>
  recommendTutorExercises(question,answer).map(x=>x.id);

test('every curated tutor link points to a real and rendered interactive lesson',()=>{
 const seen=new Set<string>();
 for(const link of TUTOR_EXERCISES){
  assert.ok(!seen.has(link.id),'Duplicate tutor practice ID: '+link.id);
  seen.add(link.id);
  const chapter=MUSIC_CHAPTERS.find(c=>c.id===link.chapterId);
  assert.ok(chapter,'Missing chapter: '+link.chapterId);
  assert.ok(chapter.subchapters.some(s=>s.id===link.subchapterId),
    'Missing interactive subchapter: '+link.subchapterId);
  if(link.exampleId){
   const key=link.subchapterId as keyof typeof COLLECTION_EXAMPLES;
   assert.ok(COLLECTION_EXAMPLES[key]?.some(x=>x.id===link.exampleId),
     'MusicXML example missing: '+link.exampleId);
  }
  if(link.intervalSemitones!==undefined)assert.ok(
   INTERVAL_EXAMPLES.some(x=>x.semitones===link.intervalSemitones),'Interval not playable');
  if(link.tonalExampleName)assert.ok(
   [...MAJOR_SCALES,...MINOR_SCALES,...TRIADS,...C_MAJOR_INVERSIONS]
    .some(x=>x.name===link.tonalExampleName),'Tonal example missing: '+link.tonalExampleName);
 }
 const detail=readFileSync('src/components/ChapterDetailView.tsx','utf8');
 for(const key of ['RhythmFiguresVisual','MeterExamplesVisual','SolfegeScaleVisual',
  'IntervalExamplesVisual','CollectionLessonVisual','TonalExamplesVisual','CircleOfFifthsVisual']){
  assert.ok(detail.includes(key),'Missing actual interactive visual '+key);
 }
});

test('musical homonyms and aliases go to the right real MusicXML example',()=>{
 assert.deepEqual(ids('Mi az a triton hangkészlet?'),['collection-triton']);
 assert.deepEqual(ids('Mi a tritónusz?'),['tritone-interval']);
 assert.deepEqual(ids('Mi a szűkített kvint?'),['tritone-interval']);
 assert.deepEqual(ids('Mi a tiszta kvint?'),['perfect-fifth']);
 assert.deepEqual(ids('Mit jelent a pentachord?'),['collection-pentachord']);
 assert.deepEqual(ids('Mit jelent a hexachord?'),['collection-hexachord']);
 assert.deepEqual(ids('Mi a biton?'),['collection-biton']);
 assert.deepEqual(ids('Mi a tetraton?'),['collection-tetraton']);
 assert.deepEqual(ids('Mi a pentaton hangkészlet?'),['collection-pentaton']);
 assert.deepEqual(ids('Mutass emelkedő pentaton dallamot'),['collection-pentaton','pentatonic-melodies']);
});

test('major, minor, rhythms, key signatures, and solfege link to real playable lessons',()=>{
 assert.deepEqual(ids('Mi az a kvintkör?'),['circle-fifths']);
 assert.deepEqual(ids('Mi a G-dúr hangsor?'),['g-major-scale']);
 assert.deepEqual(ids('Miben különbözik a harmonikus moll?'),['harmonic-minor']);
 assert.deepEqual(ids('A dallamos mollról kérdeznék'),['melodic-minor']);
 assert.deepEqual(ids('Mi a triád?'),['triads']);
 assert.deepEqual(ids('Mi a szinkópa?'),['rhythm-patterns']);
 assert.deepEqual(ids('Mi az a 6/8-os ütem?'),['meters']);
 assert.deepEqual(ids('Mi az abszolút hangnevek szerepe?'),['solfege']);
 assert.deepEqual(ids('Mi a relatív szolmizáció?'),['solfege']);
});

test('never invent an exercise for unknown topics or an empty/unsourced answer',()=>{
 assert.deepEqual(ids('Mi a zorbafonikus hetedik kvantumhangzat?'),[]);
 assert.deepEqual(ids('Hogyan zajlik a 2026-os tanév?'),[]);
 assert.deepEqual(ids('Mi a szinkópa?','Erre a kérdésre most nem találtam elég pontos magyarázatot.'),[]);
 assert.deepEqual(ids('Mi a kvintkör?','Nem találtam eléggé releváns, rövid választ a helyi forrásokban.'),[]);
 assert.deepEqual(ids('Mi a kvintkör?',''),[]);
 assert.ok(ids('Mi a különbség a tiszta kvint és szűkített kvint között?').length<=2);
});

test('chat proposal opens exact in-app lesson, never arbitrary generated paths',()=>{
 const app=readFileSync('src/App.tsx','utf8');
 const chat=readFileSync('src/components/ChatAssistant.tsx','utf8');
 const chapter=readFileSync('src/components/ChapterDetailView.tsx','utf8');
 const collection=readFileSync('src/components/CollectionLessonVisual.tsx','utf8');
 assert.match(app,/TUTOR_EXERCISES\.find/);
 assert.match(app,/chapter\?\.subchapters\.some/);
 assert.match(app,/onOpenExercise=\{openTutorExercise\}/);
 assert.match(app,/initialSubchapterId=\{tutorExerciseTarget\?\.subchapterId\}/);
 assert.match(chapter,/initialExampleId=\{initialExampleId\}/);
 assert.match(collection,/examples\.findIndex\(e=>e\.id===initialExampleId\)/);
 assert.match(chat,/aria-label="Kapcsolódó interaktív zenei gyakorlatok"/);
 assert.match(chat,/onOpenExercise\(exercise\.id\)/);
});
