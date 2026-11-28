import React from 'react';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { UnifiedScore } from '../src/components/UnifiedScore';
import {
  parseSourcePitch,notesForScore,scoreStaffY,scoreAccidental,scoreAccidentals,scoreMusicXml,
  transposedKeyFifths,transposePitch
} from '../src/utils/unifiedScore';

test('Hungarian H and B are distinct; original enharmonic spelling remains correct',()=>{
  assert.equal(parseSourcePitch('H4'),71);
  assert.equal(parseSourcePitch('A#4'),70);
  assert.equal(parseSourcePitch('Bb4'),70);
  assert.equal(transposePitch('H4').label,'H′');
  assert.equal(transposePitch('Bb4').label,'B′');
  assert.equal(notesForScore(['A#4','D#4'],0,-2).notes[0].label,'B′');
  assert.equal(notesForScore(['A#4','D#4'],0,-2).notes[1].label,'Esz′');
});

test('Pitch rows and ledger lines use the correct treble staff positions',()=>{
  assert.equal(scoreStaffY({step:'E',octave:4}),99);
  assert.equal(scoreStaffY({step:'C',octave:4}),115);
  assert.equal(scoreStaffY({step:'C',octave:5}),59);
  assert.equal(scoreStaffY({step:'A',octave:3}),131);
});

test('Key signature transposes by pitch class with both sharp and flat spellings',()=>{
  assert.equal(transposedKeyFifths(0,0),0);
  assert.equal(transposedKeyFifths(0,7),1);
  assert.equal(transposedKeyFifths(0,1),-5);
  assert.equal(transposedKeyFifths(0,1,'sharp'),7);
  assert.equal(transposedKeyFifths(-2,2),0);
  const g=notesForScore(['F#5','C5'],0,1);
  assert.equal(scoreAccidental(g.notes[0],g.fifths),'');
  assert.equal(scoreAccidental(g.notes[1],g.fifths),'');
  const natural=notesForScore(['F5'],0,1);
  assert.equal(scoreAccidental(natural.notes[0],1),'♮');
});

test('Enharmonic spelling follows the transposed key signature',()=>{
  const sharp=notesForScore(['C4','D4','E4','F4','G4','A4','H4'],1,0,'sharp');
  assert.equal(sharp.fifths,7);
  assert.deepEqual(sharp.notes.map(n=>n.label),[
    'Cisz′','Disz′','Eisz′','Fisz′','Gisz′','Aisz′','Hisz′'
  ]);
  assert.equal(sharp.notes[2].step,'E');
  assert.equal(sharp.notes[6].octave,4);
  const flat=notesForScore(['C4','D4','E4','F4','G4','A4','H4'],-6,0,'flat');
  assert.equal(flat.fifths,6*-1);
  assert.ok(flat.notes.every(p=>Number.isInteger(p.octave)));
});

test('Measure-scoped accidentals show sharps, naturals, and bar reset correctly',()=>{
  const example=notesForScore([
    {pitch:'F#4',value:'quarter'},{pitch:'F#4',value:'quarter'},
    {pitch:'F4',value:'quarter'},{pitch:'F4',value:'quarter'},
    {pitch:'F#4',value:'quarter'},{pitch:'F4',value:'quarter'}
  ]);
  assert.deepEqual(scoreAccidentals(example.notes,0,'4/4'),
    ['♯','','♮','','♯','♮']);
  const inG=notesForScore(['F#4','F4','F#4'],0,1);
  assert.deepEqual(scoreAccidentals(inG.notes,1,'4/4'),['','♮','♯']);
});

test('MusicXML preserves key signatures, staff, chords, dotted notes and triplets',()=>{
  const xml=scoreMusicXml(['C4','E4','G4'],0,0,'auto','4/4','C-dúr');
  assert.match(xml,/<fifths>0<\/fifths>/);
  assert.match(xml,/<line>2<\/line>/);
  assert.match(xml,/<duration>48<\/duration>/);
  const chord=scoreMusicXml(['C4','E4','G4'],0,0,'auto','4/4','C-dúr',true);
  assert.equal((chord.match(/<chord\/>/g)||[]).length,2);
  const figures=scoreMusicXml([
    {pitch:'C4',value:'dottedQuarter'},
    {pitch:'C4',value:'eighth'}
  ],0,0,'auto','2/4');
  assert.match(figures,/<duration>72<\/duration><type>quarter<\/type><dot\/>/);
  const triplet=scoreMusicXml([
    {pitch:'C4',value:'tripletEighth'},
    {pitch:'C4',value:'tripletEighth'},
    {pitch:'C4',value:'tripletEighth'}
  ],0,0,'auto','1/4');
  assert.equal((triplet.match(/<duration>16<\/duration>/g)||[]).length,3);
  assert.match(triplet,/<actual-notes>3<\/actual-notes>/);
});

test('Unified SVG renders independently of any MuseScore hardcoded original paths',()=>{
  const html=renderToStaticMarkup(<UnifiedScore
    notes={['C4','E4','G4']} title={'C-dúr hármashangzat'} asChord />);
  assert.match(html,/<svg/);
  assert.match(html,/MusicXML mentése/);
  assert.match(html,/Transzpozíció:/);
  assert.match(html,/C′/);
  assert.match(html,/C-dúr hármashangzat/);
  assert.ok(html.includes('Zeneelméleti Műhely')===false);
});
