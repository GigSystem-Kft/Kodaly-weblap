import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSIC_CHAPTERS } from '../src/data/musicData';
import { rhythmFigurePattern } from '../src/utils/rhythmFigures';
import { rhythmScoreMusicXml } from '../src/utils/rhythmScoreMusicXml';
import { NYUJOTT_ELES_LESSON, NYUJOTT_ELES_MUSIC_EXAMPLES } from '../src/data/nyujtottElesLesson';
import { SZINKOPA_MUSIC_EXAMPLES, szinkopaScoreMusicXml } from '../src/data/szinkopaLesson';

test('a nyújtott és az éles ritmus pontosan két negyed és két hangindítás',()=>{
  const expected = {
    nyujtott: {starts:[0,1.5],durations:[1.5,0.5],xml:[720,240]},
    eles: {starts:[0,0.5],durations:[0.5,1.5],xml:[240,720]}
  } as const;
  for(const id of ['nyujtott','eles'] as const){
    const pattern=rhythmFigurePattern(id,60);
    assert.deepEqual(pattern.events.map(e=>e.startBeats),expected[id].starts);
    assert.deepEqual(pattern.events.map(e=>e.durationBeats),expected[id].durations);
    assert.equal(pattern.totalSeconds,2);
    const notes=NYUJOTT_ELES_MUSIC_EXAMPLES[id];
    assert.deepEqual(notes.map(n=>n.duration),expected[id].xml);
    assert.ok(notes.every(n=>n.pitch==='G4'),'Csak a ritmust, ne a dallamot kelljen felismerni');
    const xml=rhythmScoreMusicXml(notes);
    assert.match(xml,/<beats>2<\/beats><beat-type>4<\/beat-type>/);
    assert.deepEqual(Array.from(xml.matchAll(/<duration>(\d+)<\/duration>/g),m=>Number(m[1])),expected[id].xml);
    assert.equal((xml.match(/<dot\/>/g)||[]).length,1,'Pontosan egy pontozott negyed kell');
    assert.match(xml,/<type>quarter<\/type><dot\/>/);
    assert.equal((xml.match(/<pitch><step>G<\/step><octave>4<\/octave><\/pitch>/g)||[]).length,2);
    assert.equal(notes.reduce((sum,n)=>sum+n.duration,0),960);
  }
});

test('a Szinkópa és az új lecke ugyanazt a MusicXML-motort használja',()=>{
  const xml1=szinkopaScoreMusicXml('szinkopa');
  const xml2=rhythmScoreMusicXml(SZINKOPA_MUSIC_EXAMPLES.szinkopa);
  assert.equal(xml1,xml2);
  assert.equal(NYUJOTT_ELES_LESSON.patterns.length,2);
});

test('a 1.2b önálló alfejezet a meglévő tananyag és mentés megváltoztatása nélkül',()=>{
  const rhythm=MUSIC_CHAPTERS.find(c=>c.id==='ritmus');
  assert.ok(rhythm);
  assert.deepEqual(rhythm.subchapters.map(sub=>sub.id),
    ['ritmus-alapok','ritmuskepsz','ritmus-szinkopa','ritmus-nyujtott-eles','ritmus-triola','ritmus-muhely','tempo-utem']);
  assert.equal(NYUJOTT_ELES_LESSON.id,'ritmus-nyujtott-eles');
  assert.equal(NYUJOTT_ELES_LESSON.goals.length,3);
  assert.ok(NYUJOTT_ELES_LESSON.cards.length>=4);
  assert.equal(NYUJOTT_ELES_LESSON.matches.length,3);
  assert.equal(NYUJOTT_ELES_LESSON.questions.length,4);
  assert.equal(NYUJOTT_ELES_LESSON.pedagogy.length,6);
  assert.equal(NYUJOTT_ELES_LESSON.formulas.length,2);
  assert.deepEqual(NYUJOTT_ELES_LESSON.patterns.map(p=>p.id),['nyujtott','eles']);
  for(const q of NYUJOTT_ELES_LESSON.questions){
    assert.equal(q.options.length,3);
    assert.ok(q.correctIndex>=0 && q.correctIndex<q.options.length);
  }
  assert.ok(NYUJOTT_ELES_LESSON.sources.every(source=>source.url.startsWith('https://')));
});

test('a tempó változtatása nem módosíthatja a nyolcadhelyeken történő hangindításokat',()=>{
  for(const bpm of [50,60,90,120]){
    for(const id of ['nyujtott','eles'] as const){
      const pattern=rhythmFigurePattern(id,bpm);
      assert.equal(pattern.totalSeconds,2*60/bpm);
      assert.equal(pattern.beats.length,2);
      assert.equal(pattern.events.length,2);
      const playedEnd=pattern.events[1].startBeats+pattern.events[1].durationBeats;
      assert.equal(playedEnd,2);
    }
  }
});

test('hibás időértékű vagy pontozású kotta nem készülhet',()=>{
  assert.throws(()=>rhythmScoreMusicXml([{pitch:'G4',duration:480,type:'quarter'}]));
  assert.throws(()=>rhythmScoreMusicXml([
    {pitch:'G4',duration:720,type:'quarter'},
    {pitch:'G4',duration:240,type:'eighth'}
  ]));
});
