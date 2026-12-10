import type { RhythmScoreNote } from './rhythmScoreMusicXml';

/** Kétnegyedes, kezdő szintű ritmusépítő: egyetlen ütemre érvényes hangértékek. */
export type RhythmTileId = 'quarter' | 'eighth' | 'dotted-quarter' | 'triplet';
export type RhythmTile = { id: RhythmTileId; label: string; caption: string; duration: number };

export const RHYTHM_TILES: readonly RhythmTile[] = [
  {id:'quarter',label:'TÁ · negyed',caption:'1 negyed',duration:480},
  {id:'eighth',label:'ti · nyolcad',caption:'½ negyed',duration:240},
  {id:'dotted-quarter',label:'TÁM · pontozott negyed',caption:'1½ negyed',duration:720},
  {id:'triplet',label:'TRI–O–LA · triola',caption:'3 hang / 1 negyed',duration:480}
] as const;

export type RhythmDraft = {
  ids: readonly RhythmTileId[];
  notes: readonly RhythmScoreNote[];
  duration: number;
  complete: boolean;
};

function tileInfo(id: RhythmTileId): RhythmTile {
  const tile=RHYTHM_TILES.find(t=>t.id===id);
  if(!tile)throw new Error('Ismeretlen ritmuskártya: '+id);
  return tile;
}

/** Közös, ellenőrizhető leírás a diktáláshoz és a saját ritmus komponálásához. */
export function buildRhythmDraft(ids: readonly RhythmTileId[]): RhythmDraft {
  let duration=0;
  const notes:RhythmScoreNote[]=[];
  for(const id of ids){
    const tile=tileInfo(id);
    if(duration+tile.duration>960)throw new Error('Ez a képlet hosszabb lenne egy 2/4-es ütemnél.');
    if(id==='triplet'){
      if(duration%480!==0)throw new Error('A triola itt csak a negyed mérőütés elején indulhat.');
      for(let i=0;i<3;i++)notes.push({pitch:'G4',duration:160,type:'eighth',triplet:true});
    }else if(id==='quarter'){
      notes.push({pitch:'G4',duration:480,type:'quarter'});
    }else if(id==='eighth'){
      notes.push({pitch:'G4',duration:240,type:'eighth'});
    }else{
      notes.push({pitch:'G4',duration:720,type:'quarter',dotted:true});
    }
    duration+=tile.duration;
  }
  return {ids:[...ids],notes,duration,complete:duration===960};
}

export function appendRhythmTile(ids: readonly RhythmTileId[], next: RhythmTileId): RhythmTileId[] {
  const result=[...ids,next];
  buildRhythmDraft(result); // a rossz időérték és a rossz triolahely itt azonnal hibát ad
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
