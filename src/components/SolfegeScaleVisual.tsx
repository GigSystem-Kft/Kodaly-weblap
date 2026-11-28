import React,{useEffect,useRef,useState} from 'react';
import {playChromaticSequence,stopEarTrainingInterval} from '../utils/audio';
import {C_MAJOR_SCALE_NOTES} from '../utils/noteNotation';
import { UnifiedScore } from './UnifiedScore';
import { notesForScore } from '../utils/unifiedScore';

const SOLFEGE=['dó','ré','mi','fá','szó','lá','ti','dó′'] as const;

export const SolfegeScaleVisual:React.FC=()=>{
 const [active,setActive]=useState(-1);
 const [transpose,setTranspose]=useState(0);
 const sounding=notesForScore(C_MAJOR_SCALE_NOTES,transpose).notes;
 const [playing,setPlaying]=useState(false);
 const timer=useRef<ReturnType<typeof setInterval>|null>(null);
 const clear=()=>{if(timer.current!==null){clearInterval(timer.current);timer.current=null;}};
 const stop=()=>{clear();stopEarTrainingInterval();setPlaying(false);setActive(-1);};
 useEffect(()=>()=>{clear();stopEarTrainingInterval();},[]);
 const play=(index?:number)=>{
  stop();
  try{
   const one=index!==undefined;
   const audio=playChromaticSequence(one?[sounding[index].audio]:sounding.map(p=>p.audio),60);
   const started=performance.now();
   setPlaying(true);
   setActive(one?index:0);
   timer.current=setInterval(()=>{
    const elapsed=performance.now()-started;
    if(elapsed>=audio.durationMs){stop();return;}
    if(!one)setActive(Math.min(7,Math.floor(elapsed/1000)));
   },35);
  }catch(error){console.error('Szolmizációs hangsor lejátszása:',error);stop();}
 };
 return <section className="mt-7 rounded-2xl border border-indigo-200 bg-white p-5 md:p-7" aria-label="Relatív szolmizáció, dó–dó hangzó skála">
  <h4 className="font-serif-cormorant text-2xl font-semibold mb-2">Dó–dó′: hallgasd és énekeld!</h4>
  <p className="text-sm text-slate-700 mb-4">A C-dúr példán <strong>dó–ré–mi–fá–szó–lá–ti–dó′</strong> szólal meg, minden hang negyedértékben, <strong>60 BPM</strong> mellett. A megszólaló hang kiemelkedik, külön is meghallgatható.</p>
  <div className="flex gap-2 flex-wrap mb-4">
   <button type="button" onClick={()=>play()} className="bg-indigo-700 hover:bg-indigo-600 text-white rounded-lg px-4 py-3 font-semibold text-sm">{playing?'Újraindítás':'Dó–dó′ hangsor lejátszása'}</button>
   {playing&&<button type="button" onClick={stop} className="border border-slate-400 rounded-lg px-4 py-3 text-sm">Leállítás</button>}
  </div>
  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 mb-4" role="group" aria-label="Szolmizációs hangok">
   {C_MAJOR_SCALE_NOTES.map((note,i)=><button type="button" key={note} onClick={()=>play(i)}
    aria-pressed={active===i} aria-label={SOLFEGE[i]+' hang meghallgatása'}
    className={`border rounded-lg px-1 py-3 flex flex-col items-center justify-center gap-1 text-xs sm:text-sm font-semibold transition-colors ${active===i?'bg-indigo-600 text-white border-indigo-700':'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100'}`}>
    <span>{SOLFEGE[i]}</span><span className="text-xs opacity-80">{sounding[i].label}</span>
   </button>)}
  </div>
  <UnifiedScore notes={C_MAJOR_SCALE_NOTES} labels={SOLFEGE}
    title="Szolmizációs hangsor" shift={transpose}
    onShiftChange={next=>{stop();setTranspose(next);}} activeIndex={active} />
  <p role="status" className="text-sm text-indigo-800 mt-3 font-semibold">{active>=0?`Most szól: ${SOLFEGE[active]} (${sounding[active].label})`:'Indítsd a hangsor lejátszását, vagy kattints egy hangra!'}</p>
  <p className="text-xs text-slate-600 mt-2">A C′ az első alsó pótvonalon áll; a dó a relatív szolmizációban más hangmagasságra is áthelyezhető.</p>
 </section>;
};
