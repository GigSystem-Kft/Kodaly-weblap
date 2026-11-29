/**
 * Source-authoritative rhythm notation supplied as MuseScore 4.7.7 MusicXML.
 * These are one-measure examples of NOTE values, not the related rests.
 *
 * The author deliberately hid all five staff lines via MusicXML
 * <line-detail print-object="no"/> while keeping a treble clef and G4 pitch.
 * A new engraving engine MUST preserve that visual teaching choice and the
 * explicit beam breaks; do not generate even groups from note count.
 *
 * Student-facing legacy PNG remains in place until the SVG engraving has been
 * compared with the MuseScore source and accepted by a music specialist.
 */
export interface RhythmMusicXmlSource {
  id: 'egesz' | 'fel' | 'negyed' | 'nyolcad' | 'tizenhatod';
  title: string;
  url: string;
  noteCount: number;
  quarterBeatDuration: number;
  musicXmlType: 'whole' | 'half' | 'quarter' | 'eighth' | '16th';
  pitch: 'G4';
  meter: '4/4';
  noStaffLines: true;
  /** 1-based indices in original MuseScore beam groupings. */
  beamGroups: readonly (readonly number[])[];
}

export const RHYTHM_MUSICXML_SOURCES: readonly RhythmMusicXmlSource[] = [
  {
    id: 'egesz', title: 'Egész', url: '/musicxml/ritmus/egesz.musicxml',
    noteCount: 1, quarterBeatDuration: 4, musicXmlType: 'whole',
    pitch: 'G4', meter: '4/4', noStaffLines: true, beamGroups: []
  },
  {
    id: 'fel', title: 'Fél', url: '/musicxml/ritmus/fel.musicxml',
    noteCount: 2, quarterBeatDuration: 2, musicXmlType: 'half',
    pitch: 'G4', meter: '4/4', noStaffLines: true, beamGroups: []
  },
  {
    id: 'negyed', title: 'Negyed', url: '/musicxml/ritmus/negyed.musicxml',
    noteCount: 4, quarterBeatDuration: 1, musicXmlType: 'quarter',
    pitch: 'G4', meter: '4/4', noStaffLines: true, beamGroups: []
  },
  {
    id: 'nyolcad', title: 'Nyolcad', url: '/musicxml/ritmus/nyolcad.musicxml',
    noteCount: 8, quarterBeatDuration: 0.5, musicXmlType: 'eighth',
    pitch: 'G4', meter: '4/4', noStaffLines: true,
    beamGroups: [[1,2,3,4], [5,6]]
  },
  {
    id: 'tizenhatod', title: 'Tizenhatod', url: '/musicxml/ritmus/tizenhatod.musicxml',
    noteCount: 16, quarterBeatDuration: 0.25, musicXmlType: '16th',
    pitch: 'G4', meter: '4/4', noStaffLines: true,
    beamGroups: [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14]]
  }
] as const;
