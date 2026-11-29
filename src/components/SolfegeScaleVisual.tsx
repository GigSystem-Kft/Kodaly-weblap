import React,{useEffect,useRef,useState} from 'react';
import {playChromaticSequence,stopEarTrainingInterval} from '../utils/audio';

/** The notes, rhythms and solmization syllables come from /notation/szolm_hangsor.xml. */
type XmlNote={step:string;alter:number;octave:number;duration:number;lyric:string};
type DisplayNote=XmlNote & {midi:number;writtenStep:string;writtenAlter:number;writtenOctave:number;label:string};
type KeyInfo={name:string;root:string;fifths:number;pitchClass:number};
const KEYS:readonly KeyInfo[]=[
 {name:'Cesz-dúr',root:'C',fifths:-7,pitchClass:11},
 {name:'Gesz-dúr',root:'G',fifths:-6,pitchClass:6},
 {name:'Desz-dúr',root:'D',fifths:-5,pitchClass:1},
 {name:'Asz-dúr',root:'A',fifths:-4,pitchClass:8},
 {name:'Esz-dúr',root:'E',fifths:-3,pitchClass:3},
 {name:'B-dúr',root:'B',fifths:-2,pitchClass:10},
 {name:'F-dúr',root:'F',fifths:-1,pitchClass:5},
 {name:'C-dúr',root:'C',fifths:0,pitchClass:0},
 {name:'G-dúr',root:'G',fifths:1,pitchClass:7},
 {name:'D-dúr',root:'D',fifths:2,pitchClass:2},
 {name:'A-dúr',root:'A',fifths:3,pitchClass:9},
 {name:'E-dúr',root:'E',fifths:4,pitchClass:4},
 {name:'H-dúr',root:'B',fifths:5,pitchClass:11},
 {name:'Fisz-dúr',root:'F',fifths:6,pitchClass:6},
 {name:'Cisz-dúr',root:'C',fifths:7,pitchClass:1}
];
const KEY_BY_FIFTHS=new Map(KEYS.map(key=>[key.fifths,key]));
const LETTERS=['C','D','E','F','G','A','B'] as const;
const CHROMATIC_SHARP=[0,7,2,-3,4,-1,6,1,-4,3,-2,5] as const;
const CHROMATIC_FLAT=[0,-5,-2,3,-4,-1,-6,1,-4,3,-2,5] as const;
// For an ascending semitone we spell C♯-major; for a descending semitone H-major.
const CHROMATIC_FIFTHS_UP=[0,7,2,-3,4,-1,6,1,-4,3,-2,5] as const;
const CHROMATIC_FIFTHS_DOWN=[0,5,-2,3,-4,-1,-6,1,-4,3,-2,5] as const;
const SHARP_ORDER=['F','C','G','D','A','E','B'];
const FLAT_ORDER=['B','E','A','D','G','C','F'];
const SHARP_Y=[82,100,76,94,112,88,106];
const FLAT_Y=[106,88,112,94,118,100,124];
const MIDI_NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','H'];
const mod=(x:number,n:number)=>((x%n)+n)%n;

