import type { RhythmScoreNote } from './rhythmScoreMusicXml';

/** Kétnegyedes, kezdő szintű ritmusépítő: egyetlen ütemre érvényes hangértékek. */
export type RhythmTileId = 'quarter' | 'eighth' | 'dotted-quarter' | 'triplet' | 'quarter-rest' | 'eighth-rest';
export type RhythmBarCount = 1 | 2 | 4;
export type RhythmDifficulty = 'alap' | 'kozep' | 'halado';
export const RHYTHM_LEVELS = {
  alap: {label:'Alap – 1 ütem',bars:1,tiles:['quarter','eighth']},
  kozep: {label:'Közép – 2 ütem',bars:2,tiles:['quarter','eighth','dotted-quarter','quarter-rest','eighth-rest']},
  halado: {label:'Haladó – 4 ütem',bars:4,tiles:['quarter','eighth','dotted-quarter','triplet','quarter-rest','eighth-rest']}
} as const satisfies Record<RhythmDifficulty,{label:string;bars:RhythmBarCount;tiles:readonly RhythmTileId[]}>;
export type RhythmTile = { id: RhythmTileId; label: string; caption: string; duration: number };

export const RHYTHM_TILES: readonly RhythmTile[] = [
  {id:'quarter',label:'TÁ · negyed',caption:'1 negyed',duration:480},
  {id:'eighth',label:'ti · nyolcad',caption:'½ negyed',duration:240},
  {id:'dotted-quarter',label:'TÁM · pontozott negyed',caption:'1½ negyed',duration:720},
  {id:'triplet',label:'TRI–O–LA · triola',caption:'3 hang / 1 negyed',duration:480},
  {id:'quarter-rest',label:'Negyedszünet',caption:'1 negyednyi csend',duration:480},
  {id:'eighth-rest',label:'Nyolcadszünet',caption:'½ negyednyi csend',duration:240}
] as const;

export type RhythmDraft = {
  ids: readonly RhythmTileId[];
  notes: readonly RhythmScoreNote[];
  duration: number;
  complete: boolean;
  bars: RhythmBarCount;
  completedBars: number;
  inCurrentBar: number;
};

function tileInfo(id: RhythmTileId): RhythmTile {
  const tile=RHYTHM_TILES.find(t=>t.id===id);
  if(!tile)throw new Error('Ismeretlen ritmuskártya: '+id);
  return tile;
}

/** Közös, ellenőrizhető leírás a diktáláshoz és a saját ritmus komponálásához. */
export function buildRhythmDraft(ids: readonly RhythmTileId[],bars:RhythmBarCount=1): RhythmDraft {
  if(bars!==1&&bars!==2&&bars!==4)throw new Error('Csak 1, 2 vagy 4 ütem használható.');
  let duration=0;
  const notes:RhythmScoreNote[]=[];
  for(const id of ids){
    const tile=tileInfo(id);
    if(duration+tile.duration>bars*960)
      throw new Error('Ez a képlet hosszabb lenne a kiválasztott ütemeknél.');
    const barPosition=duration%960;
    if(barPosition+tile.duration>960)
      throw new Error('A hangérték nem nyúlhat át a következő ütembe. Előbb töltsd ki az aktuális ütemet.');
    if(id==='triplet'){
      if(duration%480!==0)throw new Error('A triola itt csak a negyed mérőütés elején indulhat.');
      for(let i=0;i<3;i++)notes.push({pitch:'G4',duration:160,type:'eighth',triplet:true});
    }else if(id==='quarter'){
      notes.push({pitch:'G4',duration:480,type:'quarter'});
    }else if(id==='eighth'){
      notes.push({pitch:'G4',duration:240,type:'eighth'});
    }else if(id==='quarter-rest'){
      notes.push({pitch:'G4',duration:480,type:'quarter',rest:true});
    }else if(id==='eighth-rest'){
      notes.push({pitch:'G4',duration:240,type:'eighth',rest:true});
    }else{
      notes.push({pitch:'G4',duration:720,type:'quarter',dotted:true});
    }
    duration+=tile.duration;
  }
  return {
    ids:[...ids],notes,duration,bars,complete:duration===bars*960,
    completedBars:Math.floor(duration/960),
    inCurrentBar:duration===bars*960?0:duration%960
  };
}

export function appendRhythmTile(ids: readonly RhythmTileId[],next:RhythmTileId,bars:RhythmBarCount=1): RhythmTileId[] {
  const result=[...ids,next];
  buildRhythmDraft(result,bars);
  return result;
}

export type RhythmDictation = {id:string;title:string;tiles:readonly RhythmTileId[]};

