import React, { useEffect, useRef, useState } from 'react';
import { EngravedMusicXmlScore } from './EngravedMusicXmlScore';
import { playNote, playRhythmSequence, stopRhythmPlayback } from '../utils/audio';
import { rhythmScoreMusicXml } from '../utils/rhythmScoreMusicXml';
import {
  RHYTHM_TILES, RHYTHM_LEVELS, RHYTHM_EXERCISES, buildRhythmDraft, appendRhythmTile,
  nextLevelDictation, checkLevelDictation
} from '../utils/rhythmWorkshop';
import type { RhythmTileId, RhythmDifficulty } from '../utils/rhythmWorkshop';

const primary = 'rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800 disabled:opacity-50';
const secondary = 'rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 text-slate-900 px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800 disabled:opacity-50';
type Mode = 'dictation'|'composition';

/** Differenciált diktálás és alkotás 1, 2 vagy 4, önálló 2/4-es ütemben. */
export const RhythmCreativeWorkshop: React.FC = () => {
  const [mode,setMode]=useState<Mode>('dictation');
  const [difficulty,setDifficulty]=useState<RhythmDifficulty>('alap');
  const level=RHYTHM_LEVELS[difficulty];
  const bars=level.bars;
  const allowedTiles=new Set<RhythmTileId>(level.tiles);
  const [bpm,setBpm]=useState(60);
  const [metronome,setMetronome]=useState(true);
  const [dictation,setDictation]=useState(()=>nextLevelDictation('alap',null,Math.random()));
  const [answer,setAnswer]=useState<RhythmTileId[]>([]);
  const [composition,setComposition]=useState<RhythmTileId[]>([]);
  const [dictationPlayed,setDictationPlayed]=useState(false);
  const [dictationChecked,setDictationChecked]=useState(false);
  const [rounds,setRounds]=useState(0);
  const [correctRounds,setCorrectRounds]=useState(0);
  const [feedback,setFeedback]=useState('Hallgasd meg a titkos ritmust, majd rakd ki a hangértékeket!');
  const [compositionFeedback,setCompositionFeedback]=useState('Válassz hangértékeket, amelyek együtt egy 2/4-es ütemet alkotnak.');
  const [audioStatus,setAudioStatus]=useState('Mérővel vagy mérő nélkül, állítható tempóval szólaltathatod meg a ritmust.');
  const playbackRef=useRef<null|(()=>void)>(null);
  const stop=()=>{
    playbackRef.current?.();
    playbackRef.current=null;
    stopRhythmPlayback();
  };
  useEffect(()=>()=>stopRhythmPlayback(),[]);
  const currentIds=mode==='dictation'?answer:composition;
  const draft=buildRhythmDraft(currentIds,bars);
  const targetDraft=dictationChecked?buildRhythmDraft(dictation.tiles,bars):null;
  const tileText=(id:RhythmTileId)=>RHYTHM_TILES.find(tile=>tile.id===id)?.label??id;
  const startAudio=(notes:readonly {pitch:string;duration:number}[],secret=false)=>{
    stop();
    try{
      const playback=playRhythmSequence(notes,bpm,metronome,bars);
      playbackRef.current=playback.stop;
      setAudioStatus((secret?'Hangzó diktálás':'Saját ritmus')+' – lejátszás indítva ('+bpm+' BPM).');
    }catch(error){
      setAudioStatus(error instanceof Error?error.message:'A hang lejátszása nem sikerült.');
    }
  };
  const playDictation=()=>{
    startAudio(buildRhythmDraft(dictation.tiles,bars).notes,true);
    setDictationPlayed(true);
  };
  const add=(id:RhythmTileId)=>{
    try{
      if(!allowedTiles.has(id))throw new Error('Ez a hangérték csak magasabb nehézségi szinten használható.');
      const ids=appendRhythmTile(currentIds,id,bars);
      if(mode==='dictation'){
        setAnswer(ids);
        setDictationChecked(false);
        setFeedback('Az általad beírt képlet: '+ids.map(tileText).join(' · '));
      }else{
        setComposition(ids);
        setCompositionFeedback('A saját ritmusod '+(buildRhythmDraft(ids,bars).complete?'kitölti a '+bars+' ütemet.':'még kiegészíthető.'));
      }
    }catch(error){
      const errorText=error instanceof Error?error.message:'Hibás ritmusképlet.';
      if(mode==='dictation')setFeedback(errorText);else setCompositionFeedback(errorText);
    }
  };
  const removeLast=()=>{
    if(mode==='dictation'){
      setAnswer(v=>v.slice(0,-1));
      setDictationChecked(false);
      setFeedback('Az utolsó hangértéket törölted. Folytasd a diktálást!');
    }else{
      setComposition(v=>v.slice(0,-1));
      setCompositionFeedback('Az utolsó hangértéket törölted.');
    }
  };
  const clear=()=>{
    if(mode==='dictation'){
      setAnswer([]);
      setDictationChecked(false);
      setFeedback('Az ütem üres. Hallgasd újra, majd válassz hangértékeket!');
    }else{
      setComposition([]);
      setCompositionFeedback('Új ütem: válassz az alábbi hangértékekből!');
    }
  };
  const changeDifficulty=(selected:RhythmDifficulty)=>{
    if(selected===difficulty)return;
    stop();
    setDifficulty(selected);
    setDictation(nextLevelDictation(selected,null,Math.random()));
    setAnswer([]);
    setComposition([]);
    setDictationChecked(false);
    setDictationPlayed(false);
    setFeedback('A nehézségi szint megváltozott. Hallgasd meg az új feladatot!');
    setCompositionFeedback('Új ütemek: válaszd ki az engedélyezett hangértékeket!');
    setAudioStatus('Új szint: '+RHYTHM_LEVELS[selected].label+'.');
  };
  const changeMode=(selected:Mode)=>{
    stop();
    setMode(selected);
    setAudioStatus('Válassz egy hangzó feladatot.');
  };
  const next=()=>{
    stop();
    setDictation(previous=>nextLevelDictation(difficulty,previous.id,Math.random()));
    setAnswer([]);
    setDictationPlayed(false);
    setDictationChecked(false);
    setFeedback('Új, '+bars+' ütemes ritmus. Hallgasd meg, majd jegyezd le!');
    setAudioStatus('Új hangzó diktálás következik.');
  };
  const check=()=>{
    if(!dictationPlayed||!draft.complete||dictationChecked)return;
    const correct=checkLevelDictation(answer,dictation);
    setDictationChecked(true);
    setRounds(count=>count+1);
    if(correct)setCorrectRounds(count=>count+1);
    setFeedback(correct
      ? 'Helyes ritmusdiktálás! A hangindításokat és időértékeket is jól jegyezted le.'
      : 'Most még nem pontos. Hasonlítsd össze a két kottaképet, majd próbálj új feladatot!');
  };
  const download=()=>{
    if(!draft.complete)return;
    const xml=rhythmScoreMusicXml(draft.notes,bars);
    const file=new Blob([xml],{type:'application/vnd.recordare.musicxml+xml;charset=utf-8'});
    const url=URL.createObjectURL(file);
    const link=document.createElement('a');
    link.href=url;
    link.download=bars===1?'sajat-ritmus-2-4.musicxml':'sajat-ritmus-2-4-'+bars+'-utem.musicxml';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),2000);
    setCompositionFeedback('A MusicXML fájl elkészült. Megnyithatod kottaíró programban is.');
  };

  return <article className="space-y-6 mt-8 text-slate-900" aria-label="Interaktív ritmusdiktálás és ritmusalkotás műhely">
    <header className="rounded-2xl bg-teal-50 border border-teal-200 p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-900 mb-2">1.2d · interaktív zenei alkotóműhely</p>
      <h3 className="text-2xl font-bold mb-2">Ritmusdiktálás és saját ritmusalkotás</h3>
      <p className="text-sm leading-relaxed">Hallás után jegyezz le egy ritmust, majd alkoss saját 2/4-es ütemeket! Kezdő, közép- és haladó szinten 1, 2 vagy 4 ütemmel dolgozhatsz; a szünetek valódi csendként szólalnak meg.</p>
    </header>

    <nav aria-label="Ritmusműhely feladattípusa" className="flex flex-wrap gap-2">
      <button type="button" className={mode==='dictation'?primary:secondary} aria-pressed={mode==='dictation'} onClick={()=>changeMode('dictation')}>Hallás utáni diktálás</button>
      <button type="button" className={mode==='composition'?primary:secondary} aria-pressed={mode==='composition'} onClick={()=>changeMode('composition')}>Saját ritmus alkotása</button>
    </nav>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6" aria-label="Zenei beállítások">
      <div className="flex flex-wrap gap-5 items-center">
        <label className="text-sm font-semibold">Nehézségi szint
          <select className="block mt-2 rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900"
            aria-label="Ritmusműhely nehézségi szintje" value={difficulty}
            onChange={event=>changeDifficulty(event.target.value as RhythmDifficulty)}>
            {(Object.keys(RHYTHM_LEVELS) as RhythmDifficulty[]).map(id=>
              <option key={id} value={id}>{RHYTHM_LEVELS[id].label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Tempó: {bpm} BPM
          <input type="range" min="50" max="120" step="5" value={bpm}
            onChange={event=>{stop();setBpm(Number(event.target.value));}}
            className="block mt-2 w-44 accent-indigo-700" aria-label="A ritmusműhely tempója"/>
        </label>
        <label className="inline-flex gap-2 items-center text-sm font-medium">
          <input type="checkbox" checked={metronome} onChange={event=>{stop();setMetronome(event.target.checked);}}/>
          Mérőütések hallhatók
        </label>
        <button type="button" className={secondary} onClick={()=>{stop();setAudioStatus('Lejátszás leállítva.');}}>Leállítás</button>
      </div>
      <p className="text-sm text-indigo-900 mt-3" role="status" aria-live="polite">{audioStatus}</p>
    </section>

    {mode==='dictation'
      ? <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 sm:p-6 space-y-3" aria-label="Titkos ritmusdiktálás">
          <h4 className="text-xl font-bold">1. Hallgasd meg a titkos {bars} × 2/4-es ritmust!</h4>
          <p className="text-sm">A helyes kotta csak az ellenőrzés után jelenik meg. A feladat {bars} kétnegyedes ütemből áll, egyetlen G-hangon; a szünetek csendként hallhatók.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={playDictation}>Titkos ritmus meghallgatása</button>
            <button type="button" className={secondary} onClick={next}>Új diktálási feladat</button>
          </div>
          <p className="text-sm text-indigo-900">Helyes: {correctRounds} / {rounds} ellenőrzött diktálás. Az eredmény csak ebben a munkamenetben látható.</p>
        </section>
      : <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 sm:p-6 space-y-3" aria-label="Önálló ritmusalkotás">
          <h4 className="text-xl font-bold">1. Alkoss saját ritmust!</h4>
          <p className="text-sm">Építs {bars} darab teljes 2/4-es ütemet! A nehézségi szint határozza meg az elérhető hangértékeket; közép- és haladó szinten szünetek, haladó szinten triolák is használhatók. Hang és szünet nem nyúlhat át ütemhatáron.</p>
          <p className="text-sm">Az elkészült ritmus meghallgatható és MusicXML formátumban elmenthető, más kottaíró programhoz is.</p>
        </section>}

    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4" aria-label="Ritmuskártyák és kotta">
      <h4 className="text-xl font-bold">2. Állítsd össze a hangértékeket!</h4>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {RHYTHM_TILES.filter(tile=>allowedTiles.has(tile.id)).map(tile=><button type="button" key={tile.id}
          className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-indigo-50 text-slate-900 text-left p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-800"
          onClick={()=>add(tile.id)} disabled={draft.complete||(mode==='dictation'&&dictationChecked)}>
          <span className="font-bold text-sm block">{tile.label}</span>
          <span className="text-xs text-slate-600 mt-1 block">{tile.caption}</span>
        </button>)}
      </div>
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
        <p className="text-sm font-semibold">Elkészült ütemek: {draft.completedBars} / {bars} · Felhasznált időérték: {draft.duration/480} / {bars*2} negyed</p>
        <div className="flex flex-wrap gap-2" aria-label="Kiválasztott hangértékek">
          {currentIds.length===0
            ? <p className="text-sm text-slate-500">Még nem adtál hozzá hangértéket.</p>
            : currentIds.map((id,index)=><span key={index} className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm font-medium">{index+1}. {tileText(id)}</span>)}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary} onClick={removeLast} disabled={!currentIds.length||(mode==='dictation'&&dictationChecked)}>Utolsó törlése</button>
          <button type="button" className={secondary} onClick={clear} disabled={!currentIds.length||(mode==='dictation'&&dictationChecked)}>Ütem törlése</button>
        </div>
      </div>
      {draft.complete
        ? <div className="overflow-x-auto rounded-lg border border-slate-200 p-3" aria-label="A lejegyzett saját ritmus kottaképe">
            <h5 className="font-semibold text-sm mb-1">A saját lejegyzésed</h5>
            <EngravedMusicXmlScore xml={rhythmScoreMusicXml(draft.notes,bars)} title="Saját 2/4-es ritmus"
              notesCount={draft.notes.length} activeIndex={-1}
              silentIndices={draft.notes.flatMap((note,index)=>note.rest?[index]:[])}
              onNoteClick={index=>{
                const note=draft.notes[index];
                if(note&&!note.rest)playNote(note.pitch,Math.round((note.duration/480)*60000/bpm));
              }}/>
          </div>
        : <p className="text-sm text-slate-600">A teljes MusicXML-kotta akkor jelenik meg, amikor mind a {bars} kétnegyedes ütemet kitöltötted.</p>}
    </section>

    {mode==='dictation'
      ? <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-3" aria-label="Diktálás ellenőrzése">
          <h4 className="text-xl font-bold">3. Ellenőrizd a lejegyzésed!</h4>
          <button type="button" className={primary}
            disabled={!dictationPlayed||!draft.complete||dictationChecked} onClick={check}>Lejegyzés ellenőrzése</button>
          <p role="status" aria-live="polite" className="text-sm text-indigo-900">{feedback}</p>
          {dictationChecked&&targetDraft&&<div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 space-y-2">
            <h5 className="font-bold text-sm">A helyes ritmus: {dictation.title}</h5>
            <p className="text-sm">{dictation.tiles.map(tileText).join(' · ')}</p>
            <div className="overflow-x-auto bg-white rounded-lg p-2" aria-label="A diktálás helyes kottaképe">
              <EngravedMusicXmlScore xml={rhythmScoreMusicXml(targetDraft.notes,bars)} title="A diktálás helyes megoldása"
                notesCount={targetDraft.notes.length} activeIndex={-1}
                silentIndices={targetDraft.notes.flatMap((note,index)=>note.rest?[index]:[])}
                onNoteClick={index=>{
                  const note=targetDraft.notes[index];
                  if(note&&!note.rest)playNote(note.pitch,Math.round((note.duration/480)*60000/bpm));
                }}/>
            </div>
            <p className="text-sm">Hasonlítsd össze a két kotta hangindításait és hangértékeit! Az új körben ismét titkos lesz a megoldás.</p>
          </div>}
        </section>
      : <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-3" aria-label="Saját ritmus meghallgatása és exportálása">
          <h4 className="text-xl font-bold">3. Hallgasd meg, és vidd tovább a munkádat!</h4>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} disabled={!draft.complete} onClick={()=>startAudio(draft.notes)}>Saját ritmus meghallgatása</button>
            <button type="button" className={secondary} disabled={!draft.complete} onClick={download}>MusicXML letöltése</button>
          </div>
          <p role="status" aria-live="polite" className="text-sm text-indigo-900">{compositionFeedback}</p>
          <p className="text-xs text-slate-600">A fájl helyben, a böngészőben készül. A ritmus és a személyes gyakorlóadatok nem kerülnek automatikusan a szerverre.</p>
        </section>}

    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-3" aria-label="Módszertani útmutató">
      <h4 className="text-xl font-bold">4. Hogyan használhatod tanítás közben?</h4>
      <p className="text-sm">Az egyenletes mérő mozgásos megtapasztalása után énekeltesd, tapsoltasd és jegyeztesd le a motívumot! A hibákat ne csak kijavítsd: kérdezd meg, melyik hangindítás került rossz helyre.</p>
      <ol className="list-decimal pl-5 text-sm space-y-2">
        <li>Előkészítés: ismert dalmotívum, egyenletes mérő, ritmusszótagok.</li>
        <li>Hallás: a kétnegyedes motívum meghallgatása, mérőütés tartásával.</li>
        <li>Lejegyzés: hangértékkártyákkal, majd a MusicXML-kottában történő ellenőrzéssel.</li>
        <li>Alkotás: a tanulók saját képleteiket játsszák vissza, és társaiknak diktálják.</li>
        <li>Differenciálás: alap szinten 1 ütem és kétféle hangérték, középen 2 ütem szünetekkel, haladóknak 4 ütem pontozással és triolával.</li>
      </ol>
      <p className="text-sm font-medium">Reflexiós kérdés: honnan látszik, hogy a tanuló a mérőt és az időértékeket is érti, nem csak megjegyezte a példát?</p>
    </section>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-2" aria-label="Források és tanársegéd">
      <h4 className="text-xl font-bold">5. Tanársegéd és magyar források</h4>
      <p className="text-sm">Mintakérdés a meglévő AI Tanársegédhez: „Hogyan építsek fel ritmusdiktálási és ritmusalkotási feladatot egy ismert népdalból, egyenletes mérővel és differenciálással?”</p>
      <a href="https://real.mtak.hu/193425/1/Enek_zene_tantargypedagogia.pdf"
        target="_blank" rel="noopener noreferrer" className="font-semibold text-sm text-indigo-700 hover:underline">Ének-zene tantárgy-pedagógia – módszertani háttér ↗</a>
      <p className="text-xs text-slate-600">A zenei példák helyben létrehozott ritmusok, a feladatlap nem használ külső hangfelvételeket.</p>
    </section>
    <p className="text-xs text-slate-600">A(z) {RHYTHM_EXERCISES[difficulty].length} ellenőrzött, {bars} ütemes diktálási feladatból választunk. A pontok nem kerülnek automatikusan a profilba; ez nem érdemjegy.</p>
  </article>;
};
