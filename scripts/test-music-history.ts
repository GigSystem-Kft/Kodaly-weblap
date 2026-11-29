import assert from 'node:assert/strict';
import test from 'node:test';
import { MUSIC_HISTORY } from '../src/data/musicHistory';
import { MUSIC_HISTORY_MASTERCLASS } from '../src/data/musicHistoryMasterclass';
import { HISTORY_AUDIO_EXAMPLES,historySoundPairs } from '../src/data/musicHistoryAudioAdvanced';
import {readFileSync} from 'node:fs';
import { COMPOSER_BIOGRAPHIES, GUIDED_LISTENING } from '../src/data/musicHistoryProfiles';
import { PORTRAIT_QUIZZES, PORTRAIT_FLASHCARDS, PORTRAIT_MATCHING } from '../src/data/musicHistoryExerciseBank';

test('music history chapter contains unique sourced eras', () => {
  assert.equal(MUSIC_HISTORY.length, 7);
  assert.equal(new Set(MUSIC_HISTORY.map(item=>item.id)).size, MUSIC_HISTORY.length);
  assert.equal(MUSIC_HISTORY[0].id, 'kezdetek');
  assert.equal(MUSIC_HISTORY[MUSIC_HISTORY.length-1].id, 'huszadik');
  for (const item of MUSIC_HISTORY) {
    assert.ok(item.lead.length > 60, 'each era has a meaningful explanation');
    assert.ok(item.sourceLinks.length >= 1);
    assert.ok(item.sourceLinks.every(link => link.url.startsWith('https://hu.wikipedia.org/wiki/')));
    assert.ok(item.features.length >= 3);
    assert.ok(item.figures.length >= 3);
    assert.ok(item.question && item.example);
  }
});

test('composer biographies and guided listening cover each historical period', () => {
  assert.equal(COMPOSER_BIOGRAPHIES.length, 7);
  assert.equal(GUIDED_LISTENING.length, 7);
  assert.equal(PORTRAIT_QUIZZES.length, 14);
  assert.equal(PORTRAIT_FLASHCARDS.length, 7);
  assert.equal(PORTRAIT_MATCHING.length, 7);
  const periods = MUSIC_HISTORY.map(p=>p.id);
  assert.deepEqual([...new Set(COMPOSER_BIOGRAPHIES.map(p=>p.periodId))].sort(),[...periods].sort());
  assert.deepEqual([...new Set(GUIDED_LISTENING.map(p=>p.periodId))].sort(),[...periods].sort());
  for (const person of COMPOSER_BIOGRAPHIES) {
    assert.ok(person.significance.length > 110);
    assert.ok(person.sourceUrl.startsWith('https://hu.wikipedia.org/wiki/'));
  }
  for (const study of GUIDED_LISTENING) {
    assert.equal(study.during.length, 3);
    assert.ok(study.before && study.after && study.sampleAnswer && study.sourceUrl);
  }
  for (const question of PORTRAIT_QUIZZES) {
    assert.equal(question.options.length,4);
    assert.equal(new Set(question.options).size,4);
    assert.ok(question.correctIndex >= 0 && question.correctIndex < 4);
    assert.equal(question.chapterId,'zenetortenet');
  }
});

test('seven detailed original masterclasses align with all seven periods and the supplied sixteen-page source',()=>{
 const periods=MUSIC_HISTORY.map(p=>p.id);
 assert.equal(MUSIC_HISTORY_MASTERCLASS.length,7);
 assert.deepEqual(MUSIC_HISTORY_MASTERCLASS.map(s=>s.periodId).sort(),[...periods].sort());
 for(const unit of MUSIC_HISTORY_MASTERCLASS){
  assert.ok(unit.thesis.length>70,unit.periodId+' meaningful thesis');
  assert.equal(unit.interpretation.length,2);
  assert.ok(unit.interpretation.every(p=>p.length>350),unit.periodId+' extensive explanation');
  assert.ok(unit.sourcePages.length>=1);
  assert.ok(unit.sourcePages.every(page=>page>=1 && page<=16));
  assert.ok(unit.sourceCriticism.length>145,unit.periodId+' source criticism');
  assert.ok(unit.classroom.audience.length>5 && unit.classroom.duration);
  assert.ok(unit.classroom.objective.length>70);
  assert.equal(unit.classroom.phases.length,4,unit.periodId+' classroom learning path');
  assert.ok(unit.classroom.phases.every(p=>p.heading.length>5&&p.task.length>55&&p.observe.length>60));
  assert.ok(unit.classroom.differentiation.length>=2);
  assert.ok(unit.classroom.evidence.length>=2);
  assert.ok(unit.listening.instruction.length>75);
  assert.equal(unit.listening.questions.length,2);
  assert.ok(unit.listening.answer.length>95);
 }
});

