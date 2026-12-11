import React,{useEffect,useRef,useState} from 'react';

/** A real MusicXML engraver: unlike the old custom SVG staff it draws MusicXML notation. */
const OSMD_SCRIPT='/vendor/opensheetmusicdisplay.min.js';
type OsmdInstance={
 load:(xml:string)=>Promise<unknown>;
 render:()=>void;
 setOptions?:(options:Record<string,unknown>)=>void;
};
type OsmdConstructor=new(container:HTMLElement,options:Record<string,unknown>)=>OsmdInstance;
declare global {
 interface Window { opensheetmusicdisplay?:{OpenSheetMusicDisplay:OsmdConstructor}; }
}
let osmdLoader:Promise<OsmdConstructor>|undefined;
export function loadMusicXmlEngraver():Promise<OsmdConstructor>{
 if(window.opensheetmusicdisplay?.OpenSheetMusicDisplay)return Promise.resolve(window.opensheetmusicdisplay.OpenSheetMusicDisplay);
 if(osmdLoader)return osmdLoader;
 osmdLoader=new Promise((resolve,reject)=>{
  const existing=document.querySelector<HTMLScriptElement>('script[data-musicxml-engraver]');
  const script=existing||document.createElement('script');
  let done=false;
  const success=()=>{
   if(done)return;
   const ctor=window.opensheetmusicdisplay?.OpenSheetMusicDisplay;
   if(!ctor){failure();return;}
   done=true;clearTimeout(timeout);resolve(ctor);
  };
  const failure=()=>{
   if(done)return;
   done=true;clearTimeout(timeout);
   script.removeEventListener('load',success);
   script.removeEventListener('error',failure);
   script.remove();
   osmdLoader=undefined;
   reject(new Error('A MusicXML kottarajzoló betöltése nem sikerült. Ellenőrizd, hogy a frissítőcsomag vendor könyvtára is felkerült-e a szerverre.'));
  };
  const timeout=window.setTimeout(failure,20000);
  script.addEventListener('load',success,{once:true});
  script.addEventListener('error',failure,{once:true});
  if(!existing){
   script.src=OSMD_SCRIPT;
   script.async=true;
   script.dataset.musicxmlEngraver='true';
   document.head.appendChild(script);
  }
  if(window.opensheetmusicdisplay?.OpenSheetMusicDisplay)success();
 });
 return osmdLoader;
}

export const EngravedMusicXmlScore:React.FC<{
 xml:string;notesCount:number;activeIndex:number;
 onNoteClick:(index:number)=>void;title:string;
 silentIndices?:readonly number[];
}>=({xml,notesCount,activeIndex,onNoteClick,title,silentIndices=[]})=>{
 const hostRef=useRef<HTMLDivElement>(null);
 const [error,setError]=useState('');
 const [ready,setReady]=useState(false);
 const noteElementsRef=useRef<Element[]>([]);
 const silentKey=silentIndices.join(',');
 const silentSet=new Set(silentIndices);
 const onNoteClickRef=useRef(onNoteClick);
 onNoteClickRef.current=onNoteClick;
 useEffect(()=>{
  let alive=true;
  const host=hostRef.current;
  if(!host||!xml)return;
  host.replaceChildren();
  noteElementsRef.current=[];
  setError('');setReady(false);
  (async()=>{
   try {
    const Engine=await loadMusicXmlEngraver();
    if(!alive)return;
    const osmd=new Engine(host,{
     backend:'svg',autoResize:false,drawTitle:false,drawComposer:false,
     drawPartNames:false,drawPartAbbreviations:false,drawMeasureNumbers:false,
     renderSingleHorizontalStaffline:true,
     pageFormat:'Endless'
    });
    await osmd.load(xml);
    if(!alive)return;
    osmd.render();
    if(!alive)return;
    const svg=host.querySelector('svg');
    if(!svg)throw new Error('A MusicXML renderelése nem hozott létre SVG-kottát.');
    // A hangjegyek önálló, billentyűzettel vezérelhető gombok: az SVG nem lehet
    // role="img", mert a kép-szerep elrejti a belső interaktív elemeket.
    svg.setAttribute('role','group');
    svg.setAttribute('aria-label',title+' – MusicXML kottakép');
    const noteGroups=Array.from(host.querySelectorAll('.vf-stavenote'));
    if(noteGroups.length!==notesCount)throw new Error('A kottakép és a hangok száma eltér ('+noteGroups.length+' / '+notesCount+').');
    for(let i=0;i<noteGroups.length;i++){
     const group=noteGroups[i];
     if(silentSet.has(i)){
      group.setAttribute('role','group');
      group.setAttribute('aria-label',(i+1)+'. szünet – nincs hang');
     }else{
      group.setAttribute('role','button');
      group.setAttribute('tabindex','0');
      group.setAttribute('aria-label',(i+1)+'. kottafej meghallgatása');
      group.classList.add('musicxml-clickable-note');
      group.addEventListener('click',()=>onNoteClickRef.current(i));
      group.addEventListener('keydown',event=>{
       const key=(event as KeyboardEvent).key;
       if(key==='Enter'||key===' '){event.preventDefault();onNoteClickRef.current(i);}
      });
     }
    }
    noteElementsRef.current=noteGroups;
    setReady(true);
   }catch(err){
    if(alive)setError(err instanceof Error?err.message:String(err));
   }
  })();
  return()=>{alive=false;noteElementsRef.current=[];host.replaceChildren();};
 },[xml,notesCount,title,silentKey]);
 useEffect(()=>{
  for(let i=0;i<noteElementsRef.current.length;i++){
   noteElementsRef.current[i].classList.toggle('musicxml-note-active',i===activeIndex);
  }
 },[activeIndex,ready]);
 return <div className="relative w-full" aria-label="MusicXML-ből készített kotta">
  <style>{'.musicxml-clickable-note{cursor:pointer}.musicxml-clickable-note:focus-visible{outline:2px solid #4338ca;outline-offset:3px}.musicxml-note-active .vf-notehead path,.musicxml-note-active .vf-notehead ellipse{fill:#b45309!important;stroke:#b45309!important}.musicxml-note-active{filter:drop-shadow(0 0 2px #f59e0b)}'}</style>
  {!ready&&!error&&<p role="status" className="p-3 text-sm text-slate-600">A MusicXML kotta kirajzolása…</p>}
  {error&&<p role="alert" className="p-3 text-sm text-red-700">{error}</p>}
  <div ref={hostRef} className="musicxml-engraved-score min-h-[145px] w-full overflow-x-auto [&_svg]:max-w-full" />
 </div>;
};
