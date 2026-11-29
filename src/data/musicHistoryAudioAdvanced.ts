/**
 * 14 EREDETI oktatási hangmodell, két összehasonlítható példa minden
 * zenetörténeti korszakhoz. Kizárólag itt szerkesztett hangmagasságokat,
 * időtartamokat és rétegeket tartalmaz: nem másol szerzői művet,
 * előadásfelvételt vagy régészeti dallamrekonstrukciót.
 *
 * A MIDI-szerű hangszámok az egyszerű böngészős hanggenerátort vezérlik.
 */
export type HistoryWave='sine'|'triangle'|'square'|'sawtooth';
/** [MIDI hangmagasság, kezdő negyedütés, hossza negyedütésben, szólam indexe, dinamikai szorzó] */
export type HistoryNote=readonly [number,number,number,number,number?];
export interface HistoryAudioExample {
 id:string;
 periodId:string;
 title:string;
 learningPoint:string;
 listenFor:string;
 bpm:number;
 waves:readonly HistoryWave[];
 notes:readonly HistoryNote[];
}
/** Eredeti, egyszerű egymás utáni hangok, megadható ritmussal és dinamikával. */
const line=(pitches:readonly number[],voice=0,shift=0,step=1,length=.92):HistoryNote[]=>
 pitches.map((pitch,i)=>[pitch,shift+i*step,length,voice] as const);
const chords=(pitches:readonly number[][],duration=1.8):HistoryNote[]=>
 pitches.flatMap((triad,i)=>triad.map((pitch,voice)=>[pitch,i*2,duration,voice] as const));
