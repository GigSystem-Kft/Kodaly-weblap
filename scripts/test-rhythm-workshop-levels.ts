import test from 'node:test';
import assert from 'node:assert/strict';
import { rhythmScoreMusicXml } from '../src/utils/rhythmScoreMusicXml';
import {
  RHYTHM_LEVELS,RHYTHM_EXERCISES,buildRhythmDraft,appendRhythmTile,
  nextLevelDictation,checkLevelDictation
} from '../src/utils/rhythmWorkshop';

test('a három nehézségi szint pontosan 1, 2 és 4 darab 2/4-es ütemet jelent',()=>{
  assert.deepEqual(Object.values(RHYTHM_LEVELS).map(level=>level.bars),[1,2,4]);
  assert.ok(!RHYTHM_LEVELS.alap.tiles.includes('quarter-rest' as 'quarter'));
  assert.ok(!RHYTHM_LEVELS.kozep.tiles.includes('triplet' as 'quarter'));
  assert.ok(RHYTHM_LEVELS.halado.tiles.includes('triplet'));
  assert.ok(RHYTHM_LEVELS.kozep.tiles.includes('eighth-rest'));
});

test('minden szint minden diktálása többütemesen is érvényes és visszaellenőrizhető',()=>{
  const sizes={alap:1,kozep:2,halado:4} as const;
  const ids=new Set<string>();
  for(const key of ['alap','kozep','halado'] as const){
    const pool=RHYTHM_EXERCISES[key];
    assert.ok(pool.length>=4);
    for(const entry of pool){
      assert.ok(!ids.has(entry.id));
      ids.add(entry.id);
      assert.equal(entry.bars,sizes[key]);
      const draft=buildRhythmDraft(entry.tiles,entry.bars);
      assert.ok(draft.complete,entry.id);
      assert.equal(draft.duration,960*entry.bars);
      assert.equal(draft.completedBars,entry.bars);
      assert.ok(checkLevelDictation(entry.tiles,entry));
      assert.ok(!checkLevelDictation(entry.tiles.slice(0,-1),entry));
      assert.ok(entry.tiles.every(t=>RHYTHM_LEVELS[key].tiles.some(id=>id===t)));
      const xml=rhythmScoreMusicXml(draft.notes,entry.bars);
      assert.equal((xml.match(/<measure number="\d+">/g)||[]).length,entry.bars);
      assert.equal((xml.match(/<beats>2<\/beats><beat-type>4<\/beat-type>/g)||[]).length,1);
      const noteDurations=Array.from(xml.matchAll(/<duration>(\d+)<\/duration>/g),m=>Number(m[1]));
      assert.deepEqual(noteDurations,draft.notes.map(n=>n.duration));
      assert.equal((xml.match(/<rest\/>/g)||[]).length,draft.notes.filter(n=>n.rest).length);
      assert.equal((xml.match(/<time-modification>/g)||[]).length,draft.notes.filter(n=>n.triplet).length);
    }
  }
});

test('a negyed és nyolcadszünet valódi MusicXML rest, nem hamis G-hang',()=>{
  const draft=buildRhythmDraft(['quarter','quarter','eighth-rest','eighth','quarter-rest'],2);
  assert.ok(draft.complete);
  assert.deepEqual(draft.notes.map(n=>n.duration),[480,480,240,240,480]);
  const xml=rhythmScoreMusicXml(draft.notes,2);
  assert.equal((xml.match(/<rest\/>/g)||[]).length,2);
  assert.equal((xml.match(/<pitch>/g)||[]).length,3);
  assert.match(xml,/<note><rest\/><duration>240<\/duration><type>eighth<\/type><\/note>/);
  assert.match(xml,/<note><rest\/><duration>480<\/duration><type>quarter<\/type><\/note>/);
});

test('az ütemhatáron átnyúló hang és szünet már a szerkesztésnél tiltott',()=>{
  assert.throws(()=>appendRhythmTile(['eighth','eighth','eighth'],'quarter',2),/nem nyúlhat át/);
  assert.throws(()=>appendRhythmTile(['eighth','eighth','eighth'],'quarter-rest',2),/nem nyúlhat át/);
  assert.throws(()=>appendRhythmTile(['eighth'],'triplet',4),/negyed mérőütés elején/);
  assert.throws(()=>buildRhythmDraft(['quarter','quarter','quarter','quarter','quarter'],2),/hosszabb/);
  assert.throws(()=>buildRhythmDraft([],3 as 2),/Csak 1, 2 vagy 4/);
  const two=buildRhythmDraft(['quarter','quarter'],4);
  assert.equal(two.completedBars,1);
  assert.equal(two.complete,false);
  assert.equal(two.inCurrentBar,0);
});

test('nem jöhet létre érvénytelen többütemes MusicXML',()=>{
  const notes=buildRhythmDraft(['quarter','quarter'],1).notes;
  assert.throws(()=>rhythmScoreMusicXml(notes,2),/nem teszi ki/);
  assert.throws(()=>rhythmScoreMusicXml(notes,3 as 2),/Csak 1, 2 vagy 4/);
  const crossed=[
    {pitch:'G4',duration:720,type:'quarter' as const,dotted:true},
    {pitch:'G4',duration:480,type:'quarter' as const},
    {pitch:'G4',duration:720,type:'quarter' as const,dotted:true}
  ];
  assert.throws(()=>rhythmScoreMusicXml(crossed,2),/nem nyúlhat át/);
});

test('új feladat választásánál az előző nem ismétlődhet',()=>{
  for(const level of ['alap','kozep','halado'] as const){
    const first=nextLevelDictation(level,null,0);
    for(const random of [0,0.2,0.6,0.99]){
      const chosen=nextLevelDictation(level,first.id,random);
      assert.notEqual(chosen.id,first.id);
      assert.equal(chosen.level,level);
    }
    assert.throws(()=>nextLevelDictation(level,null,1),/véletlen/);
  }
});
