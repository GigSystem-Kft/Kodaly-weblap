import React from 'react';
import { RhythmLessonTemplate } from './RhythmLessonTemplate';
import type { RhythmLessonDefinition } from './RhythmLessonTemplate';
import { SZINKOPA_LESSON, SZINKOPA_MUSIC_EXAMPLES } from '../data/szinkopaLesson';

/** Az első, korábban elfogadott Szinkópa lecke – már a közös sablonmotorral. */
const lesson: RhythmLessonDefinition = {
  ...SZINKOPA_LESSON,
  slug: 'szinkopa',
  ariaLabel: 'Interaktív szinkópa mintafejezet',
  listeningInstructions: 'Énekelj vagy tapsolj egyenletes mérőt, miközben a két ritmus szól. Előbb hallgasd, majd nézd meg a kottát!',
  patterns: [
    {id:'egyenletes-nyolcadok',label:'Egyenletes nyolcadok',caption:'ti–ti ti–ti · ½ + ½ + ½ + ½',notes:SZINKOPA_MUSIC_EXAMPLES['egyenletes-nyolcadok']},
    {id:'szinkopa',label:'Szinkópa',caption:'ti–TÁ–ti · ½ + 1 + ½',notes:SZINKOPA_MUSIC_EXAMPLES.szinkopa}
  ],
  theory: 'A szinkópa során egy gyengébb metrikai helyen induló hang átnyúlik a következő erősebb metrikai helyre. Az iskolai alapképlet: nyolcad – negyed – nyolcad.',
  formulas: [
    {label:'Szinkópa · ti–TÁ–ti',sum:'½ + 1 + ½ = 2 negyed',cells:['ti','TÁ indul','TÁ tart','ti']}
  ],
  explanation: 'A hosszú középső hang az első negyed „és” részén indul, és a második negyed elején is tart. Ott nincs új hangindítás. Nem csupán attól lesz szinkópa, hogy a középső hangot hangosabban játsszuk.',
  pedagogyIntro: 'Tervezd meg egy harmadik osztályban a szinkópa tudatosítását! A következő sorrend mintaként szolgál, nem merev óravázlat.',
  commonMistakes: 'Három egyenlő hosszúságú hangot tapsol; a középső negyedből két hangindítást csinál; elveszíti az egyenletes mérőt.',
  differentiation: 'Kezdőknek lassú tempó és nyolcadhely-jelölés; haladóknak más hangmagasság és új dalmotívum.',
  reflection: 'Hogyan állapítanád meg, hogy a gyermek valóban a mérőhöz kapcsolva érti a szinkópát, és nem csak utánozza a ritmust?'
};

export const SzinkopaInteractiveLesson: React.FC<{onOpenQuiz:()=>void}> = ({onOpenQuiz}) =>
  <RhythmLessonTemplate lesson={lesson} onOpenQuiz={onOpenQuiz}/>;
