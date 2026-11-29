/**
 * Curated links from questions to EXISTING first-party interactive exercises.
 * They are related practice recommendations, not new evidence or AI citations.
 * No generated URL or user-provided exercise ID is ever used for navigation.
 */
export interface TutorExercise {
  id:string;
  title:string;
  description:string;
  chapterId:string;
  subchapterId:string;
  exampleId?:string;
  intervalSemitones?:number;
  tonalExampleName?:string;
}

export const TUTOR_EXERCISES:readonly TutorExercise[]=[
  {id:'note-values',title:'Ritmusértékek meghallgatása',description:'Egész, fél, negyed, nyolcad és tizenhatod hangértékek 60 BPM mellett.',chapterId:'ritmus',subchapterId:'ritmus-alapok'},
  {id:'rhythm-patterns',title:'Ritmusképletek kipróbálása',description:'Szinkópa, triola, éles és nyújtott ritmus hangzó példákkal.',chapterId:'ritmus',subchapterId:'ritmuskepsz'},
  {id:'meters',title:'Ütemmutatók és lüktetés',description:'2/4, 3/4, 4/4 és 6/8 gyakorlása, hanggal.',chapterId:'ritmus',subchapterId:'tempo-utem'},
  {id:'accidentals',title:'Módosító jelek a kottában',description:'Keresztek, bék és feloldójel a kromatikus hangsorban.',chapterId:'hangok-kulcsok',subchapterId:'modositok'},
  {id:'solfege',title:'Szolmizáció és transzponálható kotta',description:'Dó–dó′ hangsor, magyar hangnevek és hangnemváltás.',chapterId:'szolmizacio-hangkozok',subchapterId:'szolmizacio-elonyai'},
  {id:'intervals',title:'Hangközök meghallgatása',description:'Hangközök C′ alaphangtól, hangzó összehasonlítással.',chapterId:'szolmizacio-hangkozok',subchapterId:'hangkoz-fajtak'},
  {id:'perfect-fifth',title:'Tiszta kvint meghallgatása',description:'C′–G′, hét félhang.',chapterId:'szolmizacio-hangkozok',subchapterId:'hangkoz-fajtak',intervalSemitones:7},
  {id:'tritone-interval',title:'Tritónusz meghallgatása',description:'Hat félhang távolság két hang között.',chapterId:'szolmizacio-hangkozok',subchapterId:'hangkoz-fajtak',intervalSemitones:6},
  {id:'perfect-fourth',title:'Tiszta kvart meghallgatása',description:'C′–F′, öt félhang.',chapterId:'szolmizacio-hangkozok',subchapterId:'hangkoz-fajtak',intervalSemitones:5},
  {id:'collection-biton',title:'Biton – MusicXML-kotta',description:'Két hangból álló motívum, interaktív hangjegyekkel.',chapterId:'hangkeszletek',subchapterId:'ton-hangkeszlet',exampleId:'biton'},
  {id:'collection-triton',title:'Triton – MusicXML-kotta',description:'Háromhangú hangkészlet: lá–szó–mi.',chapterId:'hangkeszletek',subchapterId:'ton-hangkeszlet',exampleId:'triton'},
  {id:'collection-tetraton',title:'Tetraton – MusicXML-kotta',description:'Négyhangú hangkészlet hangzó kottaképpel.',chapterId:'hangkeszletek',subchapterId:'ton-hangkeszlet',exampleId:'tetraton'},
  {id:'collection-pentaton',title:'Pentaton – MusicXML-kotta',description:'Ötfokú hangkészlet: dó–ré–mi–szó–lá.',chapterId:'hangkeszletek',subchapterId:'ton-hangkeszlet',exampleId:'pentaton'},
  {id:'collection-bichord',title:'Bichord – szomszédos hangok',description:'Két egymás melletti diatonikus hang.',chapterId:'hangkeszletek',subchapterId:'chord-hangkeszlet',exampleId:'bichord'},
  {id:'collection-trichord',title:'Trichord – szomszédos hangok',description:'Három egymás melletti diatonikus hang.',chapterId:'hangkeszletek',subchapterId:'chord-hangkeszlet',exampleId:'trichord'},
  {id:'collection-pentachord',title:'Pentachord – szomszédos hangok',description:'Öt egymás melletti diatonikus hang.',chapterId:'hangkeszletek',subchapterId:'chord-hangkeszlet',exampleId:'pentachord'},
  {id:'collection-hexachord',title:'Hexachord – szomszédos hangok',description:'Hat egymás melletti diatonikus hang; Guido-féle hangsor.',chapterId:'hangkeszletek',subchapterId:'chord-hangkeszlet',exampleId:'hexachord'},
  {id:'pentatonic-melodies',title:'Ötfokú dallamok MusicXML-kottával',description:'Emelkedő, ereszkedő, ugrásos és hullámzó pentaton motívumok.',chapterId:'hangkeszletek',subchapterId:'pentaton-gyakorlat',exampleId:'penta-felfele'},
  {id:'major-scales',title:'Dúr hangsorok meghallgatása',description:'C-, G-, D-, F- és B-dúr hangsorok, hangonként.',chapterId:'hetfoku-hangsorok',subchapterId:'dúr-es-modalis'},
  {id:'g-major-scale',title:'G-dúr hangsor meghallgatása',description:'Az Fisz előjegyzéssel megszólaló G-dúr hangsor.',chapterId:'hetfoku-hangsorok',subchapterId:'dúr-es-modalis',tonalExampleName:'G-dúr'},
  {id:'circle-fifths',title:'Kvintkör interaktív szemléltetése',description:'A dúr hangnemek és az előjegyzések kapcsolata.',chapterId:'hetfoku-hangsorok',subchapterId:'dúr-es-modalis'},
  {id:'minor-scales',title:'A háromféle a-moll meghallgatása',description:'Természetes, harmonikus és dallamos moll.',chapterId:'hetfoku-hangsorok',subchapterId:'moll-hangsorok'},
  {id:'harmonic-minor',title:'Harmonikus a-moll',description:'A VII. fok emelt alakját hallhatod.',chapterId:'hetfoku-hangsorok',subchapterId:'moll-hangsorok',tonalExampleName:'Harmonikus a-moll'},
  {id:'melodic-minor',title:'Dallamos a-moll',description:'Felszálló és leszálló dallamos moll.',chapterId:'hetfoku-hangsorok',subchapterId:'moll-hangsorok',tonalExampleName:'Melodikus a-moll'},
  {id:'triads',title:'Hármashangzatok és fordításaik',description:'Dúr, moll, szűkített és bővített akkordok.',chapterId:'hetfoku-hangsorok',subchapterId:'harmashangzatok'}
];

