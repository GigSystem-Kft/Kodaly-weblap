import test from 'node:test';
import assert from 'node:assert/strict';
import { rhythmFigurePattern } from '../src/utils/rhythmFigures';
import { MUSIC_CHAPTERS } from '../src/data/musicData';
import { SZINKOPA_LESSON, SZINKOPA_MUSIC_EXAMPLES, szinkopaScoreMusicXml } from '../src/data/szinkopaLesson';

test('a szinkópa és az egyenletes nyolcadok ugyanazt a kétnegyedes mérőt töltik ki', () => {
  const steady = rhythmFigurePattern('egyenletes-nyolcadok', 60);
  const sync = rhythmFigurePattern('szinkopa', 60);
  assert.deepEqual(steady.events.map(e => e.startBeats), [0, 0.5, 1, 1.5]);
  assert.deepEqual(steady.events.map(e => e.durationBeats), [0.5, 0.5, 0.5, 0.5]);
  assert.deepEqual(sync.events.map(e => e.startBeats), [0, 0.5, 1.5]);
  assert.deepEqual(sync.events.map(e => e.durationBeats), [0.5, 1, 0.5]);
  assert.equal(steady.totalSeconds, 2);
  assert.equal(sync.totalSeconds, 2);
  assert.deepEqual(sync.beats.map(b => b.startSeconds), [0, 1]);
  assert.equal(sync.events[1].startBeats + sync.events[1].durationBeats, 1.5);
});

test('tempóváltoztatáskor ugyanazok a metrikai helyek maradnak', () => {
  const fast = rhythmFigurePattern('szinkopa', 120);
  assert.equal(fast.totalSeconds, 1);
  assert.equal(fast.beatSeconds, 0.5);
  assert.equal(fast.events[1].startBeats, 0.5);
  assert.throws(() => rhythmFigurePattern('szinkopa', 0));
});

test('mindkét MusicXML kotta érvényes kétnegyedes időértékű példát tartalmaz', () => {
  for (const [id, count, durations] of [
    ['egyenletes-nyolcadok', 4, [240,240,240,240]],
    ['szinkopa', 3, [240,480,240]]
  ] as const) {
    const xml = szinkopaScoreMusicXml(id);
    assert.match(xml, /<score-partwise version="4.0">/);
    assert.match(xml, /<beats>2<\/beats><beat-type>4<\/beat-type>/);
    assert.match(xml, /<sign>G<\/sign><line>2<\/line>/);
    const values = Array.from(xml.matchAll(/<duration>(\d+)<\/duration>/g), m => Number(m[1]));
    assert.equal(values.length, count);
    assert.deepEqual(values, durations);
    assert.deepEqual(values, SZINKOPA_MUSIC_EXAMPLES[id].map(note => note.duration));
    const renderedPitches = Array.from(
      xml.matchAll(/<pitch><step>([A-G])<\/step><octave>([0-9])<\/octave><\/pitch>/g),
      match => match[1] + match[2]
    );
    assert.deepEqual(renderedPitches, SZINKOPA_MUSIC_EXAMPLES[id].map(note => note.pitch));
    // The ear test must distinguish durations and attacks, not a recognisable melody.
    assert.ok(renderedPitches.every(pitch => pitch === 'G4'), 'Hallásfeladat: azonos hangmagasság szükséges');
    assert.equal(values.reduce((a,b) => a+b, 0), 960);
  }
});

test('a mintafejezet stabil alfejezetazonosítóval érhető el', () => {
  const rhythm = MUSIC_CHAPTERS.find(ch => ch.id === 'ritmus');
  assert.ok(rhythm);
  assert.equal(rhythm.subchapters.filter(sub => sub.id === SZINKOPA_LESSON.id).length, 1);
  assert.equal(SZINKOPA_LESSON.cards.length, 4);
  assert.equal(SZINKOPA_LESSON.matches.length, 3);
  assert.equal(SZINKOPA_LESSON.questions.length, 4);
  assert.equal(SZINKOPA_LESSON.pedagogy.length, 6);
  for (const item of SZINKOPA_LESSON.questions) {
    assert.ok(item.correctIndex >= 0 && item.correctIndex < item.options.length);
  }
  assert.ok(SZINKOPA_LESSON.sources.every(source => source.url.startsWith('https://')));
});