test('each period has two original playable, bounded, multi-voice-capable sound comparisons',()=>{
 assert.equal(HISTORY_AUDIO_EXAMPLES.length,14);
 assert.equal(new Set(HISTORY_AUDIO_EXAMPLES.map(x=>x.id)).size,14);
 for(const period of MUSIC_HISTORY){
  const pair=historySoundPairs(period.id);
  assert.equal(pair.length,2,'A/B comparison: '+period.name);
  assert.ok(pair[0].title.startsWith('A – ') && pair[1].title.startsWith('B – '));
  assert.notDeepEqual(pair[0].notes,pair[1].notes,'Audible change: '+period.id);
  for(const sample of pair){
   assert.ok(sample.learningPoint.length>52);
   assert.ok(sample.listenFor.length>25);
   assert.ok(sample.bpm>=60&&sample.bpm<=150);
   assert.ok(sample.waves.length>=1&&sample.waves.length<=3);
   assert.ok(sample.notes.length>=8,'Each sample must emit actual notes');
   assert.ok(sample.notes.every(note=>
     Number.isInteger(note[0])&&note[0]>=36&&note[0]<=90&&
     note[1]>=0&&note[2]>.1&&note[2]<=2.6&&
     Number.isInteger(note[3])&&note[3]>=0&&note[3]<sample.waves.length&&
     (note[4]===undefined||(note[4]>=.2&&note[4]<=1.1))
   ),sample.id+' playback-note constraints');
   const last=Math.max(...sample.notes.map(n=>(n[1]+n[2])*60/sample.bpm));
   assert.ok(last>=3&&last<=15,'Runnable, short playable sample: '+sample.id);
  }
 }
 for(const period of ['kezdetek','kozepkor','reneszansz','barokk','huszadik']){
  assert.ok(historySoundPairs(period)[1].notes.some(note=>note[3]===1),
    period+' contrasting polyphonic/bass example must actually contain voice two');
 }
 const modern=historySoundPairs('huszadik')[0];
 const accents=modern.notes.map(note=>note[4]??0);
 assert.deepEqual(accents.slice(0,7).map((x,i)=>x>.9?i:-1).filter(x=>x>=0),[0,2,4]);
 assert.deepEqual(accents.slice(7,14).map((x,i)=>x>.9?i:-1).filter(x=>x>=0),[0,2,4]);
});

test('history frontend exposes safe, accessible native WebAudio controls and source distinctions',()=>{
 const v=readFileSync('src/components/MusicHistoryView.tsx','utf8');
 const c=readFileSync('src/components/HistoryComparisonAudio.tsx','utf8');
 const m=readFileSync('src/components/HistoryMasterclassSection.tsx','utf8');
 const legacy=readFileSync('src/components/HistorySupplementSection.tsx','utf8');
 assert.match(v,/<HistoryMasterclassSection periodId=\{period\.id\}/);
 assert.match(m,/<HistoryComparisonAudio periodId=\{periodId\}/);
 assert.match(c,/AudioContext/);
 assert.match(c,/oscillator\.frequency\.setValueAtTime/);
 assert.match(c,/createDynamicsCompressor/);
 assert.match(c,/aria-pressed=\{playing\}/);
 assert.match(c,/Két összehasonlítható hangzó példa/);
 assert.match(c,/nem történeti művek/i);
 assert.match(legacy,/history-sound-change/);
 assert.match(m,/Valódi zenetörténeti művek/);
 assert.match(m,/Forráskritikai megjegyzés/);
 assert.match(m,/Kipróbálható tanítási forgatókönyv/);
 assert.match(v,/MUSIC_HISTORY_MASTERCLASS\.filter/);
});
