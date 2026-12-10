import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSIC_CHAPTERS } from '../src/data/musicData';
import { rhythmFigurePattern, RHYTHM_FIGURES } from '../src/utils/rhythmFigures';
import { rhythmScoreMusicXml } from '../src/utils/rhythmScoreMusicXml';
import { TRIOLA_LESSON, TRIOLA_MUSIC_EXAMPLES } from '../src/data/triolaLesson';

test('a régi, egynegyedes triola sértetlen; az új összehasonlítás kétnegyedes',()=>{
  const existing=rhythmFigurePattern('triola',60);
  assert.equal(existing.totalSeconds,1);
  assert.equal(existing.events.length,3);
  assert.deepEqual(RHYTHM_FIGURES.map(f=>f.id),['nyujtott','eles','szinkopa','triola']);
  const triplets=rhythmFigurePattern('triola-ket-negyed',60);
  assert.equal(triplets.totalSeconds,2);
  assert.equal(triplets.events.length,6);
  assert.equal(triplets.beats.length,2);
  for(let i=0;i<6;i++){
    assert.ok(Math.abs(triplets.events[i].startBeats-i/3)<1e-10);
    assert.ok(Math.abs(triplets.events[i].durationBeats-1/3)<1e-10);
  }
  assert.ok(Math.abs(triplets.events[5].startBeats+triplets.events[5].durationBeats-2)<1e-10);
});

test('két szabályos 3:2 MusicXML nyolcadtriola teljesen kitölt egy 2/4-es ütemet',()=>{
  const notes=TRIOLA_MUSIC_EXAMPLES['triola-ket-negyed'];
  assert.equal(notes.reduce((sum,n)=>sum+n.duration,0),960);
  assert.equal(notes.length,6);
  assert.ok(notes.every(n=>n.pitch==='G4' && n.duration===160 && n.type==='eighth' && n.triplet));
  const xml=rhythmScoreMusicXml(notes);
  assert.match(xml,/<beats>2<\/beats><beat-type>4<\/beat-type>/);
  assert.equal((xml.match(/<time-modification><actual-notes>3<\/actual-notes><normal-notes>2<\/normal-notes><normal-type>eighth<\/normal-type><\/time-modification>/g)||[]).length,6);
  assert.equal((xml.match(/<tuplet number="1" bracket="no" placement="above" type="start"\/>/g)||[]).length,2);
  assert.equal((xml.match(/<tuplet number="1" type="stop"\/>/g)||[]).length,2);
  assert.equal((xml.match(/<beam number="1">begin<\/beam>/g)||[]).length,2);
  assert.equal((xml.match(/<beam number="1">continue<\/beam>/g)||[]).length,2);
  assert.equal((xml.match(/<beam number="1">end<\/beam>/g)||[]).length,2);
  assert.deepEqual(Array.from(xml.matchAll(/<duration>(\d+)<\/duration>/g),m=>Number(m[1])),[160,160,160,160,160,160]);
});

test('kettős és hármas osztás azonos hosszú, azonos hangmagasságú kétnegyedes példa',()=>{
  const duple=TRIOLA_MUSIC_EXAMPLES['egyenletes-nyolcadok'];
  const triple=TRIOLA_MUSIC_EXAMPLES['triola-ket-negyed'];
  assert.equal(duple.reduce((sum,n)=>sum+n.duration,0),960);
  assert.equal(triple.reduce((sum,n)=>sum+n.duration,0),960);
  assert.ok([...duple,...triple].every(n=>n.pitch==='G4'));
  const two=rhythmFigurePattern('egyenletes-nyolcadok',60);
  const three=rhythmFigurePattern('triola-ket-negyed',60);
  assert.equal(two.totalSeconds,three.totalSeconds);
  assert.deepEqual(two.events.map(x=>x.startBeats),[0,0.5,1,1.5]);
  assert.equal(three.events.length,6);
  for(const bpm of [50,60,90,120]){
    assert.equal(rhythmFigurePattern('triola-ket-negyed',bpm).totalSeconds,2*60/bpm);
  }
});

test('hibás triolacsoportok nem kerülhetnek kottaképre',()=>{
  const normal=TRIOLA_MUSIC_EXAMPLES['egyenletes-nyolcadok'];
  assert.throws(()=>rhythmScoreMusicXml([
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:640,type:'quarter'}
  ]));
  assert.throws(()=>rhythmScoreMusicXml([
    normal[0],
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    normal[1]
  ])); // a csoportnak a negyed elején kell indulnia
});

test('a harmadik interaktív fejezet a meglévő tananyag után szerepel és saját tesztbankja van',()=>{
  const rhythm=MUSIC_CHAPTERS.find(c=>c.id==='ritmus');
  assert.ok(rhythm);
  assert.deepEqual(rhythm.subchapters.map(sub=>sub.id),
    ['ritmus-alapok','ritmuskepsz','ritmus-szinkopa','ritmus-nyujtott-eles','ritmus-triola','ritmus-muhely','tempo-utem']);
  assert.equal(TRIOLA_LESSON.id,'ritmus-triola');
  assert.deepEqual(TRIOLA_LESSON.patterns.map(p=>p.id),['egyenletes-nyolcadok','triola-ket-negyed']);
  assert.equal(TRIOLA_LESSON.goals.length,3);
  assert.equal(TRIOLA_LESSON.formulas.length,2);
  assert.equal(TRIOLA_LESSON.formulas[1].cells.length,6);
  assert.equal(TRIOLA_LESSON.cards.length,5);
  assert.equal(TRIOLA_LESSON.matches.length,3);
  assert.equal(TRIOLA_LESSON.questions.length,4);
  assert.equal(TRIOLA_LESSON.pedagogy.length,6);
  for(const q of TRIOLA_LESSON.questions){
    assert.equal(q.options.length,3);
    assert.ok(q.correctIndex>=0 && q.correctIndex<q.options.length);
  }
  assert.ok(TRIOLA_LESSON.sources.every(src=>src.url.startsWith('https://')));
});
