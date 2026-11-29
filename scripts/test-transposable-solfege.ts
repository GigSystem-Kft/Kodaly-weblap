import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {keyForTransposition,transposeSolfegeNotes,xmlPitchToMidi} from '../src/components/SolfegeScaleVisual';

const sourceSteps=['C','D','E','F','G','A','B','C'];
const sourceOctaves=[4,4,4,4,4,4,4,5];
const source=sourceSteps.map((step,i)=>({step,alter:0,octave:sourceOctaves[i],duration:1,lyric:['dó','ré','mi','fá','szó','lá','ti','dó'][i]}));
const expectedIntervals=[0,2,4,5,7,9,11,12];

test('the checked-in MusicXML retains the eight source notes, rhythm values and syllables',()=>{
 const xml=readFileSync('public/notation/szolm_hangsor.xml','utf8');
 assert.match(xml,/<score-partwise version="4.0">/);
 assert.equal((xml.match(/<note>/g)||[]).length,8);
 assert.deepEqual([...xml.matchAll(/<step>([A-G])<\/step>/g)].map(m=>m[1]),sourceSteps);
 assert.deepEqual([...xml.matchAll(/<octave>([0-9])<\/octave>/g)].map(m=>Number(m[1])),sourceOctaves);
 assert.equal((xml.match(/<duration>1<\/duration>/g)||[]).length,8);
 assert.deepEqual([...xml.matchAll(/<lyric[^>]*>[\s\S]*?<text>([^<]+)<\/text>/g)].map(m=>m[1]),source.map(n=>n.lyric));
});

test('all circle-of-fifths spellings preserve the major-scale pitch intervals',()=>{
 for(let fifths=-7;fifths<=7;fifths++){
  const key=keyForTransposition('circle',fifths);
  assert.equal(key.fifths,fifths);
  const notes=transposeSolfegeNotes(source,'circle',fifths);
  assert.equal(notes.length,8);
  assert.deepEqual(notes.map(n=>n.midi-notes[0].midi),expectedIntervals);
  assert.ok(notes.every(n=>n.lyric===source[notes.indexOf(n)].lyric));
  assert.equal(notes[7].label.split(/[′″]/)[0],notes[0].label.split(/[′″]/)[0]);
  for(const n of notes)assert.equal(xmlPitchToMidi({step:n.writtenStep,alter:n.writtenAlter,octave:n.writtenOctave}),n.midi);
 }
});

test('chromatic transposition changes concert pitch by exactly the selected semitones',()=>{
 for(let semitones=-12;semitones<=12;semitones++){
  const notes=transposeSolfegeNotes(source,'chromatic',semitones);
  assert.equal(notes[0].midi,60+semitones);
  assert.deepEqual(notes.map(n=>n.midi-notes[0].midi),expectedIntervals);
  for(const n of notes)assert.equal(xmlPitchToMidi({step:n.writtenStep,alter:n.writtenAlter,octave:n.writtenOctave}),n.midi);
 }
});

test('enharmonic keys remain distinct on the circle',()=>{
 assert.equal(transposeSolfegeNotes(source,'circle',7)[0].label,'Cisz′');
 assert.equal(transposeSolfegeNotes(source,'circle',-5)[0].label,'Desz′');
 assert.equal(transposeSolfegeNotes(source,'circle',-7)[0].label,'Cesz′');
 assert.equal(transposeSolfegeNotes(source,'circle',5)[0].label,'H');
 assert.equal(transposeSolfegeNotes(source,'circle',7)[6].label,'Hisz′');
 assert.equal(transposeSolfegeNotes(source,'circle',0)[0].label,'C′');
 assert.equal(transposeSolfegeNotes(source,'chromatic',-1)[0].label,'H');
 assert.equal(transposeSolfegeNotes(source,'chromatic',1)[0].label,'Cisz′');
});

test('MusicXML is included in PWA offline cache; no export/printing UI was added',()=>{
 const pwa=readFileSync('scripts/build-pwa.mjs','utf8');
 assert.ok(pwa.includes("'/notation/szolm_hangsor.xml'"));
 const ui=readFileSync('src/components/SolfegeScaleVisual.tsx','utf8');
 assert.match(ui,/fetch\('\/notation\/szolm_hangsor\.xml'\)/);
 assert.ok(!ui.includes('SVG mentése'));
 assert.ok(!ui.includes('MusicXML mentése'));
 assert.ok(!ui.includes('Nyomtatás'));
});


test('MusicXML score uses MuseScore engraving outlines and pitch-aligned accidentals',()=>{
 const ui=readFileSync('src/components/SolfegeScaleVisual.tsx','utf8');
 assert.match(ui,/MUSESCORE_TREBLE_CLEF_PATH/);
 assert.match(ui,/MUSESCORE_FLAT_PATH/);
 assert.match(ui,/TREBLE_FLAT_ANCHORS=\[106,88,112,94,118,100,124\]/);
 assert.match(ui,/TREBLE_SHARP_ANCHORS=\[82,100,76,94,112,88,106\]/);
 assert.match(ui,/translate\(30 118\) scale\(0\.116\)/);
 assert.match(ui,/scale\(0\.145\)/);
 assert.doesNotMatch(ui,/fontSize="(?:62|83)"/);
 assert.match(ui,/const x=205\+i\*68,y=pitchY/);
});