export const HISTORY_AUDIO_EXAMPLES:readonly HistoryAudioExample[]=[
 {
  id:'ancient-melody',periodId:'kezdetek',title:'A – Egyetlen énekszerű dallamvonal',
  learningPoint:'Az egyszólamú hangzás megfigyelése, történeti hitelesség állítása nélkül.',
  listenFor:'Csak egyetlen hang szól egyszerre?',
  bpm:106,waves:['sine'],notes:line([62,64,65,69,67,65,64,62],0,0,.8,.71)
 },
 {
  id:'ancient-accompanied',periodId:'kezdetek',title:'B – Ugyanez a dallam külön kísérő réteggel',
  learningPoint:'A kíséret megjelenése modern szerkesztési döntés: nem ókori hangszerelési rekonstrukció.',
  listenFor:'Mikor hallod a dallam alatt a mélyebb hangokat?',
  bpm:106,waves:['sine','triangle'],notes:[
   ...line([62,64,65,69,67,65,64,62],0,0,.8,.71),
   [50,0,1.42,1,.65],[57,1.6,1.4,1,.55],[50,3.2,1.4,1,.65],[50,4.8,1.2,1,.55]
  ]
 },
 {
  id:'medieval-monody',periodId:'kozepkor',title:'A – Modális jellegű, egyszólamú fordulat',
  learningPoint:'Egyetlen melodikus szólam, modern temperált hanggenerátorral.',
  listenFor:'Tudod-e egy dallamként követni az egész részletet?',
  bpm:92,waves:['sine'],notes:line([62,64,65,69,67,65,64,62],0,0,.95,.89)
 },
 {
  id:'medieval-organum',periodId:'kozepkor',title:'B – Egyszerű, párhuzamos kétszólamú modell',
  learningPoint:'A második szólam minden hangnál tiszta kvinttel mélyebben mozog; ez az organum egy lehetséges, egyszerű szemléltetése.',
  listenFor:'Két hangmagasság szól-e ugyanabban az időben?',
  bpm:92,waves:['sine','triangle'],notes:[
   ...line([62,64,65,69,67,65,64,62],0,0,.95,.89),
   ...line([55,57,58,62,60,58,57,55],1,0,.95,.89)
  ]
 },
 {
  id:'renaissance-homophony',periodId:'reneszansz',title:'A – Együtt változó, akkordszerű szövet',
  learningPoint:'Minden hang egy időpontban indul: ezzel szemléltethető az egyszerű homofónia.',
  listenFor:'A három hang egyszerre vált-e új akkordra?',
  bpm:94,waves:['sine','sine','triangle'],notes:chords([[60,64,67],[62,65,69],[59,62,67],[60,64,67]])
 },
 {
  id:'renaissance-imitation',periodId:'reneszansz',title:'B – Eltolt, imitációs dallambelépések',
  learningPoint:'A négyhangú motívum második szólamban késleltetve, más magasságról indul.',
  listenFor:'Melyik ütemrészben lép be felismerhetően a második szólam?',
  bpm:94,waves:['sine','triangle'],notes:[
   ...line([60,62,64,67,64,62,60],0,0,1,.93),
   ...line([55,57,59,62,59,57,55],1,2,1,.93)
  ]
 },
 {
  id:'baroque-sequence',periodId:'barokk',title:'A – Motívumismétlés új hangmagasságon: szekvencia',
  learningPoint:'Háromhangos fordulat új, egyre magasabb helyen hangzik el.',
  listenFor:'Azonos jellegű fordulat emelkedik a rövid részletben?',
  bpm:122,waves:['triangle'],notes:line([60,64,67,62,65,69,64,67,71],0,0,.64,.58)
 },
 {
  id:'baroque-continuo',periodId:'barokk',title:'B – Felső dallam basszus- és harmóniai kísérettel',
  learningPoint:'A mélyebb szólam hosszabb hangokat tart, a felső dallam mozgékonyabb.',
  listenFor:'El tudod különíteni a dallamot és a basszust?',
  bpm:112,waves:['triangle','sine','sine'],notes:[
   ...line([64,67,69,67,65,69,72,67],0,0,.8,.7),
   [48,0,1.9,1,.75],[50,2,1.9,1,.75],[53,4,1.9,1,.7],[48,6,1.9,1,.75],
   [55,0,1.8,2,.48],[57,2,1.8,2,.48],[60,4,1.8,2,.45],[55,6,1.8,2,.48]
  ]
 },
 {
  id:'classical-phrase',periodId:'klasszika',title:'A – Világosan záruló kérdés–felelet fordulat',
  learningPoint:'Két rövid dallamrész nagyobb formai egységgé szervezhető.',
  listenFor:'Hol hallasz szünetet és hol érzed a dallam végét?',
  bpm:110,waves:['sine'],notes:[
   [60,0,.78,0],[64,1,.8,0],[67,2,.79,0],[65,3,.68,0],
   [62,4,.78,0],[65,5,.78,0],[64,6,.78,0],[60,7,1.75,0]
  ]
 },
 {
  id:'classical-motif',periodId:'klasszika',title:'B – Rövid ritmusmag változatos folytatása',
  learningPoint:'Ugyanaz a háromhangú ritmikai ötlet új hangmagasságon és más lezárással ismétlődik.',
  listenFor:'Visszaismered-e az első három hang ritmusát?',
  bpm:112,waves:['triangle'],notes:[
   [60,0,.42,0],[64,.5,.42,0],[62,1,.9,0],[67,2,1.5,0],
   [62,4,.42,0],[65,4.5,.42,0],[64,5,.9,0],[72,6,1.7,0]
  ]
 },
 {
  id:'romantic-cantabile',periodId:'romantika',title:'A – Nagyívű, fokozatosan erősödő dallam',
  learningPoint:'A dallam tetőpontját a hangmagasság és a dinamika is kiemeli.',
  listenFor:'Melyik hang a legmagasabb, és hol a legerősebb?',
  bpm:90,waves:['triangle'],notes:[
   [60,0,.94,0,.4],[64,1,.94,0,.5],[67,2,.94,0,.63],[72,3,.94,0,.8],
   [74,4,1.4,0,1],[72,5.5,.94,0,.8],[69,6.5,.94,0,.68],
   [65,7.5,.94,0,.55],[64,8.5,.94,0,.48],[60,9.5,1.5,0,.38]
  ]
 },
 {
  id:'romantic-chromatic',periodId:'romantika',title:'B – Kromatikus szomszédhangokból épített fordulat',
  learningPoint:'Félhanglépések is színezhetik a dallamot; ezek nem kizárólag a romantikára jellemzőek.',
  listenFor:'Mely szomszédos hangok között a legkisebb a távolság?',
  bpm:94,waves:['triangle'],notes:line([60,61,64,63,65,66,67,65,64,60],0,0,.85,.78)
 },
 {
  id:'modern-seven-eight',periodId:'huszadik',title:'A – Aszimmetrikus 7/8: 2+2+3 hangsúlycsoport',
  learningPoint:'Két egymást követő 7/8-os ütem; mindkettőben 2+2+3 nyolcad szerinti belső hangsúly.',
  listenFor:'Két, két, majd három nyolcadot tudsz-e külön összecsoportosítani?',
  bpm:102,waves:['triangle'],notes:Array.from({length:14},(_,i)=>{
   const inBar=i%7,accent=inBar===0||inBar===2||inBar===4;
   return [inBar===0?55:48,i*.5,.34,0,accent?1:.36] as const;
  })
 },
 {
  id:'modern-ostinato',periodId:'huszadik',title:'B – Ismétlődő osztinátó és változó felső szólam',
  learningPoint:'Rögzített, újra és újra visszatérő mély ritmussejt fölött változó hangok mozognak.',
  listenFor:'Melyik rövid basszusmotívum ismétlődik a teljes részletben?',
  bpm:116,waves:['sine','triangle'],notes:[
   ...line([48,55,48,55,48,55,48,55],1,0,.85,.53),
   ...line([60,63,65,66,60,67,63,62],0,0,.85,.74)
  ]
 }
];
export const historySoundPairs=(periodId:string):readonly HistoryAudioExample[]=>
 HISTORY_AUDIO_EXAMPLES.filter(example=>example.periodId===periodId);
