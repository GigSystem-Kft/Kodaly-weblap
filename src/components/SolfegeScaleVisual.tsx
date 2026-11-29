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
// For an ascending semitone we spell C♯-major; for a descending semitone H-major.
const CHROMATIC_FIFTHS_UP=[0,7,2,-3,4,-1,6,1,-4,3,-2,5] as const;
const CHROMATIC_FIFTHS_DOWN=[0,7,2,-3,4,-1,-6,1,-4,3,-2,5] as const;
const SHARP_ORDER=['F','C','G','D','A','E','B'];
const FLAT_ORDER=['B','E','A','D','G','C','F'];
// Music engraving outlines copied from the user's MuseScore Studio 4.7.7 Asz-dúr SVG example.
// Vector glyphs avoid browser-dependent font ascent, baseline and glyph scaling.
export const MUSESCORE_TREBLE_CLEF_PATH="M40.713,169.803 C40.713,191.649 57.263,220.446 101.948,220.446 C117.505,220.446 131.076,216.474 142.992,209.192 C160.866,196.614 165.5,174.768 165.5,153.915 C165.5,141.006 163.514,126.111 160.204,107.244 C159.211,100.624 157.225,90.694 155.239,77.785 C187.677,67.193 211.84,33.431 211.84,-0.662 C211.84,-50.643 176.423,-84.405 128.097,-84.405 C124.787,-104.265 121.477,-123.794 118.829,-142.33 C153.584,-179.071 177.747,-220.446 177.747,-273.075 C177.747,-303.196 168.479,-327.69 163.183,-339.606 C155.239,-356.487 145.64,-368.072 139.682,-368.072 C137.365,-368.072 127.104,-364.1 116.181,-351.191 C94.997,-326.035 89.039,-283.667 89.039,-255.863 C89.039,-237.989 90.694,-221.77 96.321,-184.698 C95.99,-184.367 78.778,-166.824 71.827,-161.197 C41.706,-133.393 0,-93.011 0,-26.811 C0,35.086 53.953,83.743 115.519,83.743 C125.118,83.743 134.055,82.75 141.668,81.426 C147.957,113.202 151.929,136.372 151.929,153.915 C151.929,188.339 134.055,206.544 100.624,206.544 C92.68,206.544 85.729,204.889 85.067,204.889 C84.736,204.558 84.074,204.227 84.074,203.896 C84.074,203.234 84.736,202.903 85.729,202.903 C101.286,200.255 116.843,187.015 116.843,165.831 C116.843,147.957 103.272,129.09 78.447,129.09 C55.277,129.09 40.713,147.957 40.713,169.803 M109.892,-272.082 C112.871,-285.322 128.097,-320.077 145.309,-320.077 C150.274,-320.077 158.218,-304.189 158.218,-281.019 C158.218,-246.595 132.731,-220.777 109.892,-198.269 C107.906,-211.509 106.251,-224.418 106.251,-238.32 C106.251,-250.567 107.244,-261.821 109.892,-272.082 M139.02,68.186 C132.4,69.51 126.111,70.172 119.822,70.172 C72.489,70.172 32.107,37.072 32.107,-12.909 C32.107,-53.291 60.573,-89.37 89.701,-114.526 C95.328,-119.491 100.624,-124.125 105.589,-129.09 C108.568,-111.216 110.885,-95.659 113.202,-82.088 C83.081,-73.151 62.559,-41.375 62.559,-10.261 C62.559,12.909 80.764,44.685 107.244,44.685 C109.892,44.685 112.871,43.361 112.871,40.382 C112.871,37.403 109.561,35.748 105.589,33.1 C92.68,25.156 85.398,16.55 85.398,0.331 C85.398,-19.86 100.624,-36.079 119.822,-40.713 L139.02,68.186 M186.022,6.951 C186.022,30.452 176.423,54.615 152.922,64.214 C145.971,24.494 137.034,-28.135 134.717,-42.699 C164.507,-42.699 186.022,-22.508 186.022,6.951";
export const MUSESCORE_FLAT_PATH="M39.72,-51.305 C23.17,-51.305 13.571,-41.044 11.916,-39.058 L13.24,-145.309 C13.24,-147.957 11.254,-149.943 8.606,-149.943 L4.634,-149.943 C1.986,-149.943 0,-147.957 0,-145.309 L1.655,53.622 C1.655,56.27 3.641,58.256 6.289,58.256 C6.951,58.256 8.275,57.925 8.937,57.594 C37.403,43.361 67.193,16.219 67.193,-17.874 C67.193,-35.086 59.249,-51.305 39.72,-51.305 M10.923,42.037 L11.916,-22.508 C12.578,-25.487 17.543,-35.086 30.783,-35.086 C42.699,-35.086 43.692,-23.832 43.692,-16.881 C43.692,12.578 32.769,24.825 10.923,42.037";
// In G clef, the central pitch of each accidental is aligned to its note line/space.
export const TREBLE_FLAT_ANCHORS=[106,88,112,94,118,100,124] as const;
export const TREBLE_SHARP_ANCHORS=[82,100,76,94,112,88,106] as const;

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
 const alterations=keyAlterations(key.fifths);
 const rootNatural=[0,2,4,5,7,9,11][rootIndex];
 const rootAlter=alterations.get(key.root)||0;
 const tonicOctave=(tonicMidi-rootNatural-rootAlter)/12-1;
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
    {showStaff&&<path d={MUSESCORE_TREBLE_CLEF_PATH} transform="translate(30 118) scale(0.116)" fill="#141923" aria-hidden="true" />}
    {showStaff&&key.fifths<0&&TREBLE_FLAT_ANCHORS.slice(0,-key.fifths).map((y,i)=><path key={'flat-'+i}
     d={MUSESCORE_FLAT_PATH} transform={`translate(${79+i*13.4} ${y}) scale(0.145)`} fill="#111827" aria-hidden="true" />)}
    {showStaff&&key.fifths>0&&TREBLE_SHARP_ANCHORS.slice(0,key.fifths).map((y,i)=><g key={'sharp-'+i}
     transform={`translate(${84+i*13.4} ${y})`} stroke="#111827" strokeLinecap="butt" fill="none" aria-hidden="true">
     <path d="M-4 -18 L-6 18 M5 -20 L3 16" strokeWidth="1.75" />
     <path d="M-10 -5 L10 -9 M-10 8 L10 4" strokeWidth="3.3" />
    </g>)}
    {notes.map((note,i)=>{
     const x=205+i*68,y=pitchY(note.writtenStep,note.writtenOctave);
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
