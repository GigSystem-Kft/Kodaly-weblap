import type { RhythmLessonDefinition } from '../components/RhythmLessonTemplate';

/** Ugyanazon G-hangon megszólaló két képlet: a hallgató csak a ritmus alapján dönt. */
export const NYUJOTT_ELES_MUSIC_EXAMPLES = {
  nyujtott: [
    {pitch:'G4',duration:720,type:'quarter',dotted:true},
    {pitch:'G4',duration:240,type:'eighth'}
  ],
  eles: [
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:720,type:'quarter',dotted:true}
  ]
} as const;

/** Második interaktív mintafejezet: a Szinkópával azonos pedagógiai és technikai szerkezet. */
export const NYUJOTT_ELES_LESSON: RhythmLessonDefinition = {
  id: 'ritmus-nyujtott-eles',
  slug: 'nyujtott-eles',
  ariaLabel: 'Interaktív nyújtott és éles ritmus mintafejezet',
  title: 'Nyújtott és éles ritmus – a pontozás szerepe',
  prerequisite: 'Előismeret: negyed, nyolcad, pontozás; egyenletes mérő és 2/4-es ütem.',
  goals: [
    'Megkülönbözteted hallás és kottakép alapján a TÁM–ti és a ti–TÁM ritmusképletet.',
    'Megmutatod, hogy a pontozott negyed másfél negyedet ér, és mindkét képlet két negyed hosszú.',
    'Megtervezel egy énekes, mozgásos ritmusfelismerő gyakorlatot, amely az egyenletes mérőből indul ki.'
  ],
  listeningInstructions: 'Először hallgass, és járással vagy tapssal tartsd az egyenletes mérőt! A két példa hangmagassága azonos, kizárólag a hangindítások időpontja változik.',
  patterns: [
    {id:'nyujtott',label:'Nyújtott ritmus',caption:'TÁM–ti · 1½ + ½',notes:NYUJOTT_ELES_MUSIC_EXAMPLES.nyujtott},
    {id:'eles',label:'Éles ritmus',caption:'ti–TÁM · ½ + 1½',notes:NYUJOTT_ELES_MUSIC_EXAMPLES.eles}
  ],
  theory: 'A pontozott hangérték az alapértékhez annak felét adja hozzá. A pontozott negyed ezért 1½ negyednyi időtartamú. Nyújtott ritmusban a hosszabb hang áll elöl (TÁM–ti); éles ritmusban a rövidebb hang áll elöl (ti–TÁM). A hangindítások sorrendje változik, de mindkét képlet egy teljes 2/4-es ütemet tölt ki.',
  formulas: [
    {label:'Nyújtott · TÁM–ti',sum:'1½ + ½ = 2 negyed',cells:['TÁM indul','TÁM tart','TÁM tart','ti']},
    {label:'Éles · ti–TÁM',sum:'½ + 1½ = 2 negyed',cells:['ti','TÁM indul','TÁM tart','TÁM tart']}
  ],
  explanation: 'Az „1 és 2 és” számlálásban a nyújtott ritmus második hangja a második negyed „és” részén indul. Az éles ritmus második, hosszú hangja már az első negyed „és” részén indul, és a második mérőütésen át kitart. A hosszú hangot nem bontjuk külön hangindításokra; a metrum közben egyenletes marad.',
  cards: [
    {front:'Mennyi egy pontozott negyed időtartama?',back:'Másfél negyed: 1 + ½. A pont az alapérték felét adja hozzá.'},
    {front:'Mi a nyújtott ritmus iskolai képlete?',back:'Pontozott negyed + nyolcad, TÁM–ti, vagyis 1½ + ½.'},
    {front:'Mi az éles ritmus iskolai képlete?',back:'Nyolcad + pontozott negyed, ti–TÁM, vagyis ½ + 1½.'},
    {front:'Miben közös a nyújtott és az éles ritmus?',back:'Mindkettő két hangindításból áll és két negyednyi időtartamot tölt ki.'},
    {front:'Hogyan ismered fel hallás után a kettőt?',back:'A nyújtottban a második hangindítás később (2 és), az élesben korábban (1 és) történik.'}
  ],
  matches: [
    {id:'nyujtott',name:'Nyújtott ritmus',value:'1½ + ½'},
    {id:'eles',name:'Éles ritmus',value:'½ + 1½'},
    {id:'szinkopa',name:'Szinkópa',value:'½ + 1 + ½'}
  ],
  questions: [
    {
      text:'Mennyi a pontozott negyed időtartama?',
      options:['Fél negyed','Másfél negyed','Két negyed'],
      correctIndex:1,
      explanation:'A negyedhez annak felét adjuk hozzá: 1 + ½ = 1½ negyed.'
    },
    {
      text:'Melyik a nyújtott ritmus alapképlete?',
      options:['Nyolcad + pontozott negyed','Pontozott negyed + nyolcad','Nyolcad + negyed + nyolcad'],
      correctIndex:1,
      explanation:'A TÁM–ti hosszú hanggal kezdődik: 1½ + ½.'
    },
    {
      text:'A 2/4-es éles ritmusban mikor indul a hosszú második hang?',
      options:['Az első negyed „és” részén','A második negyed „és” részén','A következő ütem elején'],
      correctIndex:0,
      explanation:'A rövid első nyolcad után, az első „és”-nél indul a másfél negyedig tartó második hang.'
    },
    {
      text:'Mi a nyújtott és az éles ritmus tanításának jó első lépése?',
      options:['Kizárólag a szabály leírása','Mérővel kísért ismert dal vagy ritmusmotívum megfigyelése','Rögtön összetett ritmusdiktálás'],
      correctIndex:1,
      explanation:'A hallási és mozgásos megtapasztalás előkészíti az új hangérték tudatosítását.'
    }
  ],
  pedagogyIntro:'Tervezz nyújtott és éles ritmust összehasonlító rövid foglalkozást alapfokú ének-zene órára, egy ismert dalmotívumból kiindulva!',
  pedagogy: [
    'Előkészítés: ismert dal ritmusának éneklése, mérőütés érzékeltetése járással vagy mozgással.',
    'Megfigyelés: két eltérő hangindítású motívum hallásos összevetése azonos tempóban.',
    'Ritmuskiemelés: a hosszú és rövid hangok időtartamának tapsolása, mérővel párhuzamosan.',
    'Tudatosítás: a pontozott negyed értékének levezetése, TÁM–ti és ti–TÁM ritmusszótagok, kottaképpel.',
    'Alkalmazás: azonos hangmagasságú minták, majd új dalmotívumok visszatapsolása és lejegyzése.',
    'Ellenőrzés és differenciálás: hallás utáni választás, lassú tempójú visszajelzés, önálló rövid motívum alkotása.'
  ],
  commonMistakes:'A hosszú hangot két külön hangindításnak veszi; elfelejti a pontozás felét; felcseréli a két ritmus második hangjának belépését; a mérőt is a ritmushoz gyorsítja vagy lassítja.',
  differentiation:'Kezdőknek 60 BPM és jelölt négy nyolcadhely, mozgás és ritmusszótag; haladóknak azonos ritmus különböző hangmagasságokon, majd saját dallammotívumban.',
  reflection:'Milyen hallási és mozgásos jelből látható, hogy a gyermek nem csak a TÁM–ti szótagsort utánozza, hanem a hangidőt és a mérőt is érti?',
  tutorPrompts:[
    'Hogyan vezethető le a pontozott negyed időértéke egy 2/4-es ütemben? Mutasd meg a nyolcadhelyeket!',
    'Készíts ötperces, ismert dalra épülő nyújtott–éles ritmus-összehasonlító módszertani feladatot!',
    'Hasonlítsd össze a nyújtott ritmust, az éles ritmust és a szinkópát a mérőütésekhez képest!'
  ],
  sources:[
    {title:'Ének-zene tantárgy-pedagógia',url:'https://real.mtak.hu/193425/1/Enek_zene_tantargypedagogia.pdf',note:'Ritmikai új ismeretek megtapasztalása és tudatosítása; módszertani háttér.'},
    {title:'ELTE TÓK – Ritmikai ismeret átadása',url:'https://www.tok.elte.hu/dstore/document/329562/03_Ritmikai_ism_atadasa_10_08_DA.pdf',note:'A már ismert dalból kiinduló, fokozatos ritmustanítás.'}
  ]
};