/** Fold Hungarian diacritics before testing word-boundary-safe music aliases. */
export function tutorExerciseQuery(text:string):string {
  return text.toLocaleLowerCase('hu-HU').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
}

/**
 * Conservative, deterministic matching. Only recommend practice in a
 * successful answer and on a topic explicitly present in the learner's
 * question (not merely an incidental word in a retrieved OCR passage).
 */
export function recommendTutorExercises(question:string,answer:string):TutorExercise[]{
  if(!answer.trim() || /^(?:Erre a kérdésre most nem találtam|Nem találtam eléggé releváns|Hálózati hiba|Sajnálom)/i.test(answer.trim()))return [];
  const q=tutorExerciseQuery(question);
  const suggestions:string[]=[];
  const add=(id:string)=>{if(!suggestions.includes(id))suggestions.push(id);};
  if(/\b(?:kvintkor|kvintkorr|kvintkorrol|elojegyzesek kapcsolata)\b/.test(q))add('circle-fifths');
  if(/\b(?:triad|harmashangzat|akkordfajta|akkordforditas|akkordok)\w*/.test(q))add('triads');
  if(/\b(?:harmonikus|osszhangzatos)\s+(?:a-)?moll/.test(q))add('harmonic-minor');
  else if(/\b(?:dallamos|melodikus)\s+(?:a-)?moll/.test(q))add('melodic-minor');
  else if(/\b(?:moll|mollhangsor|mollskala)\w*/.test(q))add('minor-scales');
  if(/\bg[\s-]*dur(?:ban|nak|rol|hangsor)?\b/.test(q))add('g-major-scale');
  else if(/\b(?:dur|major)\s*(?:hangsor|skala)?\b/.test(q))add('major-scales');
  if(/\b(?:szinkop|triola|nyujtott ritmus|eles ritmus|ritmuskeplet)\w*/.test(q))add('rhythm-patterns');
  else if(/\b(?:ritmusertek|hangert|negyedhang|nyolcadhang|tizenhatod)\w*/.test(q))add('note-values');
  if(/(?:\b[234]\s*\/\s*4\b|\b6\s*\/\s*8\b|\butemmutato\w*|\butemfajta\w*)/.test(q))add('meters');
  if(/\b(?:modositojel|modosito jel|feloldojel|kromatikus)\w*/.test(q))add('accidentals');
  if(/\b(?:tiszta kvint|szukitett kvint)\b/.test(q))add('perfect-fifth');
  else if(/\b(?:tritonusz|bovitett kvart|szukitett kvint)\w*/.test(q))add('tritone-interval');
  else if(/\btiszta kvart\b/.test(q))add('perfect-fourth');
  else if(/\b(?:hangkoz|szekund|terc|kvart|kvint|szext|szeptim|oktav)\w*/.test(q))add('intervals');
  // Triton (3 pitches) is not tritónusz (6 semitones).
  const collections:[RegExp,string][]=[
    [/\bhexachord\w*|\bhexakord\w*/,'collection-hexachord'],
    [/\bpentachord\w*|\bpentakord\w*/,'collection-pentachord'],
    [/\btrichord\w*|\btrikord\w*/,'collection-trichord'],
    [/\bbichord\w*|\bbikord\w*/,'collection-bichord'],
    [/\bbiton\w*/,'collection-biton'],
    [/\btetraton\w*/,'collection-tetraton'],
    [/\btriton(?!usz)\w*/,'collection-triton']
  ];
  for(const [pattern,id] of collections)if(pattern.test(q))add(id);
  if(/\b(?:pentaton|pentatonia|pentatonikus|otfoku)\w*/.test(q)){
    add('collection-pentaton');
    if(/\b(?:dallam|motivum|gyakorlat|emelkedo|ereszkedo|hullamzo)\w*/.test(q))add('pentatonic-melodies');
  }
  if(/\b(?:relativ szolmizac|szolmizac|abszolut hangnev|do re mi|transzponal)\w*/.test(q))add('solfege');
  return suggestions.slice(0,2).map(id=>TUTOR_EXERCISES.find(exercise=>exercise.id===id)!).filter(Boolean);
}
