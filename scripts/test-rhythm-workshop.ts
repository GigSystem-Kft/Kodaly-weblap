import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSIC_CHAPTERS } from '../src/data/musicData';
import { rhythmScoreMusicXml } from '../src/utils/rhythmScoreMusicXml';
import {
  RHYTHM_TILES, RHYTHM_DICTATIONS,
  buildRhythmDraft, appendRhythmTile,
  nextRhythmDictation, checkRhythmDictation
} from '../src/utils/rhythmWorkshop';

test('minden diktálási feladat pontosan egy 2/4-es, azonos hangmagasságú MusicXML ütem',()=>{
  assert.equal(RHYTHM_DICTATIONS.length,12);
  const ids=new Set<string>();
  const signatures=new Set<string>();
  for(const sample of RHYTHM_DICTATIONS){
    assert.ok(!ids.has(sample.id));
    ids.add(sample.id);
    const draft=buildRhythmDraft(sample.tiles);
    assert.ok(draft.complete,sample.id);
    assert.equal(draft.duration,960,sample.id);
    assert.ok(draft.notes.every(n=>n.pitch==='G4'),sample.id);
    const signature=draft.notes.map(n=>n.duration).join(',');
    assert.ok(!signatures.has(signature),'Két feladat azonosan szól: '+sample.id);
    signatures.add(signature);
    const xml=rhythmScoreMusicXml(draft.notes);
    assert.match(xml,/<beats>2<\/beats><beat-type>4<\/beat-type>/);
    assert.deepEqual(Array.from(xml.matchAll(/<duration>(\d+)<\/duration>/g),m=>Number(m[1])),
      draft.notes.map(n=>n.duration));
    const groups=sample.tiles.filter(t=>t==='triplet').length;
    assert.equal((xml.match(/<time-modification>/g)||[]).length,3*groups);
    assert.equal((xml.match(/<tuplet number="1" bracket="no" placement="above" type="start"\/>/g)||[]).length,groups);
    assert.equal((xml.match(/<tuplet number="1" type="stop"\/>/g)||[]).length,groups);
    assert.ok(checkRhythmDictation(sample.tiles,sample));
  }
});

test('az ütemépítő csak a 960 időegységű ütemet fogadja el késznek',()=>{
  assert.deepEqual(RHYTHM_TILES.map(t=>t.duration),[480,240,720,480,480,240]);
  const zero=buildRhythmDraft([]);
  assert.equal(zero.duration,0);
  assert.equal(zero.complete,false);
  const one=buildRhythmDraft(['eighth']);
  assert.equal(one.duration,240);
  assert.equal(one.complete,false);
  assert.deepEqual(appendRhythmTile(['eighth'],'quarter'),['eighth','quarter']);
  assert.deepEqual(appendRhythmTile(['eighth','quarter'],'eighth'),['eighth','quarter','eighth']);
  assert.equal(buildRhythmDraft(['eighth','quarter','eighth']).complete,true);
  assert.throws(()=>buildRhythmDraft(['quarter','quarter','eighth']),/hosszabb/);
  assert.throws(()=>appendRhythmTile(['quarter','quarter'],'quarter'),/hosszabb/);
});

test('a triola csak a negyed határán és három valódi triolanyolcaddal indul',()=>{
  assert.throws(()=>appendRhythmTile(['eighth'],'triplet'),/negyed mérőütés elején/);
  const sample=buildRhythmDraft(['triplet','quarter']);
  assert.deepEqual(sample.notes.map(n=>n.duration),[160,160,160,480]);
  assert.ok(sample.notes.slice(0,3).every(n=>n.triplet));
  const other=buildRhythmDraft(['quarter','triplet']);
  assert.deepEqual(other.notes.map(n=>n.duration),[480,160,160,160]);
  assert.equal(other.complete,true);
});

test('a diktálás helyes hangértéksort értékel, és a hiányos vagy eltérő válasz nem jó',()=>{
  for(const target of RHYTHM_DICTATIONS){
    assert.ok(checkRhythmDictation(target.tiles,target));
    assert.equal(checkRhythmDictation(target.tiles.slice(0,-1),target),false);
  }
  const sync=RHYTHM_DICTATIONS.find(d=>d.id==='szinkopa');
  assert.ok(sync);
  assert.equal(checkRhythmDictation(['eighth','eighth','quarter'],sync),false);
  assert.equal(checkRhythmDictation(['quarter','quarter'],sync),false);
});

test('vegyes ritmusban a szomszédos nyolcadok gerendázása azonos negyeden belül marad',()=>{
  const mixed=rhythmScoreMusicXml(buildRhythmDraft(['eighth','eighth','triplet']).notes);
  assert.equal((mixed.match(/<beam number="1">begin<\/beam>/g)||[]).length,2);
  assert.equal((mixed.match(/<beam number="1">continue<\/beam>/g)||[]).length,1);
  assert.equal((mixed.match(/<beam number="1">end<\/beam>/g)||[]).length,2);
  const two=rhythmScoreMusicXml(buildRhythmDraft(['quarter','eighth','eighth']).notes);
  assert.equal((two.match(/<beam number="1">begin<\/beam>/g)||[]).length,1);
  assert.equal((two.match(/<beam number="1">end<\/beam>/g)||[]).length,1);
  const sync=rhythmScoreMusicXml(buildRhythmDraft(['eighth','quarter','eighth']).notes);
  assert.equal((sync.match(/<beam number="1">/g)||[]).length,0);
});

test('új feladat választható közvetlen ismétlés nélkül',()=>{
  const first=nextRhythmDictation(null,0);
  assert.equal(first.id,RHYTHM_DICTATIONS[0].id);
  for(const random of [0,0.2,0.5,0.99]){
    const next=nextRhythmDictation(first.id,random);
    assert.notEqual(next.id,first.id);
    assert.ok(RHYTHM_DICTATIONS.includes(next));
  }
  assert.throws(()=>nextRhythmDictation(null,1));
  assert.throws(()=>nextRhythmDictation(null,-0.1));
});

test('az 1.2d önálló fejezetként követi a már elfogadott három tananyagot',()=>{
  const rhythm=MUSIC_CHAPTERS.find(c=>c.id==='ritmus');
  assert.ok(rhythm);
  assert.deepEqual(rhythm.subchapters.map(sub=>sub.id),
    ['ritmus-alapok','ritmuskepsz','ritmus-szinkopa','ritmus-nyujtott-eles',
      'ritmus-triola','ritmus-muhely','tempo-utem']);
});
