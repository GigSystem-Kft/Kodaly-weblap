import React,{useEffect,useRef,useState} from 'react';
import {COLLECTION_EXAMPLES,type CollectionLesson} from '../data/collectionLessonExamples';
import {playChromaticSequence,stopEarTrainingInterval} from '../utils/audio';
import {TREBLE_STAFF_LINES,FIRST_LEDGER_LINE_Y,trebleStaffY} from '../utils/trebleStaff';
import {hungarianOctaveName} from '../utils/noteNotation';
import {MUSESCORE_TREBLE_CLEF_PATH} from './SolfegeScaleVisual';

const HELP:Record<CollectionLesson,string>={
 'ton-hangkeszlet':'A hangkészletet a dallamban előforduló különböző hangok adják. A biton, triton, tetraton és pentaton példák az itt megadott szolmizációs készleteket járják be.',
 'chord-hangkeszlet':'Itt egymás mellett álló diatonikus fokokat hallasz. Figyeld meg a bichord, trichord, pentachord és hexachord hangjainak számát és hangközrendjét.',
 'pentaton-gyakorlat':'Minden motívum ugyanazt az öt különböző hangot használja (dó, ré, mi, szó, lá), mégis eltérő dallam alakul ki.'
};
export const COLLECTION_MUSICXML_FILES:Record<string,string>={
 biton:'biton.xml',triton:'triton.xml',tetraton:'tetraton.xml',pentaton:'pentaton.xml',
 bichord:'bichord.xml',trichord:'trichord.xml',pentachord:'pentachord.xml',hexachord:'hexachord.xml',
 'penta-felfele':'emelkedopentaton.xml','penta-lefele':'ereszkedopentaton.xml',
 'penta-ugras':'ugrasospentaton.xml','penta-hullam':'hullamzopentaton.xml',
 'penta-felelet':'kerdespentaton.xml'
};
type FixedNote={pitch:string;duration:number;stem:'up'|'down'};
/** Read notes, durations and stem direction from each fixed-pitch MusicXML exercise. */
export function parseCollectionMusicXml(xml:string):FixedNote[]{
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror'))throw new Error('Érvénytelen MusicXML.');
 const measure=doc.querySelector('score-partwise part measure');
 if(!measure)throw new Error('A MusicXML nem tartalmaz ütemet.');
 const divisions=Number(measure.querySelector('attributes divisions')?.textContent||'1');
 if(!Number.isFinite(divisions)||divisions<=0)throw new Error('Hibás MusicXML osztás.');
 const notes=Array.from(measure.children).filter(el=>el.tagName==='note').map(el=>{
  const pitch=el.querySelector('pitch');
  if(!pitch||el.querySelector('rest'))throw new Error('A fix gyakorlathoz egyenként megszólaló hangok szükségesek.');
  const rawStep=pitch.querySelector('step')?.textContent?.trim()||'';
  const step=rawStep==='B'?'H':rawStep;
  const alter=Number(pitch.querySelector('alter')?.textContent||0);
  const octave=Number(pitch.querySelector('octave')?.textContent);
  const duration=Number(el.querySelector('duration')?.textContent||'0')/divisions;
  const stem=el.querySelector('stem')?.textContent?.trim()==='down'?'down' as const:'up' as const;
  if(!/^[A-H]$/.test(step)||!Number.isInteger(alter)||!Number.isInteger(octave)||!Number.isFinite(duration)||duration<=0)
   throw new Error('Érvénytelen kottahang vagy ritmusérték.');
  if(alter!==0)throw new Error('Ez a gyakorlat csak a megadott módosítás nélküli törzshangokat használja.');
  return {pitch:step+octave,duration,stem};
 });
 if(!notes.length||notes.length>24)throw new Error('A MusicXML hangjainak száma nem megfelelő.');
 return notes;
}
export const CollectionLessonVisual:React.FC<{lessonId:CollectionLesson}>=({lessonId})=>{
 const examples=COLLECTION_EXAMPLES[lessonId];
 const [selected,setSelected]=useState(0);
 const [active,setActive]=useState(-1);
 const [playing,setPlaying]=useState(false);
 const [notes,setNotes]=useState<FixedNote[]>([]);
 const [loadError,setLoadError]=useState('');
 const clock=useRef<ReturnType<typeof setInterval>|null>(null);
 const example=examples[selected];
 const stop=()=>{
  if(clock.current!==null){clearInterval(clock.current);clock.current=null;}
  stopEarTrainingInterval();
  setActive(-1);setPlaying(false);
 };
 useEffect(()=>()=>{if(clock.current!==null)clearInterval(clock.current);stopEarTrainingInterval();},[]);
 useEffect(()=>{stop();setSelected(0);},[lessonId]);
 useEffect(()=>{
  let cancelled=false;
  stop();setNotes([]);setLoadError('');
  const file=COLLECTION_MUSICXML_FILES[example.id];
  if(!file){setLoadError('Hiányzik az ehhez a gyakorlathoz rendelt MusicXML.');return;}
  fetch('/notation/hangkeszletek/'+file)
   .then(response=>{if(!response.ok)throw new Error('Nem tölthető be a kotta: '+file);return response.text();})
   .then(xml=>{const parsed=parseCollectionMusicXml(xml);
    // The sound buttons and notation must both be driven from the SAME uploaded score.
    if(!cancelled)setNotes(parsed);
   })
   .catch(error=>{if(!cancelled)setLoadError(error instanceof Error?error.message:String(error));});
  return()=>{cancelled=true;};
 },[example.id]);
 const totalSeconds=notes.reduce((sum,n)=>sum+n.duration,0);
 const noteNames=notes.map(n=>n.pitch);
 const play=(noteIndex?:number)=>{
  if(!notes.length)return;
  stop();
  try {
   const single=noteIndex!==undefined;
   const playback=playChromaticSequence(single?[notes[noteIndex].pitch]:noteNames,60);
   const begun=performance.now();
   setActive(single?noteIndex:0);
   setPlaying(true);
   clock.current=setInterval(()=>{
    const elapsed=performance.now()-begun;
    if(elapsed>=playback.durationMs){stop();return;}
    if(!single){
     let sum=0;
     const index=notes.findIndex(note=>{sum+=note.duration*1000;return elapsed<sum;});
     setActive(index<0?notes.length-1:index);
    }
   },35);
  }catch(err){console.error('Hangkészlet lejátszási hiba:',err);stop();}
 };
 const width=Math.max(565,125+notes.length*57);
 return <section className="mt-7 rounded-2xl border border-indigo-200 bg-white p-5 md:p-7" aria-label="MusicXML hangkészlet gyakorlatok kottával és hanggal">
  <h4 className="font-serif-cormorant text-2xl font-semibold mb-2">Próbáld ki, hallgasd meg és kövesd a kottát!</h4>
  <p className="text-sm text-slate-700 mb-4">{HELP[lessonId]} Minden hang <strong>negyedértékben, 60 BPM</strong> mellett szólal meg, a megszólaló kottafej és hanggomb együtt emelkedik ki.</p>
  <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Hangkészlet és dallamminta kiválasztása">
   {examples.map((item,index)=><button type="button" key={item.id} aria-pressed={selected===index}
    onClick={()=>{stop();setSelected(index);}}
    className={`rounded-xl border px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-4 focus-visible:outline-indigo-300 ${selected===index?'bg-indigo-700 text-white border-indigo-700':'bg-white text-slate-800 border-slate-300 hover:bg-indigo-50'}`}>{item.title}</button>)}
  </div>
  <p className="font-bold text-indigo-800 text-base mb-1">{example.solfege}</p>
  <p className="text-sm text-slate-700 mb-3">{example.description}</p>
  <p className="text-xs font-semibold text-slate-600 mb-3">{notes.length?new Set(noteNames).size:example.pitchCount} különböző hang · {notes.length} megszólalás · {totalSeconds} másodperc</p>
  {loadError&&<p role="alert" className="text-red-700 text-sm mb-3">{loadError}</p>}
  {!loadError&&!notes.length&&<p role="status" className="text-slate-600 text-sm mb-3">MusicXML kotta betöltése…</p>}
  {!!notes.length&&<>
   <div className="overflow-x-auto border border-indigo-100 bg-indigo-50 rounded-xl p-2 mb-4">
    <svg viewBox={`0 0 ${width} 175`} style={{minWidth:Math.min(width,530)}} className="w-full h-auto" role="img"
      aria-label={`MusicXML violinkulcsos kotta, ${example.title}: ${noteNames.map(hungarianOctaveName).join(', ')}`}>
      {TREBLE_STAFF_LINES.map(y=><line key={y} x1="30" y1={y} x2={width-20} y2={y} stroke="#64748b" strokeWidth="1.2"/>)}
      <path d={MUSESCORE_TREBLE_CLEF_PATH} transform="translate(36 83) scale(0.116)" fill="#334155" aria-hidden="true"/>
      {notes.map((note,index)=>{
        const x=105+index*57,y=trebleStaffY(note.pitch);
        const on=index===active;
        const ink=on?'#b45309':'#4338ca';
        const down=note.stem==='down';
        return <g key={index} role="button" tabIndex={0} aria-label={hungarianOctaveName(note.pitch)+' hang meghallgatása'}
         className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-700"
         onClick={()=>play(index)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play(index);}}}>
         {note.pitch==='C4'&&<line x1={x-15} y1={FIRST_LEDGER_LINE_Y} x2={x+15} y2={FIRST_LEDGER_LINE_Y} stroke="#64748b" strokeWidth="1.4"/>}
         <ellipse cx={x} cy={y} rx="8" ry="5.5" transform={`rotate(-18 ${x} ${y})`} fill={ink}/>
         <line x1={down?x-7:x+7} y1={y} x2={down?x-7:x+7} y2={down?y+29:y-29} stroke={ink} strokeWidth="1.8"/>
         <text x={x} y="145" textAnchor="middle" fontSize="12" fontWeight={on?'700':'400'} fill={on?'#92400e':'#312e81'}>{hungarianOctaveName(note.pitch)}</text>
         {on&&<circle cx={x} cy={y} r="13" fill="none" stroke="#f59e0b" strokeWidth="2.5"/>}
        </g>;
      })}
    </svg>
   </div>
   <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Dallamhangok egyéni meghallgatása">
    {notes.map((note,index)=><button type="button" key={index} onClick={()=>play(index)}
     aria-pressed={active===index} aria-label={`${index+1}. hang: ${hungarianOctaveName(note.pitch)} meghallgatása`}
     className={`rounded-lg border px-3 py-2 text-sm font-semibold ${active===index?'bg-amber-300 text-amber-950 border-amber-600':'bg-slate-50 text-indigo-900 border-slate-200 hover:bg-indigo-50'}`}>{hungarianOctaveName(note.pitch)}</button>)}
   </div>
  </>}
  <div className="flex flex-wrap gap-2">
   <button type="button" disabled={!notes.length} onClick={()=>play()} className="rounded-lg bg-indigo-700 disabled:opacity-50 text-white px-5 py-3 text-sm font-semibold">{playing?'Újraindítás':'Dallam meghallgatása'}</button>
   {playing&&<button type="button" onClick={stop} className="rounded-lg border border-slate-400 px-5 py-3 text-sm font-semibold">Leállítás</button>}
  </div>
  <p className="text-xs text-slate-600 mt-3" role="status">{active>=0?`Most szól: ${hungarianOctaveName(notes[active].pitch)}`:'Válassz mintát, és indítsd el a lejátszást.'}</p>
  <p className="text-xs text-slate-500 mt-2">A hangzó példák saját, oktatási célú motívumok; a népdalcímek nem azonosítják az itt megszólaló dallamokat. A hangmagasságokat a fix MusicXML-fájlok határozzák meg; a C′ az első alsó pótvonalon áll.</p>
 </section>;
};