export function xmlPitchToMidi(note:Pick<XmlNote,'step'|'alter'|'octave'>):number {
 const chroma=[0,2,4,5,7,9,11][LETTERS.indexOf(note.step as typeof LETTERS[number])];
 if(chroma===undefined)throw new Error('Ismeretlen MusicXML hang: '+note.step);
 return (note.octave+1)*12+chroma+note.alter;
}
export function parseSolfegeMusicXml(xml:string):XmlNote[] {
 const document=new DOMParser().parseFromString(xml,'application/xml');
 if(document.querySelector('parsererror'))throw new Error('Érvénytelen MusicXML.');
 const measure=document.querySelector('score-partwise part measure');
 if(!measure)throw new Error('Hiányzó MusicXML ütem.');
 const divisions=Number(measure.querySelector('attributes divisions')?.textContent||'1');
 if(!Number.isFinite(divisions)||divisions<=0)throw new Error('Érvénytelen MusicXML osztás.');
 const items=Array.from(measure.querySelectorAll(':scope > note')).filter(note=>!note.querySelector('rest'));
 return items.map(note=>{
  const pitch=note.querySelector('pitch');
  const step=pitch?.querySelector('step')?.textContent?.trim()||'';
  const alter=Number(pitch?.querySelector('alter')?.textContent||'0');
  const octave=Number(pitch?.querySelector('octave')?.textContent);
  const duration=Number(note.querySelector('duration')?.textContent||'1')/divisions;
  const lyric=note.querySelector('lyric text')?.textContent?.trim()||'';
  if(!LETTERS.includes(step as typeof LETTERS[number])||!Number.isInteger(alter)||!Number.isInteger(octave)||!Number.isFinite(duration)||duration<=0)
   throw new Error('Hibás MusicXML hang vagy ritmusérték.');
  return {step,alter,octave,duration,lyric};
 });
}
export function keyForTransposition(mode:'circle'|'chromatic',value:number):KeyInfo {
 if(mode==='circle')return KEY_BY_FIFTHS.get(value)||KEY_BY_FIFTHS.get(0)!;
 const semitone=mod(value,12);
 const fifths=(value<0?CHROMATIC_FIFTHS_DOWN:CHROMATIC_FIFTHS_UP)[semitone];
 return KEY_BY_FIFTHS.get(fifths)!;
}
function keyAlterations(fifths:number):Map<string,number> {
 const map=new Map<string,number>();
 const order=fifths>=0?SHARP_ORDER:FLAT_ORDER;
 for(let i=0;i<Math.abs(fifths);i++)map.set(order[i],fifths>0?1:-1);
 return map;
}
function octaveLabel(octave:number) {
 return octave===4?'′':octave===5?'″':octave===3?'':octave===2?',':octave===6?'‴':String(octave);
}
function hungarianName(step:string,alter:number,octave:number):string {
 const base=step==='B'?'H':step;
 const flats:Record<string,string>={C:'Cesz',D:'Desz',E:'Esz',F:'Fesz',G:'Gesz',A:'Asz',B:'B'};
 const sharp=base==='H'?'Hisz':base+'isz';
 const label=alter===0?base:alter===1?sharp:alter===-1?flats[step]:base+(alter>0?'𝄪':'𝄫');
 return label+octaveLabel(octave);
}
function tonicShift(key:KeyInfo):number {
 // Stay in a singable register rather than moving seven semitones at every circle step.
 return key.pitchClass>7?key.pitchClass-12:key.pitchClass;
}
export function transposeSolfegeNotes(source:readonly XmlNote[],mode:'circle'|'chromatic',value:number):DisplayNote[] {
 if(!source.length)return [];
 const key=keyForTransposition(mode,value);
 const shift=mode==='circle'?tonicShift(key):value;
 const rootIndex=LETTERS.indexOf(key.root as typeof LETTERS[number]);
 const firstIndex=LETTERS.indexOf(source[0].step as typeof LETTERS[number]);
 const firstMidi=xmlPitchToMidi(source[0]);
 const tonicMidi=firstMidi+shift;
 const tonicOctave=Math.floor(tonicMidi/12)-1;
 const alterations=keyAlterations(key.fifths);
 const firstDiatonic=source[0].octave*7+firstIndex;
 return source.map(note=>{
  const sourceDegree=(note.octave*7+LETTERS.indexOf(note.step as typeof LETTERS[number]))-firstDiatonic;
  const absoluteIndex=rootIndex+sourceDegree;
  const writtenStep=LETTERS[mod(absoluteIndex,7)];
  const writtenOctave=tonicOctave+Math.floor(absoluteIndex/7);
  const writtenAlter=alterations.get(writtenStep)||0;
  const midi=xmlPitchToMidi(note)+shift;
  // Re-spelling must never silently change the concert pitch.
  if(xmlPitchToMidi({step:writtenStep,alter:writtenAlter,octave:writtenOctave})!==midi)
   throw new Error('A kiválasztott hangnem hangmagassága nem egyezik.');
  return {...note,midi,writtenStep,writtenAlter,writtenOctave,label:hungarianName(writtenStep,writtenAlter,writtenOctave)};
 });
}
const midiName=(midi:number)=>MIDI_NAMES[mod(midi,12)]+(Math.floor(midi/12)-1);
const pitchY=(step:string,octave:number)=>130-(octave*7+LETTERS.indexOf(step as typeof LETTERS[number])-(4*7+2))*6;

