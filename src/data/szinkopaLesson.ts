import { rhythmScoreMusicXml } from '../utils/rhythmScoreMusicXml';

/** Újrafelhasználható, magyar nyelvű interaktív leckesablon első példája. */
export const SZINKOPA_LESSON = {
  id: 'ritmus-szinkopa',
  title: 'A szinkópa – amikor a hangsúly elmozdul',
  prerequisite: 'Előismeret: egyenletes lüktetés, negyed és nyolcad, 2/4-es ütem.',
  goals: [
    'Hallás után megkülönbözteted az egyenletes nyolcadokat és a szinkópát.',
    'Megmutatod, hol történnek a hangindítások a 2/4-es mérőütéseihez képest.',
    'Megtervezel egy énekes és mozgásos szinkópa-tudatosító gyakorlatot.'
  ],
  cards: [
    { front: 'Mit jelent a szinkópa?', back: 'Gyengébb metrikai helyen induló hang átnyúlik egy következő erősebb metrikai helyre.' },
    { front: 'Mi a magyar iskolai szinkópaképlet?', back: 'Nyolcad – negyed – nyolcad, azaz ti–TÁ–ti.' },
    { front: 'Mennyi a képlet hossza?', back: '½ + 1 + ½ = 2 negyed, tehát egy 2/4-es ütem.' },
    { front: 'Mi történik a második negyed elején?', back: 'A középső hang még tart: nem keletkezik új hangindítás.' }
  ],
  matches: [
    { id: 'szinkopa', name: 'Szinkópa', value: '½ + 1 + ½' },
    { id: 'nyujtott', name: 'Nyújtott ritmus', value: '1½ + ½' },
    { id: 'eles', name: 'Éles ritmus', value: '½ + 1½' }
  ],
  questions: [
    {
      text: 'Mennyi a ti–TÁ–ti ritmusképlet teljes időtartama?',
      options: ['Másfél negyed', 'Két negyed', 'Három negyed'],
      correctIndex: 1,
      explanation: 'A nyolcad (½), negyed (1) és nyolcad (½) összege 2 negyed.'
    },
    {
      text: 'Hol indul a középső hang a 2/4-es alapképletben?',
      options: ['Az első negyed második nyolcadján', 'A második negyed elején', 'Az ütemvonalon'],
      correctIndex: 0,
      explanation: 'Az „1 és 2 és” számlálásban az első „és”-nél kezdődik, és átér a második mérőütésre.'
    },
    {
      text: 'Mi lehet jó első lépés a szinkópa tanításakor?',
      options: ['Szabály bemagoltatása', 'Ismert dalmotívum ritmusának megtapasztalása', 'Bonyolult diktálás'],
      correctIndex: 1,
      explanation: 'A tapasztalat és a már ismert zenei anyag előkészíti a fogalom tudatosítását.'
    },
    {
      text: 'Mitől lesz szinkópás a középső hang?',
      options: ['Mindig magasabb hangon szól', 'Gyengébb helyen indul és a következő erős metrikai helyre nyúlik', 'Feltétlenül fortissimo'],
      correctIndex: 1,
      explanation: 'A lényeg a hangindítás és a metrum viszonya, nem a hangerő vagy a hangmagasság.'
    }
  ],
  pedagogy: [
    'Előkészítés: ismert dalmotívumot énekelnek, mozgással és egyenletes mérővel.',
    'Megfigyelés: az egyenletes nyolcadok és a szinkópás változat hallásos összevetése.',
    'Ritmuskiemelés: előbb járás vagy mérőütés, majd taps és ritmusszótag.',
    'Tudatosítás: ti–TÁ–ti, a négy nyolcadhely és a 2/4-es kottakép kapcsolata.',
    'Alkalmazás: visszaéneklés, ritmusolvasás és ritmusdiktálás ismert anyagon.',
    'Ellenőrzés és differenciálás: lassú tempó, vizuális támasz, majd új példák.'
  ],
  tutorPrompts: [
    'Miért jelent szinkópát a ti–TÁ–ti képlet? Mutasd meg a 2/4-es mérőhöz képest!',
    'Tervezz ötperces szinkópa-tudatosítást harmadik osztály számára, ismert dalból kiindulva!',
    'Miben különbözik a szinkópa a nyújtott és az éles ritmustól?'
  ],
  sources: [
    { title: 'Ének-zene tantárgy-pedagógia', url: 'https://real.mtak.hu/193425/1/Enek_zene_tantargypedagogia.pdf', note: 'Ritmikai ismeretek tudatosítása (nyomtatott 69–71. oldal).' },
    { title: 'ELTE TÓK – Ritmikai ismeret átadása', url: 'https://www.tok.elte.hu/dstore/document/329562/03_Ritmikai_ism_atadasa_10_08_DA.pdf', note: 'Új zenei elem tapasztalatra építő tanítása, szinkópa.' },
    { title: 'Kodály Intézet – A kutatás záró eredményei', url: 'https://kodaly.hu/kodaly_mta-lfze/a-kutatas-zaro-eredmenyeinek-osszefoglalasa-122203', note: 'Dinamikus ének-zene tanulás – pedagógiai háttér.' }
  ]
} as const;

/** Egyetlen hiteles hanglista: kottakép, teljes lejátszás, kottafej-kattintás. */
export const SZINKOPA_MUSIC_EXAMPLES = {
  'egyenletes-nyolcadok': [
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:240,type:'eighth'}
  ],
  'szinkopa': [
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:480,type:'quarter'},
    {pitch:'G4',duration:240,type:'eighth'}
  ]
} as const;

/** Kompatibilis belépési pont; a két ritmusfejezet ugyanazt a MusicXML-motort használja. */
export function szinkopaScoreMusicXml(id: keyof typeof SZINKOPA_MUSIC_EXAMPLES): string {
  return rhythmScoreMusicXml(SZINKOPA_MUSIC_EXAMPLES[id]);
}
