import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { RHYTHM_MUSICXML_SOURCES } from '../src/data/rhythmMusicXmlSources';

test('Authoritative MuseScore rhythm examples preserve beats, hidden staff and beams', () => {
  assert.equal(RHYTHM_MUSICXML_SOURCES.length, 5);
  for (const source of RHYTHM_MUSICXML_SOURCES) {
    const file = resolve('public', source.url.slice(1));
    const xml = readFileSync(file, 'utf8');
    assert.match(xml, /<score-partwise\s+version="4.0">/);
    assert.match(xml, /<software>MuseScore Studio 4\.7\.7<\/software>/);
    assert.match(xml, /<beats>4<\/beats>\s*<beat-type>4<\/beat-type>/);
    assert.match(xml, /<clef>\s*<sign>G<\/sign>\s*<line>2<\/line>\s*<\/clef>/);
    const hiddenStaff = [...xml.matchAll(/<line-detail\s+line="([1-5])"\s+print-object="no"\s*\/>/g)]
      .map(match=>Number(match[1]));
    assert.deepEqual(hiddenStaff,[1,2,3,4,5], source.title + ': hidden staff changed');
    const div = Number(xml.match(/<divisions>(\d+)<\/divisions>/)?.[1]);
    assert.ok(Number.isInteger(div) && div > 0);
    const notes=[...xml.matchAll(/<note\b[^>]*>([\s\S]*?)<\/note>/g)]
      .map(match=>match[1]);
    assert.equal(notes.length,source.noteCount, source.title + ': note count');
    const total = notes.reduce((beats, note)=>{
      assert.match(note, /<pitch>\s*<step>G<\/step>\s*<octave>4<\/octave>\s*<\/pitch>/);
      const type = note.match(/<type>([^<]+)<\/type>/)?.[1];
      assert.equal(type,source.musicXmlType,source.title + ': note type');
      const units = Number(note.match(/<duration>(\d+)<\/duration>/)?.[1]);
      return beats + units / div;
    },0);
    assert.equal(total,4,source.title + ': 4/4 bar does not balance');
    assert.equal(total/source.noteCount,source.quarterBeatDuration);
    const groups:number[][]=[];
    let current:number[]=[];
    for (const [index,note] of notes.entries()) {
      const beam = note.match(/<beam\s+number="1">([^<]+)<\/beam>/)?.[1];
      if (beam === 'begin') current=[index+1];
      else if (beam === 'continue') {
        assert.ok(current.length>0,source.title + ': beam continues without start');
        current.push(index+1);
      } else if (beam === 'end') {
        assert.ok(current.length>0,source.title + ': beam ends without start');
        current.push(index+1);groups.push(current);current=[];
      }
      if (source.musicXmlType === '16th' && beam) {
        assert.match(note, /<beam\s+number="2">(?:begin|continue|end)<\/beam>/);
      }
    }
    assert.equal(current.length,0,source.title + ': unterminated beam');
    assert.deepEqual(groups,source.beamGroups,source.title + ': MuseScore beaming changed');
  }
});
