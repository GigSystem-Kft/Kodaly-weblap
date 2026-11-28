import React, { useId, useMemo, useRef, useState } from 'react';
import { notesForScore, scoreAccidentals, scoreMusicXml, scoreStaffY, SCORE_BEATS,
  type ScoreAccidental, type ScoreEvent } from '../utils/unifiedScore';

/** Shared SVG staff for semantic pitches, independent of fixed MuseScore coordinates. */
export interface UnifiedScoreProps {
  notes: readonly (string | ScoreEvent)[];
  title: string;
  labels?: readonly string[];
  activeIndex?: number;
  meter?: string;
  originalFifths?: number;
  showControls?: boolean;
  asChord?: boolean;
  scaleMode?: 'major'|'minor';
  shift?: number;
  onShiftChange?: (semitones:number)=>void;
  className?: string;
}
const css='rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800 text-xs sm:text-sm';
const sharpYs=[35,59,27,51,75,43,67],flatYs=[67,43,75,51,83,59,91];
const ledger=(y:number):number[]=>{
 const result:number[]=[];
 if(y>=115)for(let k=115;k<=y+.1;k+=16)result.push(k);
 if(y<=19)for(let k=19;k>=y-.1;k-=16)result.push(k);
 return result;
};
function save(name:string,data:string,type:string):void {
 const url=URL.createObjectURL(new Blob([data],{type}));
 const a=document.createElement('a');a.href=url;a.download=name;
 document.body.appendChild(a);a.click();a.remove();
 window.setTimeout(()=>URL.revokeObjectURL(url),2000);
}
export const UnifiedScore:React.FC<UnifiedScoreProps>=({
 notes,title,labels,activeIndex=-1,meter='4/4',originalFifths=0,
 showControls=true,asChord=false,scaleMode='major',shift,onShiftChange,className=''
})=>{
 const id=useId(),svgRef=useRef<SVGSVGElement|null>(null);
 const [ownShift,setOwnShift]=useState(0);
 const [enharmonic,setEnharmonic]=useState<ScoreAccidental>('auto');
 const [staff,setStaff]=useState(true);
 const amount=shift??ownShift;
 const update=(next:number)=>{
   const bounded=Math.min(12,Math.max(-12,next));
   if(shift===undefined)setOwnShift(bounded);
   onShiftChange?.(bounded);
 };
 const result=useMemo(()=>notesForScore(notes,amount,originalFifths,enharmonic),
   [notes,amount,originalFifths,enharmonic]);
 const {fifths}=result,pitches=result.notes;
 const signs=scoreAccidentals(pitches,fifths,meter,asChord);
 const start=102+Math.abs(fifths)*16,gap=54;
 const width=Math.max(440,start+gap*(asChord?1:pitches.length)+28);
 const ys=pitches.map(scoreStaffY);
 const offset=Math.max(0,20-Math.min(19,...ys));
 const maxY=Math.max(115,...ys),height=Math.max(184,maxY+offset+55),caption=maxY+offset+27;
 const meterParts=/^(\d+)\/(\d+)$/.exec(meter);
 const beats=meterParts?Number(meterParts[1])*4/Number(meterParts[2]):4;
 const chordYs=pitches.map(scoreStaffY);
 const chordBottom=Math.max(115,...chordYs),chordTop=Math.min(19,...chordYs);
 let accumulated=0;
 const bars:number[]=[];
 pitches.forEach((p,index)=>{
   accumulated+=SCORE_BEATS[p.value];
   if(!asChord && accumulated>=beats-.001 && index<pitches.length-1){
     bars.push(start+(index+.62)*gap);
     accumulated=0;
   }
 });
 const label=title+': '+pitches.map(p=>p.label).join(', ');
 const filename=title.toLocaleLowerCase('hu-HU').normalize('NFD')
   .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'kottapelda';
 const saveSvg=()=>{
   if(!svgRef.current)return;
   const node=svgRef.current.cloneNode(true) as SVGSVGElement;
   node.setAttribute('xmlns','http://www.w3.org/2000/svg');
   node.removeAttribute('class');node.removeAttribute('style');
   save(filename+'_'+amount+'.svg',new XMLSerializer().serializeToString(node),'image/svg+xml;charset=utf-8');
 };
 const saveXml=()=>save(filename+'_'+amount+'.musicxml',
   scoreMusicXml(notes,amount,originalFifths,enharmonic,meter,title,asChord,scaleMode),
   'application/vnd.recordare.musicxml+xml');
 return <div className={'rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 '+className}
   aria-label={'Transzponálható kottapélda: '+title}>
   {showControls&&<div className="flex flex-wrap items-center gap-2 mb-3">
     <button type="button" className={css} disabled={amount<=-12} onClick={()=>update(amount-1)}
       aria-label="Félhanggal lejjebb">−</button>
     <label htmlFor={id+'-transpose'} className="text-sm font-semibold">Transzpozíció:</label>
     <select id={id+'-transpose'} className={css} value={amount}
       onChange={event=>update(Number(event.target.value))}>
       {Array.from({length:25},(_,i)=>i-12).map(value=>
         <option key={value} value={value}>{value>0?'+':''}{value} félhang</option>)}
     </select>
     <button type="button" className={css} disabled={amount>=12} onClick={()=>update(amount+1)}
       aria-label="Félhanggal feljebb">+</button>
     <label htmlFor={id+'-enh'} className="text-sm font-semibold">Írásmód:</label>
     <select id={id+'-enh'} className={css} value={enharmonic}
       onChange={event=>setEnharmonic(event.target.value as ScoreAccidental)}>
       <option value="auto">Kvintkör szerint</option>
       <option value="sharp">Keresztes</option>
       <option value="flat">Bés</option>
     </select>
     <button type="button" className={css} onClick={()=>{update(0);setEnharmonic('auto');}}>
       Eredeti</button>
     <label className="inline-flex items-center gap-1 text-sm">
       <input type="checkbox" checked={staff} onChange={event=>setStaff(event.target.checked)}/>
       Vonalrendszer
     </label>
     <button type="button" className={css} onClick={saveSvg}>SVG mentése</button>
     <button type="button" className={css} onClick={saveXml}>MusicXML mentése</button>
   </div>}
   <div className="overflow-x-auto">
     <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg"
       viewBox={'0 0 '+width+' '+height} className="block h-auto w-full"
       style={{minWidth:Math.min(width,500),background:'#fff'}}
       role="img" aria-label={label}>
       <title>{label}</title>
       {staff&&[35,51,67,83,99].map(y=><line key={'staff'+y} x1={20}
         y1={y+offset} x2={width-14} y2={y+offset}
         stroke="#475569" strokeWidth="1.15"/>)}
       <text x="22" y={101+offset} fill="#111827" fontSize="83"
         fontFamily="'Noto Music', 'Bravura', 'Segoe UI Symbol', serif"
         aria-hidden="true">𝄞</text>
       {Array.from({length:Math.abs(fifths)},(_,i)=>{
         const sharp=fifths>0,y=(sharp?sharpYs:flatYs)[i]+offset;
         return <text key={'key'+i} x={76+i*16} y={y+8}
           fill="#111827" fontFamily="'Noto Music', 'Bravura', serif" fontSize="28"
           aria-hidden="true">{sharp?'♯':'♭'}</text>;
       })}
       {meterParts&&<g fill="#111827" textAnchor="middle" fontSize="17"
         fontWeight="bold" fontFamily="Georgia, serif" aria-hidden="true">
         <text x={start-36} y={62+offset}>{meterParts[1]}</text>
         <text x={start-36} y={85+offset}>{meterParts[2]}</text>
       </g>}
       {bars.map((x,i)=><line key={'bar'+i} x1={x} y1={35+offset}
         x2={x} y2={99+offset} stroke="#334155" strokeWidth="1.4"/>)}
       {pitches.some(p=>p.value==='tripletEighth')&&<g stroke="#475569" fill="none">
         <path d={'M'+start+' 31 V25 H'+(start+gap*(pitches.length-1))+' V31'} />
         <text x={start+gap*(pitches.length-1)/2} y="22" textAnchor="middle"
           stroke="none" fill="#334155" fontSize="16" fontWeight="bold">3</text>
       </g>}
       {pitches.map((p,index)=>{
         const x=start+(asChord?0:index*gap),y=scoreStaffY(p)+offset,on=index===activeIndex;
         const ink=on?'#b45309':'#1e293b';
         const hollow=p.value==='whole'||p.value==='half';
         const stemUp=y>=67+offset,stemX=stemUp?x+8:x-8,endY=y+(stemUp?-34:34);
         const accidental=signs[index];
         const flagCount=p.value==='sixteenth'?2:p.value==='eighth'||p.value==='tripletEighth'?1:0;
         const noteLabel=labels?.[index]??p.lyric??p.label;
         return <g key={'note'+index}>
           {staff&&ledger(scoreStaffY(p)).map((yy,j)=>
             <line key={'ledger'+j} x1={x-16} x2={x+16}
               y1={yy+offset} y2={yy+offset}
               stroke="#475569" strokeWidth="1.25"/>)}
           {accidental&&<text x={x-23} y={y+7} fontSize="25"
             fontFamily="'Noto Music', 'Bravura', serif" fill={ink}
             textAnchor="middle">{accidental}</text>}
           <ellipse cx={x} cy={y} rx={p.value==='whole'?10:8} ry="5.6"
             transform={'rotate(-18 '+x+' '+y+')'}
             fill={hollow?'#fff':ink} stroke={ink} strokeWidth={hollow?'2.2':'1'}/>
           {p.value==='dottedQuarter'&&<circle cx={x+16} cy={y-3} r="2.5" fill={ink}/>}
           {p.value!=='whole'&&(!asChord||index===0)&&<>
             <line x1={stemX} y1={asChord?chordBottom+offset:y} x2={stemX} y2={asChord?chordTop+offset-34:endY}
               stroke={ink} strokeWidth="1.9"/>
             {Array.from({length:flagCount},(_,n)=>{
               const sy=endY+(stemUp?n*12:-n*12);
               const d=stemUp?
                 'M'+stemX+' '+sy+' Q'+(stemX+22)+' '+(sy+12)+' '+(stemX+13)+' '+(sy+24):
                 'M'+stemX+' '+sy+' Q'+(stemX-22)+' '+(sy-12)+' '+(stemX-13)+' '+(sy-24);
               return <path key={'flag'+n} fill="none" stroke={ink}
                 strokeWidth="3" strokeLinecap="round" d={d}/>;
             })}
           </>}
           {on&&<circle cx={x} cy={y} r={14} fill="none"
             stroke="#f59e0b" strokeWidth="2.3"/>}
           {(!asChord||index===0)&&<text x={x} y={caption} textAnchor="middle" fontSize="12"
             fontWeight={on?'700':'400'} fill={on?'#92400e':'#334155'}>
             {asChord?pitches.map(q=>q.label).join('–'):noteLabel}
           </text>}
         </g>;
       })}
     </svg>
   </div>
   {showControls&&<p className="text-xs text-slate-600 mt-2" role="status">
     {amount===0?'Eredeti hangnem':(amount>0?'+':'')+amount+' félhang'} · előjegyzés:
     {' '}{fifths===0?'nincs':Math.abs(fifths)+' '+(fifths>0?'kereszt':'bé')} ·
     {' '}kezdőhang: {pitches[0]?.label??'–'}. A kottakép a lejegyzett hangadatból készül.
   </p>}
 </div>;
};
