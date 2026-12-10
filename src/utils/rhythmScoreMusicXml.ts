/** Egyetlen MusicXML-adatforrás a ritmusleckék kottáihoz és lejátszásához. */
export type RhythmScoreNote = {
  pitch: string;
  duration: number; // MusicXML divisions=480 per quarter
  type: 'eighth' | 'quarter';
  dotted?: boolean;
};

const ESCAPE_RE = /^([A-G])([#b]?)([0-8])$/;

/** Kétnegyedes, hangmagasságokat is hordozó, valódi MusicXML kotta. */
export function rhythmScoreMusicXml(notes: readonly RhythmScoreNote[]): string {
  if (!notes.length || notes.reduce((sum,n) => sum + n.duration, 0) !== 960)
    throw new Error('A ritmusképlet nem tesz ki pontosan két negyedet.');
  const simpleEighths = notes.length === 4 && notes.every(n => n.duration === 240 && n.type === 'eighth');
  const rendered = notes.map((note,index) => {
    const pitch = ESCAPE_RE.exec(note.pitch);
    if (!pitch) throw new Error('Ismeretlen hangmagasság: ' + note.pitch);
    if (note.duration !== (note.dotted ? (note.type === 'quarter' ? 720 : 360) : (note.type === 'quarter' ? 480 : 240)))
      throw new Error('A kotta időértéke és a pontozás nem egyezik.');
    const accidental = pitch[2] ? '<alter>' + (pitch[2] === '#' ? '1' : '-1') + '</alter>' : '';
    const beam = simpleEighths
      ? '<beam number="1">' + (index % 2 === 0 ? 'begin' : 'end') + '</beam>'
      : '';
    return '<note><pitch><step>' + pitch[1] + '</step>' + accidental + '<octave>' + pitch[3] + '</octave></pitch>'
      + '<duration>' + note.duration + '</duration><type>' + note.type + '</type>'
      + (note.dotted ? '<dot/>' : '') + '<stem>up</stem>' + beam + '</note>';
  }).join('');
  return '<?xml version="1.0" encoding="utf-8"?>'
    + '<score-partwise version="4.0"><work><work-title>Ritmusképlet</work-title></work>'
    + '<movement-title>Ritmusképlet</movement-title>'
    + '<part-list><score-part id="P1"><part-name>Ritmus</part-name></score-part></part-list>'
    + '<part id="P1"><measure number="1">'
    + '<attributes><divisions>480</divisions><key><fifths>0</fifths></key>'
    + '<time><beats>2</beats><beat-type>4</beat-type></time>'
    + '<clef><sign>G</sign><line>2</line></clef></attributes>'
    + rendered + '</measure></part></score-partwise>';
}
