import React, { useEffect, useRef, useState } from 'react';
import { EngravedMusicXmlScore } from './EngravedMusicXmlScore';
import { playNote, playRhythmFigure, stopRhythmPlayback } from '../utils/audio';
import { rhythmFigurePattern } from '../utils/rhythmFigures';
import { SZINKOPA_LESSON, szinkopaScoreMusicXml } from '../data/szinkopaLesson';

type PatternId = 'egyenletes-nyolcadok' | 'szinkopa';
type QuizAnswers = Record<number, number>;
const patterns: readonly {id: PatternId; label: string; caption: string; notesCount: number}[] = [
  { id: 'egyenletes-nyolcadok', label: 'Egyenletes nyolcadok', caption: 'ti–ti ti–ti · ½ + ½ + ½ + ½', notesCount: 4 },
  { id: 'szinkopa', label: 'Szinkópa', caption: 'ti–TÁ–ti · ½ + 1 + ½', notesCount: 3 }
];

const cardClass = 'rounded-2xl border border-slate-200 bg-white p-4 sm:p-6';
const buttonClass = 'rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800';
const outlineClass = 'rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 text-slate-900 px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-800';

/**
 * Native React lesson – keeps the site's chapter navigation and user progress untouched.
 * Mini-exercises remain local practice; the existing chapter quiz/progress handles saved results.
 */