/** Azonos hangmagasságú, 2/4-es motívumok: minden megoldásnak egyértelmű ritmusértékei vannak. */
export const RHYTHM_DICTATIONS: readonly RhythmDictation[] = [
  {id:'ket-negyed',title:'Két negyed',tiles:['quarter','quarter']},
  {id:'ket-nyolcad-negyed',title:'Két nyolcad és negyed',tiles:['eighth','eighth','quarter']},
  {id:'negyed-ket-nyolcad',title:'Negyed és két nyolcad',tiles:['quarter','eighth','eighth']},
  {id:'szinkopa',title:'Szinkópa',tiles:['eighth','quarter','eighth']},
  {id:'nyujtott',title:'Nyújtott ritmus',tiles:['dotted-quarter','eighth']},
  {id:'eles',title:'Éles ritmus',tiles:['eighth','dotted-quarter']},
  {id:'negy-nyolcad',title:'Négy egyenletes nyolcad',tiles:['eighth','eighth','eighth','eighth']},
  {id:'triola-negyed',title:'Triola és negyed',tiles:['triplet','quarter']},
  {id:'negyed-triola',title:'Negyed és triola',tiles:['quarter','triplet']},
  {id:'ket-triola',title:'Két nyolcadtriola',tiles:['triplet','triplet']},
  {id:'ket-nyolcad-triola',title:'Két nyolcad és triola',tiles:['eighth','eighth','triplet']},
  {id:'triola-ket-nyolcad',title:'Triola és két nyolcad',tiles:['triplet','eighth','eighth']}
] as const;

/** A korábbitól eltérő feladat választása; a 0–1 véletlen szám nem sérti a zeneelméleti logikát. */
export function nextRhythmDictation(previousId: string | null, random: number): RhythmDictation {
  if(!Number.isFinite(random)||random<0||random>=1)throw new Error('Érvénytelen véletlen érték.');
  const alternatives=RHYTHM_DICTATIONS.filter(d=>d.id!==previousId);
  return alternatives[Math.floor(random*alternatives.length)];
}

export function checkRhythmDictation(answer: readonly RhythmTileId[], target: RhythmDictation): boolean {
  const attempt=buildRhythmDraft(answer);
  return attempt.complete
    && target.tiles.length===answer.length
    && answer.every((id,index)=>id===target.tiles[index]);
}


/** Szintenként előre zeneileg ellenőrzött többütemes diktálások; nem generálunk véletlenül rossz ütemet. */
export type RhythmExercise = RhythmDictation & {level:RhythmDifficulty;bars:RhythmBarCount};
const EXERCISE_BARS: Record<Exclude<RhythmDifficulty,'alap'>,readonly {id:string;title:string;measures:readonly (readonly RhythmTileId[])[]}[]> = {
  kozep:[
    {id:'kozep-1',title:'Két ütem negyedszünettel',measures:[['quarter','quarter'],['quarter-rest','quarter']]},
    {id:'kozep-2',title:'Két ütem nyolcadszünettel',measures:[['quarter','quarter'],['eighth','eighth-rest','quarter']]},
    {id:'kozep-3',title:'Pontozott negyed és szünet',measures:[['dotted-quarter','eighth'],['quarter-rest','quarter']]},
    {id:'kozep-4',title:'Rövid szünet és nyújtott ritmus',measures:[['eighth-rest','eighth','quarter'],['dotted-quarter','eighth']]},
    {id:'kozep-5',title:'Kétféle szünet',measures:[['quarter','quarter-rest'],['eighth-rest','eighth','quarter']]}
  ],
  halado:[
    {id:'halado-1',title:'Triola, szünet, pontozás',measures:[['triplet','quarter'],['quarter-rest','quarter'],['dotted-quarter','eighth'],['quarter','triplet']]},
    {id:'halado-2',title:'Négy változatos ütem',measures:[['quarter','triplet'],['eighth-rest','eighth','quarter'],['eighth','dotted-quarter'],['quarter','quarter-rest']]},
    {id:'halado-3',title:'Kettős és hármas osztás',measures:[['eighth','eighth','triplet'],['quarter-rest','quarter'],['triplet','quarter'],['dotted-quarter','eighth']]},
    {id:'halado-4',title:'Szünet és triola váltakozása',measures:[['quarter-rest','triplet'],['quarter','eighth','eighth'],['dotted-quarter','eighth'],['eighth-rest','eighth','quarter']]},
    {id:'halado-5',title:'Haladó ritmuslánc',measures:[['triplet','triplet'],['eighth-rest','eighth','quarter'],['quarter','quarter-rest'],['eighth','dotted-quarter']]}
  ]
};

export const RHYTHM_EXERCISES: Record<RhythmDifficulty,readonly RhythmExercise[]> = {
  alap: RHYTHM_DICTATIONS.filter(d=>d.tiles.every(t=>RHYTHM_LEVELS.alap.tiles.includes(t as 'quarter'|'eighth')))
    .map(d=>({...d,level:'alap' as const,bars:1 as const})),
  kozep: EXERCISE_BARS.kozep.map(d=>({...d,level:'kozep' as const,bars:2 as const,tiles:d.measures.flat()})),
  halado: EXERCISE_BARS.halado.map(d=>({...d,level:'halado' as const,bars:4 as const,tiles:d.measures.flat()}))
};

export function nextLevelDictation(level:RhythmDifficulty,previousId:string|null,random:number): RhythmExercise {
  if(!Number.isFinite(random)||random<0||random>=1)throw new Error('Érvénytelen véletlen érték.');
  const options=RHYTHM_EXERCISES[level].filter(e=>e.id!==previousId);
  if(options.length===0)throw new Error('Nincs választható diktálási feladat.');
  return options[Math.floor(random*options.length)];
}

export function checkLevelDictation(answer:readonly RhythmTileId[],target:RhythmExercise):boolean {
  const draft=buildRhythmDraft(answer,target.bars);
  return draft.complete&&answer.length===target.tiles.length
    &&answer.every((id,index)=>id===target.tiles[index]);
}
