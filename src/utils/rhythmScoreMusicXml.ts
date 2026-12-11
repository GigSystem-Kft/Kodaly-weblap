/** Közös MusicXML-modell: minden negyed 480 egység, minden 2/4-es ütem 960. */
export type RhythmScoreNote = {
  pitch:string;
  duration:number;
  type:'eighth'|'quarter';
  dotted?:boolean;
  triplet?:boolean;
  rest?:boolean;
};

const PITCH_RE=/^([A-G])([#b]?)([0-8])$/;
export type RhythmScoreBars=1|2|4;

/** A régi együtemes bemenet változatlanul működik; a bővítés 2 vagy 4 ütemet támogat. */
export function rhythmScoreMusicXml(notes:readonly RhythmScoreNote[],bars:RhythmScoreBars=1):string {
  if(bars!==1&&bars!==2&&bars!==4)
    throw new Error('Csak 1, 2 vagy 4 ütemes MusicXML példa készíthető.');
  if(!notes.length || notes.reduce((sum,n)=>sum+n.duration,0)!==960*bars)
    throw new Error('A ritmusképlet nem teszi ki pontosan a kiválasztott 2/4-es ütemeket.');

  const groups:RhythmScoreNote[][]=[[]];
  let elapsed=0;
  for(const note of notes){
    if(!Number.isInteger(note.duration)||note.duration<=0)
      throw new Error('Érvénytelen MusicXML időérték.');
    const inBar=elapsed%960;
    if(inBar+note.duration>960)
      throw new Error('A hang vagy szünet nem nyúlhat át egy új 2/4-es ütembe.');
    if(inBar===0 && elapsed>0)groups.push([]);
    groups[groups.length-1].push(note);
    elapsed+=note.duration;
  }
  if(groups.length!==bars||groups.some(group=>group.reduce((sum,n)=>sum+n.duration,0)!==960))
    throw new Error('Hibás ütemhatárok.');

  const measures=groups.map((group,measureIndex)=>{
    const tripletPosition=new Map<number,0|1|2>();
    let time=0;
    for(let i=0;i<group.length;){
      const note=group[i];
      if(note.triplet){
        if(time%480!==0 || i+2>=group.length)
          throw new Error('A nyolcadtriolának mérőütés elején, három hanggal kell indulnia.');
        for(let pos=0;pos<3;pos++){
          const part=group[i+pos];
          if(!part?.triplet||part.type!=='eighth'||part.duration!==160||part.dotted||part.rest)
            throw new Error('Három egyenlő, megszólaló nyolcadtriola kell egy negyed alatt.');
          tripletPosition.set(i+pos,pos as 0|1|2);
        }
        time+=480;
        i+=3;
      }else{
        const expected=note.dotted
          ? (note.type==='quarter'?720:360)
          : (note.type==='quarter'?480:240);
        if(note.duration!==expected)
          throw new Error('A kotta időértéke és a pontozás nem egyezik.');
        time+=note.duration;
        i++;
      }
    }

    // Két normál nyolcadot csak ugyanazon negyeden belül kössünk egy gerendába.
    const paired=new Map<number,'begin'|'end'>();
    let onset=0;
    for(let i=0;i<group.length;i++){
      const n=group[i],next=group[i+1];
      if(onset%480===0 && n.duration===240 && n.type==='eighth' && !n.triplet && !n.rest
        && next?.duration===240 && next.type==='eighth' && !next.triplet && !next.rest){
        paired.set(i,'begin');
        paired.set(i+1,'end');
      }
      onset+=n.duration;
    }

    const noteXml=group.map((note,index)=>{
      const pos=tripletPosition.get(index);
      const timeModification=pos!==undefined
        ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes><normal-type>eighth</normal-type></time-modification>'
        : '';
      const tuplet=pos===0
        ? '<notations><tuplet number="1" bracket="no" placement="above" type="start"/></notations>'
        : pos===2?'<notations><tuplet number="1" type="stop"/></notations>':'';
      const beamValue=pos!==undefined?(['begin','continue','end'][pos]):paired.get(index);
      const beam=beamValue&&!note.rest?'<beam number="1">'+beamValue+'</beam>':'';
      let pitchXml='<rest/>';
      if(!note.rest){
        const p=PITCH_RE.exec(note.pitch);
        if(!p)throw new Error('Ismeretlen hangmagasság: '+note.pitch);
        const accidental=p[2]?'<alter>'+(p[2]==='#'?'1':'-1')+'</alter>':'';
        pitchXml='<pitch><step>'+p[1]+'</step>'+accidental+'<octave>'+p[3]+'</octave></pitch>';
      }
      return '<note>'+pitchXml+'<duration>'+note.duration+'</duration><type>'+note.type+'</type>'
        +(note.dotted?'<dot/>':'')+timeModification+(note.rest?'':'<stem>up</stem>')+beam+tuplet+'</note>';
    }).join('');

    return '<measure number="'+(measureIndex+1)+'">'
      +(measureIndex===0
        ? '<attributes><divisions>480</divisions><key><fifths>0</fifths></key>'
          +'<time><beats>2</beats><beat-type>4</beat-type></time>'
          +'<clef><sign>G</sign><line>2</line></clef></attributes>'
        : '')+noteXml+'</measure>';
  }).join('');

  return '<?xml version="1.0" encoding="utf-8"?>'
    +'<score-partwise version="4.0"><work><work-title>Ritmusképlet</work-title></work>'
    +'<movement-title>Ritmusképlet</movement-title>'
    +'<part-list><score-part id="P1"><part-name>Ritmus</part-name></score-part></part-list>'
    +'<part id="P1">'+measures+'</part></score-partwise>';
}
