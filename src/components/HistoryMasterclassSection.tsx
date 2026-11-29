import React,{useState} from 'react';
import {BookOpen, Headphones} from 'lucide-react';
import {MUSIC_HISTORY_MASTERCLASS} from '../data/musicHistoryMasterclass';
import {HistoryComparisonAudio} from './HistoryComparisonAudio';
import {MUSIC_HISTORY} from '../data/musicHistory';

/** Additional first-party teaching content, adjacent to the existing
 * source-critical 16-page note, textbook links and real-work recordings.
 */
export const HistoryMasterclassSection:React.FC<{periodId:string}>=({periodId})=>{
 const unit=MUSIC_HISTORY_MASTERCLASS.find(item=>item.periodId===periodId);
 const period=MUSIC_HISTORY.find(item=>item.id===periodId);
 const [showAnswer,setShowAnswer]=useState(false);
 if(!unit)return null;
 return <section className="mt-7 mb-9 rounded-2xl border border-sky-200 bg-sky-50/20 p-5 md:p-6"
   aria-label="Részletes zenetörténeti elemzés és zenepedagógiai óravázlat">
  <p className="text-xs font-semibold tracking-wider uppercase text-indigo-700 mb-2">
   Részletes tananyag · Egyetemi és iskolai alkalmazás
  </p>
  <h4 className="font-serif-cormorant font-semibold text-2xl md:text-3xl mb-3">Zenetörténeti elemzés és hangzó műhely</h4>
  <p className="text-sm md:text-base font-medium text-slate-900 mb-5">{unit.thesis}</p>
  {unit.interpretation.map((paragraph,index)=><p key={index}
    className="text-sm md:text-base text-slate-700 leading-relaxed mb-4">{paragraph}</p>)}
  <aside className="border-l-4 border-amber-400 bg-amber-50/70 p-3 md:p-4 mb-6">
   <h5 className="font-semibold text-sm text-amber-950 mb-1">Forráskritikai megjegyzés</h5>
   <p className="text-sm text-amber-950 leading-relaxed">{unit.sourceCriticism}</p>
  </aside>
  <HistoryComparisonAudio periodId={periodId}/>
  {!!period?.listening?.length&&<div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 md:p-5">
   <h5 className="font-bold text-base mb-2">Valódi zenetörténeti művek – külső hallgatási források</h5>
   <p className="text-xs text-slate-700 mb-3">Ezek a hivatkozások az eredeti zeneművek előadásaihoz vagy az előadások keresőjéhez vezetnek. A fenti saját hangmodellektől eltérő, valódi műhallgatási feladatok; a külső lejátszás a szolgáltatótól függ.</p>
   <div className="space-y-3">
    {period.listening.map(item=><article key={item.url} className="bg-white rounded-lg border border-emerald-100 p-3">
     <a className="font-semibold text-sm text-indigo-700 hover:underline" href={item.url}
       target="_blank" rel="noopener noreferrer">{item.title} {item.kind==='search'?'· előadások keresése':'· műfelvétel megnyitása'}</a>
     <p className="text-xs text-slate-700 mt-1"><strong>Hallgatási szempont:</strong> {item.focus}</p>
    </article>)}
   </div>
  </div>}
  <div className="border border-indigo-100 bg-white rounded-xl p-4 md:p-5 mb-6">
   <h5 className="font-bold text-base flex items-center gap-2"><Headphones size={18} className="text-indigo-700"/> Irányított összehasonlító zenehallgatás</h5>
   <p className="text-sm mt-2 text-slate-700">{unit.listening.instruction}</p>
   <p className="text-sm mt-2"><strong>Hallható különbség:</strong> {unit.listening.comparison}</p>
   <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-2 mt-3">
    {unit.listening.questions.map((q,i)=><li key={i}>{q}</li>)}
   </ol>
   <button type="button" className="text-sm text-indigo-700 mt-4 font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2"
     aria-expanded={showAnswer} onClick={()=>setShowAnswer(x=>!x)}>
     {showAnswer?'Mintaválasz elrejtése':'Mintaválasz megtekintése'}
   </button>
   {showAnswer&&<p className="mt-3 rounded-lg bg-indigo-50/60 p-3 text-sm text-slate-800">{unit.listening.answer}</p>}
  </div>
  <div className="border border-slate-200 bg-white rounded-xl p-4 md:p-5">
   <h5 className="font-bold text-base mb-2">Kipróbálható tanítási forgatókönyv</h5>
   <p className="text-xs text-slate-700 mb-2"><strong>Korosztály:</strong> {unit.classroom.audience} · <strong>Időkeret:</strong> {unit.classroom.duration}</p>
   <p className="text-sm text-slate-900 mb-5"><strong>Fejlesztési cél:</strong> {unit.classroom.objective}</p>
   <ol className="space-y-4">
    {unit.classroom.phases.map((step,i)=><li key={i} className="border-l-2 border-indigo-300 pl-4">
     <p className="font-semibold text-sm text-indigo-900">{step.heading}</p>
     <p className="text-sm text-slate-700 mt-1">{step.task}</p>
     <p className="text-xs text-slate-600 mt-1"><strong>Megfigyelhető eredmény:</strong> {step.observe}</p>
    </li>)}
   </ol>
  </div>
  <div className="grid md:grid-cols-2 gap-4 mt-4">
   <div className="rounded-xl border border-slate-200 p-4 bg-white">
    <h5 className="font-bold text-sm mb-2">Differenciálási lehetőségek</h5>
    <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
     {unit.classroom.differentiation.map((item,i)=><li key={i}>{item}</li>)}
    </ul>
   </div>
   <div className="rounded-xl border border-slate-200 p-4 bg-white">
    <h5 className="font-bold text-sm mb-2">Értékelési szempontok</h5>
    <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
     {unit.classroom.evidence.map((item,i)=><li key={i}>{item}</li>)}
    </ul>
   </div>
  </div>
  <p className="mt-5 text-xs text-slate-600 leading-relaxed flex items-start gap-2">
   <BookOpen size={16} className="shrink-0 mt-0.5"/>
   <span>
    <strong>Tananyagbázis:</strong> „A zene története” – korábban átadott 16 oldalas jegyzet,
    {unit.sourcePages.map(n=>' '+n+'.').join(',')} PDF-oldal;
    a forráskritikai értelmezés és a hangmodellek saját szerkesztésűek.
    A korszak eredeti műveihez a fejezet további műhallgatási linkjeit használd.
   </span>
  </p>
 </section>;
};