export const SzinkopaInteractiveLesson: React.FC<{onOpenQuiz: () => void}> = ({onOpenQuiz}) => {
  const [bpm, setBpm] = useState(60);
  const [metronome, setMetronome] = useState(true);
  const [audioStatus, setAudioStatus] = useState('A hangzó példákat kattintással indíthatod.');
  const playbackRef = useRef<null | (() => void)>(null);
  const [activeNotes, setActiveNotes] = useState<Record<string, number>>({});

  const stop = () => {
    playbackRef.current?.();
    playbackRef.current = null;
    stopRhythmPlayback();
  };
  useEffect(() => () => stopRhythmPlayback(), []);

  const play = (id: PatternId, concealed = false) => {
    stop();
    try {
      const pitches = id === 'szinkopa' ? ['G4','A4','G4'] : ['G4','G4','G4','G4'];
      const playback = playRhythmFigure(id, bpm, metronome, pitches);
      playbackRef.current = playback.stop;
      // A blind listening round must never reveal the answer in visible or screen-reader status.
      const subject = concealed ? 'Hangzó feladat' : (id === 'szinkopa' ? 'Szinkópa' : 'Egyenletes nyolcadok');
      setAudioStatus(subject + ' – lejátszás indítva (' + bpm + ' BPM).');
    } catch (error) {
      setAudioStatus(error instanceof Error ? error.message : 'A hang lejátszása nem sikerült.');
    }
  };

  const [earTarget, setEarTarget] = useState<PatternId | null>(null);
  const [earAnswered, setEarAnswered] = useState(false);
  const [earRounds, setEarRounds] = useState(0);
  const [earCorrect, setEarCorrect] = useState(0);
  const [earFeedback, setEarFeedback] = useState('Indíts egy hangzó feladatot!');
  const nextEar = () => {
    const target: PatternId = Math.random() < 0.5 ? 'szinkopa' : 'egyenletes-nyolcadok';
    setEarTarget(target);
    setEarAnswered(false);
    setEarFeedback('Hallgasd meg, majd válaszolj!');
    play(target, true);
  };
  const answerEar = (choice: PatternId) => {
    if (!earTarget || earAnswered) return;
    const correct = choice === earTarget;
    setEarAnswered(true);
    setEarRounds(rounds => rounds + 1);
    if (correct) setEarCorrect(score => score + 1);
    setEarFeedback(correct
      ? 'Helyes! A hangindításokat és a mérőt figyelted.'
      : 'Most nem. ' + (earTarget === 'szinkopa' ? 'Szinkópa' : 'Egyenletes nyolcadok') + ' hangzott el. Hallgasd vissza!');
  };

  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const card = SZINKOPA_LESSON.cards[flashcardIndex];

  const [selectedMatch, setSelectedMatch] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchingFeedback, setMatchingFeedback] = useState('Válassz balról egy fogalmat, majd jobbról az időérték-sort!');
  const matchValue = (id: string) => {
    if (!selectedMatch || matchedIds.includes(id)) return;
    if (id === selectedMatch) {
      setMatchedIds(previous => [...previous, id]);
      setMatchingFeedback('Helyes pár! ' + (matchedIds.length === 2 ? 'Mindhárom pár kész.' : 'Keress újabb párt!'));
      setSelectedMatch(null);
    } else {
      setMatchingFeedback('Ez a pár nem egyezik. Próbáld újra!');
    }
  };

  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [graded, setGraded] = useState(false);
  const quizScore = SZINKOPA_LESSON.questions.filter((q, index) => answers[index] === q.correctIndex).length;
  const [copyStatus, setCopyStatus] = useState('');
  const copyPrompt = async (prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyStatus('A kérdés a vágólapra került. Beillesztheted az oldal Tanársegédjébe.');
    } catch {
      setCopyStatus('Nem sikerült a másolás. Jelöld ki és másold ki kézzel a kérdés szövegét!');
    }
  };
  const sections = [
    {id:'celok',label:'Célok'},
    {id:'hallgasd',label:'Hallgasd'},
    {id:'ertsd',label:'Értsd'},
    {id:'gyakorolj',label:'Gyakorolj'},
    {id:'tanitsd',label:'Tanítsd'},
    {id:'tanarseged',label:'AI és források'}
  ];

  return <article className="space-y-8 mt-8 text-slate-900" aria-label="Interaktív szinkópa mintafejezet">
    <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-900 mb-2">Interaktív mintafejezet · 25 perc</p>
      <h3 className="text-2xl font-bold mb-3">{SZINKOPA_LESSON.title}</h3>
      <p className="text-sm leading-relaxed mb-4">{SZINKOPA_LESSON.prerequisite}</p>
      <nav className="flex flex-wrap gap-2" aria-label="Szinkópa tanulási lépései">
        {sections.map((item,index)=><a key={item.id} href={'#szinkopa-'+item.id}
          className="text-sm rounded-full border border-teal-400 bg-white px-3 py-1.5 hover:bg-teal-100 focus-visible:outline-2 focus-visible:outline-teal-800">
          {index+1}. {item.label}</a>)}
      </nav>
    </div>

    <section id="szinkopa-celok" className={cardClass} aria-labelledby="szinkopa-goal-heading">
      <h4 id="szinkopa-goal-heading" className="text-xl font-bold mb-3">1. Mit fogsz megtanulni?</h4>
      <ul className="list-disc pl-5 text-sm sm:text-base text-slate-800 leading-relaxed space-y-2">
        {SZINKOPA_LESSON.goals.map(goal=><li key={goal}>{goal}</li>)}
      </ul>
    </section>

    <section id="szinkopa-hallgasd" className={cardClass} aria-labelledby="szinkopa-hear-heading">
      <h4 id="szinkopa-hear-heading" className="text-xl font-bold mb-2">2. Hallgasd meg, érezd a különbséget!</h4>
      <p className="text-slate-700 mb-4">Énekelj vagy tapsolj egyenletes mérőt, miközben a két ritmus szól. Előbb hallgasd, majd nézd meg a kottát!</p>
      <div className="flex flex-wrap items-center gap-4 mb-5 rounded-xl bg-slate-50 p-3">
        <label className="text-sm font-semibold">Tempó: {bpm} BPM
          <input type="range" min="50" max="120" step="5" value={bpm}
            onChange={event=>{stop();setBpm(Number(event.target.value));}}
            className="block w-40 mt-2 accent-indigo-700" aria-label="A hangzó példa tempója" />
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={metronome} onChange={event=>{stop();setMetronome(event.target.checked);}} />
          Mérőütés hallható
        </label>
        <button type="button" className={outlineClass} onClick={()=>{stop();setAudioStatus('Lejátszás leállítva.');}}>Leállítás</button>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {patterns.map(item=><div key={item.id} className="rounded-xl border border-slate-200 p-3 sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h5 className="font-bold">{item.label}</h5><p className="text-sm text-slate-600">{item.caption}</p></div>
            <button type="button" className={buttonClass} onClick={()=>play(item.id)}>
              Meghallgatom
            </button>
          </div>
          <div className="mt-2 overflow-x-auto" aria-label={item.label+' kottaképe'}>
            <EngravedMusicXmlScore
              xml={szinkopaScoreMusicXml(item.id)}
              title={item.label + ', 2/4'}
              notesCount={item.notesCount}
              activeIndex={activeNotes[item.id] ?? -1}
              onNoteClick={index=>{
                setActiveNotes(previous=>({...previous,[item.id]:index}));
                playNote(item.id==='szinkopa' && index===1?'A4':'G4',Math.round((index===1 && item.id==='szinkopa'?1:0.5)*60000/bpm));
              }} />
          </div>
          <p className="text-xs text-slate-600 mt-1">A kottafejekre kattintva vagy Enterrel egyenként is meghallgathatod a hangokat.</p>
        </div>)}
      </div>
      <p role="status" aria-live="polite" className="text-sm mt-4 text-indigo-900">{audioStatus}</p>
    </section>

    <section id="szinkopa-ertsd" className={cardClass} aria-labelledby="szinkopa-understand-heading">
      <h4 id="szinkopa-understand-heading" className="text-xl font-bold mb-3">3. Értsd meg a szinkópát!</h4>
      <p className="mb-3">A szinkópa során egy <strong>gyengébb metrikai helyen induló hang</strong> átnyúlik egy következő erősebb metrikai helyre. Az iskolai alapképlet: <strong>nyolcad – negyed – nyolcad</strong>.</p>
      <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-center font-bold text-xl mb-3" aria-label="Fél negyed plusz egy negyed plusz fél negyed egyenlő két negyed">
        ½ + 1 + ½ = 2 negyed
      </div>
      <div className="grid grid-cols-4 gap-1 text-center text-xs sm:text-sm mb-3" aria-label="Négy nyolcadnyi időhely a 2/4-es ütemben">
        {['1','és','2','és'].map((beat,index)=><div key={index} className={'rounded-md py-3 font-semibold border '+(index===1||index===2?'bg-amber-100 border-amber-400':'bg-slate-50 border-slate-200')}>
          {beat}<span className="block text-xs mt-1">{index===0?'ti':index===1?'TÁ indul':index===2?'TÁ tart':'ti'}</span>
        </div>)}
      </div>
      <p className="text-sm leading-relaxed text-slate-700">A hosszú középső hang az első negyed „és” részén indul, és a második negyed elején is tart. <strong>Ott nincs új hangindítás.</strong> Nem csupán attól lesz szinkópa, hogy a középső hangot hangosabban játsszuk.</p>
    </section>

    <section id="szinkopa-gyakorolj" className="space-y-5" aria-labelledby="szinkopa-practice-heading">
      <h4 id="szinkopa-practice-heading" className="text-xl font-bold">4. Gyakorolj és ellenőrizd a tudásodat!</h4>

      <div className={cardClass}>
        <h5 className="font-bold mb-2">Halláspróba</h5>
        <p className="text-sm text-slate-700 mb-3">Az egyenletes nyolcadokat vagy a szinkópát hallod? Próbálkozz több körben!</p>
        <div className="flex flex-wrap gap-2 mb-3">
          <button type="button" className={buttonClass} onClick={nextEar}>{earTarget?'Új hangzó feladat':'Titkos ritmus lejátszása'}</button>
          {earTarget && <button type="button" className={outlineClass} onClick={()=>play(earTarget, true)}>Újrahallgatom</button>}
        </div>
        <div className="flex flex-wrap gap-2">
          {patterns.map(p=><button type="button" key={p.id} className={outlineClass}
            disabled={!earTarget||earAnswered}
            onClick={()=>answerEar(p.id)}>{p.label}</button>)}
        </div>
        <p role="status" aria-live="polite" className="mt-3 text-sm text-indigo-900">{earFeedback}</p>
        <p className="mt-1 text-xs text-slate-600">Halláspróba: {earCorrect} helyes / {earRounds} próbálkozás. Csak helyi gyakorlási adat.</p>
      </div>

      <div className={cardClass}>
        <h5 className="font-bold mb-2">Szókártyák</h5>
        <p className="text-xs text-slate-600 mb-2">{flashcardIndex+1} / {SZINKOPA_LESSON.cards.length}</p>
        <button type="button" className="block text-left w-full rounded-xl bg-indigo-50 border border-indigo-200 p-5 min-h-28 focus-visible:outline-2 focus-visible:outline-indigo-800"
          aria-pressed={flashcardRevealed}
          onClick={()=>setFlashcardRevealed(value=>!value)}>
          <span className="block text-xs font-bold uppercase text-indigo-800 mb-2">{flashcardRevealed?'Válasz':'Kérdés – kattints a megfordításhoz'}</span>
          <span className="block font-medium">{flashcardRevealed?card.back:card.front}</span>
        </button>
        <div className="flex gap-2 mt-3">
          <button type="button" className={outlineClass} onClick={()=>{setFlashcardIndex(i=>(i+SZINKOPA_LESSON.cards.length-1)%SZINKOPA_LESSON.cards.length);setFlashcardRevealed(false);}}>Előző</button>
          <button type="button" className={outlineClass} onClick={()=>{setFlashcardIndex(i=>(i+1)%SZINKOPA_LESSON.cards.length);setFlashcardRevealed(false);}}>Következő</button>
        </div>
      </div>

      <div className={cardClass}>
        <h5 className="font-bold mb-2">Párosító – melyik ritmus melyik?</h5>
        <p className="text-sm text-slate-700 mb-3">Válassz balról fogalmat, majd a megfelelő időértéksort!</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            {SZINKOPA_LESSON.matches.map(pair=><button type="button" key={pair.id}
              className={outlineClass + (selectedMatch===pair.id?' ring-2 ring-indigo-600':'')}
              aria-pressed={selectedMatch===pair.id}
              disabled={matchedIds.includes(pair.id)}
              onClick={()=>setSelectedMatch(pair.id)}>{pair.name}{matchedIds.includes(pair.id)?' ✓':''}</button>)}
          </div>
          <div className="flex flex-col gap-2">
            {[...SZINKOPA_LESSON.matches].reverse().map(pair=><button type="button" key={pair.id}
              className={outlineClass}
              disabled={matchedIds.includes(pair.id)}
              onClick={()=>matchValue(pair.id)}>{pair.value}{matchedIds.includes(pair.id)?' ✓':''}</button>)}
          </div>
        </div>
        <p role="status" aria-live="polite" className="text-sm text-indigo-900 mt-3">{matchingFeedback}</p>
        <button type="button" className={outlineClass+' mt-2'} onClick={()=>{setMatchedIds([]);setSelectedMatch(null);setMatchingFeedback('Új feladat: keress három párt!');}}>Újrakezdés</button>
      </div>

      <div className={cardClass}>
        <h5 className="font-bold mb-3">Négykérdéses önellenőrzés</h5>
        <div className="space-y-5">
          {SZINKOPA_LESSON.questions.map((question,index)=><fieldset key={question.text} className="border-t border-slate-200 pt-4">
            <legend className="font-semibold text-sm">{index+1}. {question.text}</legend>
            <div className="space-y-2 mt-2">
              {question.options.map((option,optionIndex)=><label key={option} className="flex items-start gap-2 text-sm cursor-pointer">
                <input type="radio" name={'szinkopa-quiz-'+index} value={optionIndex}
                  className="mt-1" checked={answers[index]===optionIndex}
                  onChange={()=>{setAnswers(previous=>({...previous,[index]:optionIndex}));setGraded(false);}} />
                <span>{option}</span>
              </label>)}
            </div>
            {graded&&<p className={'text-sm mt-2 '+(answers[index]===question.correctIndex?'text-emerald-800':'text-red-700')}>
              {answers[index]===question.correctIndex?'Helyes. ':'Javítandó. '}{question.explanation}</p>}
          </fieldset>)}
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button type="button" className={buttonClass} onClick={()=>setGraded(true)}
            disabled={Object.keys(answers).length!==SZINKOPA_LESSON.questions.length}>Válaszok ellenőrzése</button>
          <button type="button" className={outlineClass} onClick={()=>{setAnswers({});setGraded(false);}}>Újrapróbálom</button>
        </div>
        <p role="status" aria-live="polite" className="text-sm mt-3">{graded?'Eredmény: '+quizScore+' / '+SZINKOPA_LESSON.questions.length+' helyes.':'A négy válasz megadása után ellenőrizheted a megoldásokat.'}</p>
        <p className="text-xs text-slate-600 mt-3">Ez gyakorlási önellenőrzés, nem hivatalos értékelés és nem kerül automatikusan a profilba.</p>
        <button type="button" className={outlineClass+' mt-3'} onClick={onOpenQuiz}>A meglévő Ritmus fejezetkvíz megnyitása</button>
      </div>
    </section>

    <section id="szinkopa-tanitsd" className={cardClass} aria-labelledby="szinkopa-teach-heading">
      <h4 id="szinkopa-teach-heading" className="text-xl font-bold mb-2">5. Tanítsd meg – egyetemi módszertani feladat</h4>
      <p className="mb-4 text-sm text-slate-700">Tervezd meg egy harmadik osztályban a szinkópa tudatosítását! A következő sorrend mintaként szolgál, nem merev óravázlat.</p>
      <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base">
        {SZINKOPA_LESSON.pedagogy.map(step=><li key={step}>{step}</li>)}
      </ol>
      <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm">
        <strong>Gyakori hibák:</strong> három egyenlő hosszúságú hangot tapsol; a középső negyedből két hangindítást csinál; elveszíti az egyenletes mérőt.
        <p className="mt-2"><strong>Differenciálás:</strong> kezdőknek lassú tempó és nyolcadhely-jelölés; haladóknak más hangmagasság és új dalmotívum.</p>
      </div>
      <p className="mt-4 text-sm font-medium">Reflexiós kérdés: hogyan állapítanád meg, hogy a gyermek valóban a mérőhöz kapcsolva érti a szinkópát, és nem csak utánozza a ritmust?</p>
    </section>

    <section id="szinkopa-tanarseged" className={cardClass} aria-labelledby="szinkopa-ai-heading">
      <h4 id="szinkopa-ai-heading" className="text-xl font-bold mb-3">6. AI Tanársegéd és források</h4>
      <p className="text-sm text-slate-700 mb-3">Az oldal meglévő Tanársegédjétől ezekre kérhetsz forrásalapú magyarázatot. A kérdéseket kimásolhatod; ez a mintafejezet nem nyit új AI-kapcsolatot.</p>
      <ul className="space-y-3">
        {SZINKOPA_LESSON.tutorPrompts.map(prompt=><li key={prompt} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="text-sm mb-2 select-text">{prompt}</p>
          <button type="button" className={outlineClass} onClick={()=>void copyPrompt(prompt)}>Kérdés másolása</button>
        </li>)}
      </ul>
      <p role="status" aria-live="polite" className="text-sm text-indigo-900 my-3">{copyStatus}</p>
      <h5 className="font-semibold mt-5 mb-2">Magyar nyelvű szakmai források</h5>
      <ul className="space-y-3">
        {SZINKOPA_LESSON.sources.map(source=><li key={source.url}>
          <a className="text-indigo-700 hover:underline font-semibold text-sm" href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>
          <p className="text-xs text-slate-600">{source.note}</p>
        </li>)}
      </ul>
      <p className="text-xs text-slate-600 mt-5">A szinkópa fogalma tágabb a bemutatott nyolcad–negyed–nyolcad képletnél. A példák eredeti, helyben szintetizált hangok, nem jogvédett felvételek.</p>
    </section>
  </article>;
};
