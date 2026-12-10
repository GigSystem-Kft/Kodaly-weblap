/** Egyetlen MusicXML-adatforrás a ritmusleckék kottáihoz és lejátszásához. */
export type RhythmScoreNote = {
  pitch: string;
  duration: number; // MusicXML divisions=480 per quarter
  type: 'eighth' | 'quarter';
  dotted?: boolean;
  triplet?: boolean; // 3 eighths in the time of 2; 160 divisions each
};

const PITCH_RE = /^([A-G])([#b]?)([0-8])$/;

/**
 * Kétnegyedes, hangmagasságokat is hordozó MusicXML-kotta.
 * A triolák 3 összefüggő nyolcadból állnak, és pontosan egy negyedet töltenek ki.
 * A time-modification a lejátszott hosszot, a tuplet-notations a látható 3-ast rögzíti.
 */
export function rhythmScoreMusicXml(notes: readonly RhythmScoreNote[]): string {
  if (!notes.length || notes.reduce((sum,n) => sum + n.duration, 0) !== 960)
    throw new Error('A ritmusképlet nem tesz ki pontosan két negyedet.');

  const tripletPosition = new Map<number,0|1|2>();
  let elapsed=0;
  for(let i=0;i<notes.length;){
    const note=notes[i];
    if(note.triplet){
      if(elapsed%480!==0 || i+2>=notes.length)
        throw new Error('A nyolcadtriolának mérőütés elején, három hanggal kell indulnia.');
      for(let pos=0;pos<3;pos++){
        const part=notes[i+pos];
        if(!part?.triplet || part.type!=='eighth' || part.duration!==160 || part.dotted)
          throw new Error('Három egyenlő nyolcadtriola kell egy negyed alatt.');
        tripletPosition.set(i+pos,pos as 0|1|2);
      }
      elapsed+=480;
      i+=3;
      continue;
    }
    const expected=note.dotted
      ? (note.type==='quarter'?720:360)
      : (note.type==='quarter'?480:240);
    if(note.duration!==expected)throw new Error('A kotta időértéke és a pontozás nem egyezik.');
    elapsed+=note.duration;
    i++;
  }

  // Azonos negyeden belüli szomszédos nyolcadokat gerendázzuk, vegyes ritmusokban is.
  const pairedEighths=new Map<number,'begin'|'end'>();
  let onset=0;
  for(let i=0;i<notes.length;i++){
    const current=notes[i];
    const next=notes[i+1];
    if(onset%480===0 && current.duration===240 && current.type==='eighth' && !current.triplet
       && next?.duration===240 && next.type==='eighth' && !next.triplet){
      pairedEighths.set(i,'begin');
      pairedEighths.set(i+1,'end');
    }
    onset+=current.duration;
  }
  const rendered=notes.map((note,index)=>{
    const pitch=PITCH_RE.exec(note.pitch);
    if(!pitch)throw new Error('Ismeretlen hangmagasság: '+note.pitch);
    const accidental=pitch[2]?'<alter>'+(pitch[2]==='#'?'1':'-1')+'</alter>':'';
    const position=tripletPosition.get(index);
    const beamValue=position!==undefined?(['begin','continue','end'][position]):pairedEighths.get(index);
    const beam=beamValue?'<beam number="1">'+beamValue+'</beam>':'';
    const timeModification=position!==undefined
      ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes><normal-type>eighth</normal-type></time-modification>'
      : '';
    const tuplet=position===0
      ? '<notations><tuplet number="1" bracket="no" placement="above" type="start"/></notations>'
      : position===2
        ? '<notations><tuplet number="1" type="stop"/></notations>'
        : '';
    return '<note><pitch><step>'+pitch[1]+'</step>'+accidental+'<octave>'+pitch[3]+'</octave></pitch>'
      +'<duration>'+note.duration+'</duration><type>'+note.type+'</type>'
      +(note.dotted?'<dot/>':'')+timeModification+'<stem>up</stem>'+beam+tuplet+'</note>';
  }).join('');
  return '<?xml version="1.0" encoding="utf-8"?>'
    +'<score-partwise version="4.0"><work><work-title>Ritmusképlet</work-title></work>'
    +'<movement-title>Ritmusképlet</movement-title>'
    +'<part-list><score-part id="P1"><part-name>Ritmus</part-name></score-part></part-list>'
    +'<part id="P1"><measure number="1">'
    +'<attributes><divisions>480</divisions><key><fifths>0</fifths></key>'
    +'<time><beats>2</beats><beat-type>4</beat-type></time>'
    +'<clef><sign>G</sign><line>2</line></clef></attributes>'
    +rendered+'</measure></part></score-partwise>';
}
