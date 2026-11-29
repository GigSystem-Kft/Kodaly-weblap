import React,{useEffect,useState} from 'react';
import {Headphones,Play,Square} from 'lucide-react';
import {historySoundPairs,type HistoryAudioExample} from '../data/musicHistoryAudioAdvanced';

/**
 * One global audio channel for the historical comparison lab.
 * Every note is created here in the user's browser; no copyrighted
 * recording, MIDI blob or external audio service is requested.
 */
let currentAudio:AudioContext|null=null;
let currentSound:string|null=null;
const subscribers=new Set<()=>void>();
const emit=()=>{for(const callback of subscribers)callback();};
export function stopHistoryComparisonAudio(){
 const context=currentAudio;currentAudio=null;currentSound=null;
 if(context)void context.close().catch(()=>{});
 emit();
}
export async function playHistoryComparisonAudio(example:HistoryAudioExample):Promise<void>{
 stopHistoryComparisonAudio();
 if(typeof window==='undefined'||typeof window.AudioContext==='undefined')return;
 // Also stop the older, single-tone historical model when switching samples.
 window.dispatchEvent(new CustomEvent('history-sound-change',{detail:{origin:'comparison'}}));
 const ctx=new window.AudioContext();
 currentAudio=ctx;currentSound=example.id;emit();
 try{
  await ctx.resume();
  if(currentAudio!==ctx)return;
  const master=ctx.createGain();
  master.gain.value=.60;
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-16;limiter.knee.value=20;limiter.ratio.value=8;
  limiter.attack.value=.005;limiter.release.value=.15;
  master.connect(limiter);limiter.connect(ctx.destination);
  const quarter=60/example.bpm,start=ctx.currentTime+.065;
  let endTime=start;
  for(const [midi,beat,length,voice,accent] of example.notes){
   const when=start+beat*quarter;
   const until=when+length*quarter;
   const oscillator=ctx.createOscillator(), envelope=ctx.createGain();
   oscillator.type=example.waves[voice]??'sine';
   oscillator.frequency.setValueAtTime(440*Math.pow(2,(midi-69)/12),when);
   const maxGain=.11*(accent??.75)/Math.sqrt(example.waves.length);
   const attack=Math.min(.025,(until-when)*.16);
   const release=Math.min(.11,(until-when)*.3);
   envelope.gain.setValueAtTime(.0001,when);
   envelope.gain.linearRampToValueAtTime(maxGain,when+attack);
   envelope.gain.setValueAtTime(maxGain,Math.max(when+attack,until-release));
   envelope.gain.exponentialRampToValueAtTime(.0001,until);
   oscillator.connect(envelope);envelope.connect(master);
   oscillator.start(when);oscillator.stop(until+.015);
   endTime=Math.max(endTime,until);
  }
  // Release the player only after all voices have finished.
  const terminator=ctx.createOscillator(),silent=ctx.createGain();
  silent.gain.value=0;terminator.connect(silent);silent.connect(master);
  terminator.start(endTime+.08);terminator.stop(endTime+.10);
  terminator.onended=()=>{if(currentAudio===ctx)stopHistoryComparisonAudio();};
 }catch{
  if(currentAudio===ctx)stopHistoryComparisonAudio();
 }
}

export const HistoryComparisonAudio:React.FC<{periodId:string}>=({periodId})=>{
 const samples=historySoundPairs(periodId);
 const [active,setActive]=useState<string|null>(currentSound);
 const [supported,setSupported]=useState(true);
 useEffect(()=>{
  if(typeof window!=='undefined')setSupported(typeof window.AudioContext!=='undefined');
  const update=()=>setActive(currentSound);
  subscribers.add(update);
  const change=(e:Event)=>{
   if((e as CustomEvent<{origin:string}>).detail?.origin==='legacy')stopHistoryComparisonAudio();
  };
  window.addEventListener('history-sound-change',change);
  return ()=>{
   subscribers.delete(update);
   window.removeEventListener('history-sound-change',change);
   if(samples.some(s=>s.id===currentSound))stopHistoryComparisonAudio();
  };
 },[periodId]);
 if(samples.length===0)return null;
 return <section className="mb-6 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 md:p-5"
  aria-label="Korszakhoz kapcsolódó összehasonlítható hangzó példák">
  <div className="flex items-start gap-3 mb-4">
   <Headphones size={23} className="shrink-0 text-indigo-700 mt-0.5"/>
   <div>
    <h5 className="font-bold text-lg">Két összehasonlítható hangzó példa</h5>
    <p className="text-sm text-slate-700 mt-1">
     Saját készítésű, rövid, eredeti hangmodellek. Nem történeti művek,
     nem korhű hangszerek és nem eredeti művek részletei.
    </p>
   </div>
  </div>
  <div className="grid md:grid-cols-2 gap-3">
   {samples.map((sample,index)=>{
    const playing=active===sample.id;
    return <article key={sample.id} className="rounded-xl border border-sky-100 bg-white p-4">
     <p className="text-xs font-medium text-indigo-700 mb-1">Hangmodell {index+1} / 2</p>
     <h6 className="font-semibold text-sm text-slate-900">{sample.title}</h6>
     <p className="text-xs text-slate-700 mt-2">{sample.learningPoint}</p>
     <p className="text-xs text-slate-700 mt-2"><strong>Hallgatáskor:</strong> {sample.listenFor}</p>
     <button type="button" disabled={!supported}
      aria-label={playing?sample.title+' leállítása':sample.title+' lejátszása'}
      aria-pressed={playing}
      onClick={()=>playing?stopHistoryComparisonAudio():void playHistoryComparisonAudio(sample)}
      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">
      {playing?<Square size={15}/>:<Play size={15}/>}
      {playing?'Leállítás':'Meghallgatás'}
     </button>
    </article>;
   })}
  </div>
  {!supported&&<p role="status" className="text-sm mt-3 text-amber-900">A böngésződ nem támogatja a helyi hanggenerálást; használd a fejezet külső műhallgatási hivatkozásait.</p>}
  <p className="text-xs text-slate-600 mt-4">
   A/B összehasonlításhoz hallgasd meg előbb az A, majd a B változatot.
   A hangerőt az eszközödön állíthatod. A kiválasztás nem ment eredményt és nem gyűjt hallgatási adatot.
  </p>
 </section>;
};
