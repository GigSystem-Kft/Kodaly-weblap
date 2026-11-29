/**
 * Source-based music notation shared by every native score example.
 * The Borsót főztem HTML is MuseScore-coordinate-specific; this module uses
 * pitch/rhythm data instead, without moving arbitrary pre-rendered SVG paths.
 *
 * Internal H4 / B4 are English B natural (Hungarian H). B-flat is A#4 or Bb4.
 * Audio receives normalized sharp pitches while MusicXML retains enharmonics.
 */
export type ScoreAccidental = 'auto' | 'sharp' | 'flat';
export type ScoreValue = 'whole' | 'half' | 'quarter' | 'dottedQuarter' | 'eighth' | 'tripletEighth' | 'sixteenth';
export type ScoreEvent = { pitch:string; value?:ScoreValue; lyric?:string };
export type ScorePitch = {
  source:string;
  midi:number;
  step:'C'|'D'|'E'|'F'|'G'|'A'|'B';
  alter:-1|0|1;
  octave:number;
  audio:string;
  label:string;
};
const STEPS=['C','D','E','F','G','A','B'] as const;
const NATURALS=[0,2,4,5,7,9,11] as const;
const SHARP_STEPS:[ScorePitch['step'], ScorePitch['alter']][]=[
 ['C',0],['C',1],['D',0],['D',1],['E',0],['F',0],['F',1],['G',0],['G',1],['A',0],['A',1],['B',0]
];
const FLAT_STEPS:[ScorePitch['step'], ScorePitch['alter']][]=[
 ['C',0],['D',-1],['D',0],['E',-1],['E',0],['F',0],['G',-1],['G',0],['A',-1],['A',0],['B',-1],['B',0]
];
const TONIC_BY_FIFTHS:Record<number,number>={
 '-7':11,'-6':6,'-5':1,'-4':8,'-3':3,'-2':10,'-1':5,
 0:0,1:7,2:2,3:9,4:4,5:11,6:6,7:1
};
const KEYS_BY_PC=[0,-5,2,-3,4,-1,6,1,-4,3,-2,5] as const;
const FIFTHS_ALTERNATE:Partial<Record<number,{sharp:number;flat:number}>>={
 1:{sharp:7,flat:-5},6:{sharp:6,flat:-6},11:{sharp:5,flat:-7}
};
const mod=(n:number,d:number)=>(n%d+d)%d;
const FLAT_NAMES:Record<string,string>={
 C:'Cesz',D:'Desz',E:'Esz',F:'Fesz',G:'Gesz',A:'Asz',B:'B'
};
const OCTAVES:Record<number,string>={
 0:',,,',1:',,',2:',',3:'',4:'′',5:'″',6:'‴',7:'⁗',8:'⁗′'
};
export const SCORE_BEATS:Record<ScoreValue,number>={
 whole:4,half:2,quarter:1,dottedQuarter:1.5,eighth:.5,tripletEighth:1/3,sixteenth:.25
};
export function parseSourcePitch(token:string):number {
 const match=/^([A-H])([#♯b♭]?)([0-8])$/.exec(token);
 if(!match) throw new Error('Ismeretlen hangazonosító: '+token);
 const base=match[1]==='H'?'B':match[1];
 const degree=STEPS.indexOf(base as typeof STEPS[number]);
 if(degree<0) throw new Error('Ismeretlen hangnév: '+token);
 const alter=match[2]==='#'||match[2]==='♯'?1:match[2]==='b'||match[2]==='♭'?-1:0;
 const midi=(Number(match[3])+1)*12+NATURALS[degree]+alter;
 if(midi<0||midi>127) throw new Error('MIDI tartományon kívüli hang: '+token);
 return midi;
}
export function transposedKeyFifths(originalFifths:number,shift:number,enharmonic:ScoreAccidental='auto'):number {
 if(!Number.isInteger(shift)||shift< -12||shift>12) throw new Error('A transzpozíció -12 és +12 félhang közötti.');
 if(!Number.isInteger(originalFifths)||originalFifths< -7||originalFifths>7) throw new Error('Érvénytelen előjegyzés.');
 const target=mod((TONIC_BY_FIFTHS[originalFifths]??0)+shift,12);
 const extra=FIFTHS_ALTERNATE[target];
 if(extra && enharmonic!=='auto') return extra[enharmonic];
 return KEYS_BY_PC[target];
}
export function spellPitch(midi:number,preferred:ScoreAccidental='auto',fifths=0):ScorePitch {
 if(!Number.isInteger(midi)||midi<0||midi>127) throw new Error('Érvénytelen MIDI hang.');
 const pc=mod(midi,12);
 const order=fifths>=0?['F','C','G','D','A','E','B']:['B','E','A','D','G','C','F'];
 const keyAccidental=new Map<string,number>(
   order.slice(0,Math.abs(fifths)).map(step=>[step,Math.sign(fifths)])
 );
 // Diatonic notes must use their key-signature spelling. Example: C# major
 // needs E# and B#, not F and C naturals; Gb major needs Cb, not H.
 const keyTone=STEPS.map((step,index)=>({
   step,alter:keyAccidental.get(step)??0,
   natural:NATURALS[index]
 })).find(item=>mod(item.natural+item.alter,12)===pc);
 const fallback=(preferred==='flat'||(preferred==='auto'&&fifths<0)?
   FLAT_STEPS:SHARP_STEPS)[pc];
 const [step,alter]:[ScorePitch['step'],ScorePitch['alter']]=keyTone?
   [keyTone.step,keyTone.alter as ScorePitch['alter']]:fallback;
 const basePc=NATURALS[STEPS.indexOf(step as typeof STEPS[number])]+alter;
 const octave=(midi-basePc)/12-1;
 const [audioStep,audioAlter]=SHARP_STEPS[pc];
 const stepHU=step==='B'?'H':step;
 const name=alter===-1?FLAT_NAMES[step]:alter===1?stepHU+'isz':stepHU;
 const audio=(audioStep==='B'?'H':audioStep)+(audioAlter===1?'#':'')+octave;
 return {source:'',midi,step,alter,octave,audio,label:name+(OCTAVES[octave]??String(octave))};
}
export function transposePitch(token:string,shift=0,enharmonic:ScoreAccidental='auto',fifths=0):ScorePitch {
 const midi=parseSourcePitch(token)+shift;
 const result=spellPitch(midi,enharmonic,fifths);
 if(shift===0 && !(enharmonic==='auto'&&fifths<0)) {
   // Preserve the original pedagogical notation and its enharmonic spelling
   // unless explicitly overridden. In particular A# = Hungarian B.
   const original=/^([A-H])([#♯b♭]?)([0-8])$/.exec(token);
   if(original){
     const letter=original[1]==='H'?'B':original[1];
     const accidental=original[2]==='#'||original[2]==='♯'?1:
       original[2]==='b'||original[2]==='♭'?-1:0;
     const originalLabel=accidental===-1?FLAT_NAMES[letter]:
       accidental===1?(letter==='B'?'Hisz':letter+'isz'):
       letter==='B'?'H':letter;
     return {
       ...result,source:token,step:letter as ScorePitch['step'],
       alter:accidental as ScorePitch['alter'],
       octave:Number(original[3]),
       label:originalLabel+(OCTAVES[Number(original[3])]??original[3])
     };
   }
 }
 return {...result,source:token};
}
export function notesForScore(notes:readonly (string|ScoreEvent)[],
 shift=0,originalFifths=0,enharmonic:ScoreAccidental='auto'
):{notes:(ScorePitch & {value:ScoreValue;lyric?:string})[];fifths:number}{
 const fifths=transposedKeyFifths(originalFifths,shift,enharmonic);
 return {
   fifths,
   notes:notes.map(note=>{
     const src=typeof note==='string'?{pitch:note}:note;
     const value=src.value??'quarter';
     if(!(value in SCORE_BEATS)) throw new Error('Érvénytelen hangérték.');
     return {...transposePitch(src.pitch,shift,enharmonic,fifths),value,lyric:src.lyric};
   })
 };
}
export function scoreStaffY(note:Pick<ScorePitch,'step'|'octave'>):number {
 const index=STEPS.indexOf(note.step);
 if(index<0)throw new Error('Ismeretlen hang: '+note.step);
 return 99-((note.octave-4)*7+index-2)*8;
}
export function scoreAccidental(pitch:ScorePitch,fifths:number):'♯'|'♭'|'♮'|'' {
 const sharpOrder=['F','C','G','D','A','E','B'];
 const flatOrder=['B','E','A','D','G','C','F'];
 const implied=fifths>0&&sharpOrder.slice(0,fifths).includes(pitch.step)?1:
   fifths<0&&flatOrder.slice(0,-fifths).includes(pitch.step)?-1:0;
 if(pitch.alter===implied)return '';
 return pitch.alter===1?'♯':pitch.alter===-1?'♭':'♮';
}
/**
 * Accidentals persist within the same measure, for the same written
 * staff-position (letter + octave), and reset at each barline.
 * This avoids showing a natural F as F# after a previous F-sharp.
 */
export function scoreAccidentals(
 notes: readonly (ScorePitch & {value:ScoreValue})[],
 fifths:number, meter='4/4',asChord=false
):('♯'|'♭'|'♮'|'')[] {
 const match=/^([1-9])\/(2|4|8|16)$/.exec(meter);
 if(!match)throw new Error('Nem támogatott ütemmutató: '+meter);
 const measureBeats=Number(match[1])*4/Number(match[2]);
 const remembered=new Map<string,number>();
 const sharpOrder=['F','C','G','D','A','E','B'];
 const flatOrder=['B','E','A','D','G','C','F'];
 const implied=(step:string)=>fifths>0&&sharpOrder.slice(0,fifths).includes(step)?1:
   fifths<0&&flatOrder.slice(0,-fifths).includes(step)?-1:0;
 let beats=0;
 return notes.map(note=>{
   const noteBeats=SCORE_BEATS[note.value];
   if(!asChord&&beats>0&&beats+noteBeats>measureBeats+1e-8){
     remembered.clear();
     beats=0;
   }
   const key=note.step+':'+note.octave;
   const previous=remembered.get(key)??implied(note.step);
   const sign=note.alter===previous?'':note.alter===1?'♯':note.alter===-1?'♭':'♮';
   remembered.set(key,note.alter);
   if(!asChord){
     beats+=noteBeats;
     if(beats>=measureBeats-1e-8){
       beats=0;
       remembered.clear();
     }
   }
   return sign;
 });
}
function xmlEsc(s:string):string {
 return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&apos;');
}
export function scoreMusicXml(
 notes:readonly (string|ScoreEvent)[],
 shift=0,originalFifths=0,enharmonic:ScoreAccidental='auto',meter='4/4',title='Zeneelméleti Műhely – kottapélda',asChord=false,scaleMode:'major'|'minor'='major'
):string {
 const result=notesForScore(notes,shift,originalFifths,enharmonic);
 const split=/^([1-9])\/(2|4|8|16)$/.exec(meter);
 if(!split)throw new Error('Nem támogatott ütemmutató: '+meter);
 const numerator=Number(split[1]),denominator=Number(split[2]);
 const barBeats=numerator*4/denominator;
 const xmlParts:string[]=[];
 let bar=1,accumulated=0;
 const open=()=>'<measure number="'+bar+'">'+(bar===1?
   '<attributes><divisions>48</divisions><key><fifths>'+result.fifths+'</fifths><mode>'+scaleMode+'</mode></key>'+
   '<time><beats>'+numerator+'</beats><beat-type>'+denominator+'</beat-type></time>'+
   '<clef><sign>G</sign><line>2</line></clef></attributes>':'');
 let measure=open();
 for(const [index,pitch] of result.notes.entries()){
   const beats=SCORE_BEATS[pitch.value];
   if(accumulated>0 && accumulated+beats>barBeats+1e-8){
     measure+='</measure>';xmlParts.push(measure);
     bar++;accumulated=0;measure=open();
   }
   measure+='<note>'+(asChord && result.notes.indexOf(pitch)>0?'<chord/>':'')+'<pitch><step>'+pitch.step+'</step>'+
     (pitch.alter?'<alter>'+pitch.alter+'</alter>':'')+
     '<octave>'+pitch.octave+'</octave></pitch>'+
     '<duration>'+Math.round(beats*48)+'</duration>'+
     '<type>'+(pitch.value==='dottedQuarter'?'quarter':pitch.value==='tripletEighth'?'eighth':pitch.value)+'</type>'+
     (pitch.value==='dottedQuarter'?'<dot/>':'')+
     (pitch.value==='tripletEighth'?'<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes><normal-type>eighth</normal-type></time-modification>':'')+
     (pitch.value==='tripletEighth'&&(index%3===0||index%3===2)?'<notations><tuplet number="1" type="'+(index%3===0?'start':'stop')+'"/></notations>':'')+
     (pitch.lyric?'<lyric><text>'+xmlEsc(pitch.lyric)+'</text></lyric>':'')+
     '</note>';
   if(!asChord) accumulated+=beats;
   if(!asChord && accumulated>=barBeats-1e-8){
     measure+='</measure>';xmlParts.push(measure);
     bar++;accumulated=0;measure=open();
   }
 }
 if(accumulated>0 || xmlParts.length===0) xmlParts.push(measure+'</measure>');
 return '<?xml version="1.0" encoding="utf-8"?>\n'+
  '<!DOCTYPE score-partwise  PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n'+
  '<score-partwise version="4.0"><work><work-title>'+xmlEsc(title)+'</work-title></work>'+
  '<movement-title>'+xmlEsc(title)+'</movement-title><identification><creator type="software">Zeneelméleti Műhely</creator></identification>'+
  '<defaults/><part-list><score-part id="P1"><part-name>Zenei példa</part-name><part-abbreviation>Kl.</part-abbreviation>'+
  '<score-instrument id="I1"><instrument-name>Voice</instrument-name></score-instrument></score-part></part-list>'+
  '<part id="P1">'+xmlParts.join('')+'</part></score-partwise>';
}