export const SolfegeScaleVisual:React.FC=()=>{
 const [source,setSource]=useState<XmlNote[]>([]);
 const [loadError,setLoadError]=useState('');
 const [mode,setMode]=useState<'circle'|'chromatic'>('circle');
 const [value,setValue]=useState(0);
 const [active,setActive]=useState(-1);
 const [playing,setPlaying]=useState(false);
 const [showStaff,setShowStaff]=useState(true);
 const timer=useRef<ReturnType<typeof setInterval>|null>(null);
 const stop=()=>{
  if(timer.current!==null){clearInterval(timer.current);timer.current=null;}
  stopEarTrainingInterval();setPlaying(false);setActive(-1);
 };
 useEffect(()=>{
  let mounted=true;
  fetch('/notation/szolm_hangsor.xml').then(response=>{
   if(!response.ok)throw new Error('A szolmizációs MusicXML nem tölthető be.');
   return response.text();
  }).then(xml=>{
   const notes=parseSolfegeMusicXml(xml);
   if(notes.length!==8||notes.some(n=>n.duration!==1))throw new Error('A MusicXML nem a nyolc negyedhangos hangsor.');
   if(mounted)setSource(notes);
  }).catch(error=>{if(mounted)setLoadError(String(error instanceof Error?error.message:error));});
  return ()=>{mounted=false;if(timer.current!==null)clearInterval(timer.current);stopEarTrainingInterval();};
 },[]);
 const key=keyForTransposition(mode,value);
 let notes:DisplayNote[]=[];
 try{notes=transposeSolfegeNotes(source,mode,value);}catch(error){if(!loadError)console.error(error);}
 const change=(nextMode:'circle'|'chromatic',nextValue:number)=>{
  stop();setMode(nextMode);setValue(nextValue);
 };
 const play=(index?:number)=>{
  if(!notes.length)return;
  stop();
  try{
   const only=index!==undefined;
   const selected=only?[notes[index]]:notes;
   const audio=playChromaticSequence(selected.map(n=>midiName(n.midi)),60);
   const started=performance.now();
   setPlaying(true);setActive(only?index:0);
   const durations=selected.map(note=>note.duration*1000);
   timer.current=setInterval(()=>{
    const elapsed=performance.now()-started;
    if(elapsed>=audio.durationMs){stop();return;}
    if(!only){
     let sum=0;
     const current=durations.findIndex(duration=>{sum+=duration;return elapsed<sum;});
     setActive(Math.max(0,current));
    }
   },35);
  }catch(error){console.error('Transzponált szolmizáció lejátszása:',error);stop();}
 };
 const currentShift=mode==='circle'?tonicShift(key):value;
 const stepValue=mode==='circle'?Math.max(-7,Math.min(7,value)):Math.max(-12,Math.min(12,value));
 const labels=source.map((note,index)=>index===7?'dó′':note.lyric||['dó','ré','mi','fá','szó','lá','ti'][index]);
 return <section className="mt-7 rounded-2xl border border-indigo-200 bg-white p-5 md:p-7" aria-label="MusicXML-alapú transzponálható szolmizációs kotta">
  <h4 className="font-serif-cormorant text-2xl font-semibold mb-2">Dó–dó′: hallgasd, énekeld és transzponáld!</h4>
  <p className="text-sm text-slate-700 mb-4">A feltöltött MusicXML hangjaiból készült, szolmizációs szótagokat tartalmazó kotta. Válts hangnemet a <strong>kvintkör szerint</strong> vagy <strong>kromatikusan</strong>; az előjegyzés, a kotta és a hangzó példa együtt változik. A tempó <strong>60 BPM</strong>.</p>
  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4 mb-4">
   <fieldset className="flex flex-wrap gap-3 mb-3">
    <legend className="text-xs font-bold uppercase tracking-wide text-slate-700 mb-2">Transzponálás módja</legend>
    {([['circle','Kvintkör szerint'],['chromatic','Kromatikus (félhangonként)']] as const).map(([m,title])=>
     <label key={m} className="inline-flex items-center gap-1.5 text-sm text-slate-800 cursor-pointer">
      <input type="radio" name="solfege-transpose-mode" checked={mode===m} onChange={()=>change(m,0)}/>{title}
     </label>)}
   </fieldset>
   <div className="flex flex-wrap items-center gap-2">
    <button type="button" className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold" onClick={()=>change(mode,Math.max(mode==='circle'?-7:-12,value-1))} disabled={value===(mode==='circle'?-7:-12)} aria-label="Transzponálás lefelé">−</button>
    <label htmlFor="solfege-transpose-select" className="text-sm font-semibold text-slate-700">{mode==='circle'?'Hangnem:':'Eltolás:'}</label>
    {mode==='circle'?
     <select id="solfege-transpose-select" value={value} onChange={e=>change(mode,Number(e.target.value))} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900">
      {KEYS.map(item=><option key={item.fifths} value={item.fifths}>{item.name} ({item.fifths===0?'nincs előjegyzés':Math.abs(item.fifths)+(item.fifths>0?' ♯':' ♭')})</option>)}
     </select>:
     <select id="solfege-transpose-select" value={value} onChange={e=>change(mode,Number(e.target.value))} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900">
      {Array.from({length:25},(_,i)=>i-12).map(semitones=><option key={semitones} value={semitones}>{semitones>0?'+':''}{semitones} félhang · {keyForTransposition('chromatic',semitones).name}</option>)}
     </select>}
    <button type="button" className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold" onClick={()=>change(mode,Math.min(mode==='circle'?7:12,value+1))} disabled={value===(mode==='circle'?7:12)} aria-label="Transzponálás felfelé">+</button>
    <button type="button" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold" onClick={()=>change(mode,0)}>↺ Eredeti</button>
    <label className="inline-flex items-center gap-2 text-sm text-slate-800"><input type="checkbox" checked={showStaff} onChange={e=>setShowStaff(e.target.checked)}/>Vonalrendszer</label>
   </div>
   <p role="status" className="text-xs text-slate-600 mt-2">Aktuális hangnem: <strong>{key.name}</strong> · {stepValue===0?'eredeti fekvés':(currentShift>0?'+':'')+currentShift+' félhang'} · {key.fifths===0?'előjegyzés nélkül':Math.abs(key.fifths)+(key.fifths>0?' kereszt':' bé')}</p>
  </div>
  <div className="flex flex-wrap gap-2 mb-4">
   <button type="button" disabled={!notes.length} onClick={()=>play()} className="bg-indigo-700 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-lg px-4 py-3 font-semibold text-sm">{playing?'Újraindítás':'Dó–dó′ hangsor lejátszása'}</button>
   {playing&&<button type="button" onClick={stop} className="border border-slate-400 rounded-lg px-4 py-3 text-sm">Leállítás</button>}
  </div>
  {loadError&&<p role="alert" className="text-red-700 text-sm mb-3">{loadError}</p>}
  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 mb-4" role="group" aria-label="Transzponált szolmizációs hangok">
   {notes.map((note,i)=><button type="button" key={i} onClick={()=>play(i)}
    aria-pressed={active===i} aria-label={labels[i]+' ('+note.label+') meghallgatása'}
    className={'border rounded-lg px-1 py-3 flex flex-col items-center justify-center gap-1 text-xs sm:text-sm font-semibold transition-colors '+(active===i?'bg-indigo-600 text-white border-indigo-700':'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100')}>
    <span>{labels[i]}</span><span className="text-xs opacity-80">{note.label}</span>
   </button>)}
  </div>
  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
   <svg viewBox="0 0 760 214" className="w-full min-w-[560px]" role="img" aria-label={'MusicXML hangsor '+key.name+' hangnemben: '+notes.map(n=>n.label).join(', ')}>
    {showStaff&&[82,94,106,118,130].map(y=><line key={y} x1="20" x2="740" y1={y} y2={y} stroke="#20252f" strokeWidth="1.1"/>)}
    {showStaff&&<text x="24" y="146" fontSize="83" fill="#141923" fontFamily="'Bravura','Leland','Noto Music','Apple Symbols',serif">𝄞</text>}
    {showStaff&&(key.fifths>0?SHARP_Y.slice(0,key.fifths):FLAT_Y.slice(0,-key.fifths)).map((y,i)=>
     <text key={i} x={83+i*13} y={y+8} fill="#111827" fontFamily="'Noto Music','Bravura','Apple Symbols',serif" fontSize="30" textAnchor="middle">{key.fifths>0?'♯':'♭'}</text>)}
    {notes.map((note,i)=>{
     const x=185+i*68,y=pitchY(note.writtenStep,note.writtenOctave);
     const on=active===i;
     const color=on?'#d97706':'#111827';
     const down=y<=106;
     const ledger=[];
     for(let ly=142;ly<=y;ly+=12)ledger.push(ly);
     for(let ly=70;ly>=y;ly-=12)ledger.push(ly);
     return <g key={i} role="button" tabIndex={0} aria-label={labels[i]+' '+note.label+' meghallgatása'}
      className="cursor-pointer outline-none focus-visible:opacity-60" onClick={()=>play(i)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play(i);}}}>
      {showStaff&&ledger.map(ly=><line key={ly} x1={x-17} x2={x+17} y1={ly} y2={ly} stroke={color} strokeWidth="1.2"/>)}
      <ellipse cx={x} cy={y} rx="10" ry="6.7" transform={'rotate(-18 '+x+' '+y+')'} fill={color}/>
      <line x1={down?x-9:x+9} x2={down?x-9:x+9} y1={y} y2={down?y+42:y-42} stroke={color} strokeWidth="1.8"/>
      <text x={x} y="187" fontSize="16" fontWeight={on?700:500} textAnchor="middle" fill={on?'#92400e':'#334155'}>{labels[i]}</text>
      </g>;
    })}
    {showStaff&&<><line x1="730" x2="730" y1="82" y2="130" stroke="#111827" strokeWidth="1.5"/><line x1="736" x2="736" y1="82" y2="130" stroke="#111827" strokeWidth="4"/></>}
   </svg>
  </div>
  <p role="status" className="text-sm text-indigo-800 mt-3 font-semibold">{active>=0?('Most szól: '+labels[active]+' ('+notes[active]?.label+')'):'Kattints egy kottafejre vagy hanggombra, illetve indítsd a teljes hangsor lejátszását!'}</p>
  <p className="text-xs text-slate-600 mt-2">A szolmizációs szótagok transzponáláskor változatlanok, az abszolút hangmagasság és a helyes hangnemi előjegyzés módosul. MusicXML-alapú kottapélda.</p>
 </section>;
};
