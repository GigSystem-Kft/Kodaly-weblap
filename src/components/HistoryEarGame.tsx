import React,{useEffect,useRef,useState} from 'react';
import {Headphones,Play,RotateCcw} from 'lucide-react';
import {MUSIC_HISTORY} from '../data/musicHistory';
import {historySoundPairs,type HistoryAudioExample} from '../data/musicHistoryAudioAdvanced';
import {MUSIC_HISTORY_MASTERCLASS} from '../data/musicHistoryMasterclass';
import {playHistoryComparisonAudio,stopHistoryComparisonAudio} from './HistoryComparisonAudio';

/** Seven eras, one secret A/B sound per era; no third-party recordings,
 * no marking of formal achievements and no extra XP accounting.
 */
export const HISTORY_EAR_CHOICES:Record<string,readonly [string,string]>={
 kezdetek:['Egyszólamú dallam','Dallam külön kísérő réteggel'],
 kozepkor:['Egyszólamú modális fordulat','Párhuzamos kétszólamú hangzás'],
 reneszansz:['Együtt váltó akkordok','Késleltetett, imitációs belépések'],
 barokk:['Hangmagasságban lépcsőző szekvencia','Felső dallam alatt mozgó basszus'],
 klasszika:['Lezáruló kérdés–felelet frázis','Rövid motívum átalakított visszatérése'],
 romantika:['Nagyívű, lírai dallam','Félhanglépésekből épülő kromatikus fordulat'],
 huszadik:['7/8-os 2+2+3-as akcentuscsoport','Ismétlődő basszusosztinátó']
};
interface RoundTask {periodId:string;variant:0|1;sample:HistoryAudioExample;}
export const makeHistoryEarRound=():RoundTask[]=>{
 const rounds=MUSIC_HISTORY.map(period=>{
  const pair=historySoundPairs(period.id);
  const variant=(Math.random()<.5?0:1) as 0|1;
  return{periodId:period.id,variant,sample:pair[variant]};
 });
 for(let i=rounds.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [rounds[i],rounds[j]]=[rounds[j],rounds[i]];
 }
 return rounds;
};
export const HistoryEarGame:React.FC=()=>{
 const [round,setRound]=useState(makeHistoryEarRound);
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState<number|null>(null);
 const [correct,setCorrect]=useState(0);
 const answeredRef=useRef(false);
 const [supported,setSupported]=useState(true);
 const current=round[Math.min(index,round.length-1)];
 const period=MUSIC_HISTORY.find(p=>p.id===current.periodId);
 const classUnit=MUSIC_HISTORY_MASTERCLASS.find(p=>p.periodId===current.periodId);
 const choices=HISTORY_EAR_CHOICES[current.periodId];
 useEffect(()=>{
  if(typeof window!=='undefined')setSupported(typeof window.AudioContext!=='undefined');
  return ()=>stopHistoryComparisonAudio();
 },[]);
 const choose=(option:number)=>{
  if(answeredRef.current)return;
  answeredRef.current=true;
  setAnswer(option);
  if(option===current.variant)setCorrect(x=>x+1);
 };
 const advance=()=>{
  if(!answeredRef.current)return;
  stopHistoryComparisonAudio();
  answeredRef.current=false;
  setAnswer(null);
  setIndex(x=>Math.min(x+1,round.length));
 };
 const restart=()=>{
  stopHistoryComparisonAudio();
  answeredRef.current=false;setAnswer(null);setCorrect(0);setIndex(0);
  setRound(makeHistoryEarRound());
 };
 if(index===round.length)return <section aria-label="Zenetörténeti hangzásfelismerő játék"
  className="max-w-3xl mx-auto mt-6 rounded-2xl bg-slate-900 p-6 text-white text-center">
  <h2 className="text-2xl font-bold mb-3">Zenetörténeti hangzásnyomozó – kész!</h2>
  <p className="text-lg mb-3">{correct} / {round.length} helyes felismerés</p>
  <p className="text-sm text-slate-200 mb-5">
   {correct===round.length?'Hibátlan hallgatási kör!':'Hallgasd újra a korszakok A/B hangmodelljeit, és próbálkozz másik kevert körrel.'}
  </p>
  <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white">
   <RotateCcw size={17}/> Új hangzásnyomozó kör
  </button>
  <p className="text-xs text-slate-300 mt-4">Ez gyakorlási önellenőrzés: az eredmény nem jegy, nem mentődik a profilba, és nem ad XP-t.</p>
 </section>;
 return <section aria-label="Zenetörténeti hangzásfelismerő játék"
  className="max-w-3xl mx-auto mt-6 px-4 sm:px-7 py-7 text-slate-900">
  <header className="text-center mb-5">
   <p className="uppercase text-indigo-700 text-xs tracking-wider font-bold mb-1">Hallás · zenetörténeti hangzásnyomozó</p>
   <h2 className="font-bold text-2xl sm:text-3xl">Találd ki, melyik zenei jelenséget hallod!</h2>
   <p className="text-sm text-slate-600 mt-2">Hét korszak, hét véletlen A/B hangminta. Hallgasd meg, majd válaszolj!</p>
  </header>
  <div className="rounded-2xl border border-sky-200 bg-white p-5 md:p-7">
   <div className="flex items-center justify-between gap-2 mb-4 text-sm">
    <strong className="text-indigo-700">Kihívás {index+1} / {round.length}</strong>
    <span className="text-slate-700">Helyes: {correct}</span>
   </div>
   <p className="text-slate-800 font-semibold mb-2">{period?.name} · Mit mutat be a hangzó részlet?</p>
   <button type="button"
     onClick={()=>void playHistoryComparisonAudio(current.sample)} disabled={!supported}
     aria-label="Zenetörténeti titkos hangminta lejátszása"
     className="flex items-center justify-center gap-2 mx-auto my-6 rounded-xl bg-indigo-700 text-white px-6 py-4 font-bold text-sm hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:opacity-50">
    <Headphones size={20}/><Play size={17}/> Hangminta meghallgatása
   </button>
   {!supported&&<p role="status" className="text-sm text-rose-800">Ebben a böngészőben nem érhető el a WebAudio hanggenerálás.</p>}
   <div className="grid gap-3 md:grid-cols-2" role="group" aria-label="Hallás alapján választható zenei jelenségek">
    {choices.map((label,i)=>{
     let color='bg-slate-50 text-slate-900 border-slate-300 hover:bg-indigo-50';
     if(answer!==null){
      color=i===current.variant?'bg-emerald-100 border-emerald-600 text-emerald-950':
       i===answer?'bg-rose-100 border-rose-500 text-rose-950':'bg-slate-50 border-slate-200 text-slate-500';
     }
     return <button type="button" key={label} disabled={answer!==null||!supported}
      onClick={()=>choose(i)}
      className={'text-left border rounded-xl p-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700 '+color}>
      {label}
     </button>;
    })}
   </div>
   {answer!==null&&<div role="status" aria-live="polite" className="mt-5 border-t border-slate-200 pt-5">
    <p className={'font-bold '+(answer===current.variant?'text-emerald-800':'text-rose-800')}>
     {answer===current.variant?'Helyes hallási felismerés!':'Ez most nem talált. A helyes válasz: '+choices[current.variant]}
    </p>
    <p className="text-sm text-slate-700 mt-2">{classUnit?.listening.answer}</p>
    <p className="text-xs text-slate-600 mt-2">A hangminta önálló, oktatási célú hanggenerálás, nem eredeti történeti zeneműrészlet.</p>
    <button type="button" onClick={advance} className="mt-4 rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white text-sm">
     {index===round.length-1?'Eredmény megtekintése':'Következő korszak'}
    </button>
   </div>}
  </div>
 </section>;
};
