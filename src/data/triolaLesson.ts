import type { RhythmLessonDefinition } from '../components/RhythmLessonTemplate';

/** Hallásfelismerés: ugyanazon G-hang, azonos 2/4-es hossz, csak az osztás más. */
export const TRIOLA_MUSIC_EXAMPLES = {
  'egyenletes-nyolcadok': [
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:240,type:'eighth'},
    {pitch:'G4',duration:240,type:'eighth'}
  ],
  'triola-ket-negyed': [
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true},
    {pitch:'G4',duration:160,type:'eighth',triplet:true}
  ]
} as const;

/** Harmadik interaktív mintafejezet: a negyed két- és háromrészes osztása. */
export const TRIOLA_LESSON: RhythmLessonDefinition = {
  id:'ritmus-triola',
  slug:'triola',
  ariaLabel:'Interaktív triola mintafejezet',
  title:'A triola – három egyenlő hang egy negyed alatt',
  prerequisite:'Előismeret: negyed, nyolcad, egyenletes mérő, 2/4-es ütem.',
  goals:[
    'Hallás után felismered, hogy egy negyedben két egyenes nyolcad vagy három triolanyolcad szólal-e meg.',
    'Megérted a 3:2 osztás jelölését, és 2/4-ben helyesen olvasol két egymást követő nyolcadtriolát.',
    'Óratervezéskor el tudod választani a hangok egyenletes hármas osztását a mérőütések rendjétől.'
  ],
  listeningInstructions:'Járj vagy tapsolj két egyenletes negyed-mérőütést! Az egyik példában negyedenként két nyolcad, a másikban három triolanyolcad szól. A hangmagasság és a teljes 2/4-es ütem hossza ugyanaz.',
  patterns:[
    {id:'egyenletes-nyolcadok',label:'Kettős osztás – négy nyolcad',caption:'ti–ti | ti–ti · 2 + 2 hangindítás',notes:TRIOLA_MUSIC_EXAMPLES['egyenletes-nyolcadok']},
    {id:'triola-ket-negyed',label:'Hármas osztás – két triola',caption:'TRI–O–LA | TRI–O–LA · 3 + 3 hangindítás',notes:TRIOLA_MUSIC_EXAMPLES['triola-ket-negyed']}
  ],
  theory:'A nyolcadtriola három egyenlő időtartamú nyolcadjellegű hangból áll, amelyek kettő szabályos nyolcad – vagyis egy negyed – idejét töltik ki. A kottán a csoport fölötti 3-as jelzi az eltérő osztást. Két nyolcadtriola egy 2/4-es ütemben összesen hat hangindítást jelent, de a mérő továbbra is két negyed.',
  formulas:[
    {
      label:'Egyenletes nyolcadok · kettős osztás',
      sum:'2 + 2 hang = 2 negyed',
      cells:['ti','ti','ti','ti']
    },
    {
      label:'Két nyolcadtriola · hármas osztás',
      sum:'3 + 3 triolanyolcad = 2 negyed',
      beatLabels:['1','⅓','⅔','2','⅓','⅔'],
      cells:['TRI','O','LA','TRI','O','LA']
    }
  ],
  explanation:'A két metrikai negyed eleje ugyanott marad. A kettős osztásban minden negyeden belül a 0. és ½ részén történik hangindítás; a triolában a 0., ⅓ és ⅔ időhelyeken. A triola nem egyszerűen gyorsabban megszólaltatott három hang: az adott mérőütésen belül egyenlő 3:2 arányú osztás. Nem azonos a 6/8-os ütemmel, amelynek más a lejegyzett ütemmutatója és a tipikus pontozottnegyed-lüktetése.',
  cards:[
    {front:'Mi a nyolcadtriola?',back:'Három egyenlő triolanyolcad két szabályos nyolcad – azaz egy negyed – ideje alatt.'},
    {front:'Mit jelent a kottán a triolacsoport fölötti 3-as?',back:'A rendes kettős osztás helyén három egyenlő hangot kell megszólaltatni (3:2 arány).'},
    {front:'Hány hangindítás van két egymást követő nyolcadtriolában?',back:'Hat, három az első és három a második negyed alatt.'},
    {front:'Mi történik a negyed-mérővel triola közben?',back:'Egyenletes marad; csak a mérőütésen belüli hangosztás változik.'},
    {front:'A 2/4-es triola és a 6/8-as ütem ugyanaz?',back:'Nem. A triola a 2/4 negyedének kivételes hármas osztása; 6/8-ban tipikusan két pontozott negyednyi egységet érzékelünk.'}
  ],
  matches:[
    {id:'dupla',name:'Kettős osztás',value:'2 nyolcad / 1 negyed'},
    {id:'triola',name:'Hármas osztás',value:'3 triolanyolcad / 1 negyed'},
    {id:'meres',name:'A metrum',value:'Az egyenletes negyed-lüktetés'}
  ],
  questions:[
    {
      text:'Egy negyed idejét hány egyenlő nyolcadtriola-hang tölti ki?',
      options:['Kettő','Három','Hat'],
      correctIndex:1,
      explanation:'Három triolanyolcad hang szólal meg két normál nyolcad ideje alatt.'
    },
    {
      text:'Hány hangindítás történik a 2/4-es példában két nyolcadtriola esetén?',
      options:['Négy','Öt','Hat'],
      correctIndex:2,
      explanation:'Egy negyed alatt három, két negyed alatt összesen hat triolahang indul.'
    },
    {
      text:'Mi marad változatlan, amikor kettős osztásról triolára váltunk?',
      options:['A két negyed mérőütésének időpontja','A hangindítások száma','Az ütemmutató automatikusan 6/8 lesz'],
      correctIndex:0,
      explanation:'Mindkét 2/4-es ritmus ugyanannyi ideig tart, és ugyanazt a két negyedet osztja föl.'
    },
    {
      text:'Hogyan érdemes elkezdeni a triola tudatosítását?',
      options:['Mérő nélkül, lehetőleg maximális tempóban','Ismert zenei motívumban és mozgásban átélt egyenletes mérővel','Csak a 3-as kottajel megtanulásával'],
      correctIndex:1,
      explanation:'Az állandó mérő mellett megtapasztalt kettős és hármas osztás megkönnyíti a pontos zenei felismerést.'
    }
  ],
  pedagogyIntro:'Készíts összehasonlító, énekes és mozgásos ritmusfeladatot alapfokú ének-zene órára, ahol a tanulók előbb érzékelik, majd tudatosítják a kettős és hármas osztás különbségét!',
  pedagogy:[
    'Előkészítés: ismert dallam vagy ritmusmotívum, egyenletes negyed-mérő járással és tapssal.',
    'Megfigyelés: ugyanannyi mérőütés alatt két, majd három egyenlő hang felismerése hallással.',
    'Ritmuskiemelés: kettes és hármas szótagolás váltogatása (ti–ti és TRI–O–LA) állandó tempó mellett.',
    'Tudatosítás: egy negyeden belül a kettős (2) és a 3:2 arányú hármas osztás összevetése; a triolacsoport fölötti 3-as kottajel értelmezése.',
    'Alkalmazás: visszatapsolás, kétnegyedes kottapéldák, majd rövid dallammotívumban triolák felismerése.',
    'Ellenőrzés és differenciálás: titkos hangzó összevetés, lassú tempójú gyakorlat, haladóknál saját ritmussor alkotása.'
  ],
  commonMistakes:'Három hangot ugyanakkora ideig játszik, mint három rendes nyolcadot; a triolát gyorsulással helyettesíti; elveszíti a mérőütést; a triolacsoport 3-as számát összetéveszti az ütemmutatóval.',
  differentiation:'Kezdőknek 60 BPM, lassú egymásra építés és mozgás; haladóknak azonos ritmus különböző hangmagasságokon, triolák váltogatása normál nyolcadokkal.',
  reflection:'Hogyan tudod ellenőrizni, hogy a gyermek valóban három egyenlő részre osztotta a mérőütést, és nem csak gyorsabban mondta ki a TRI–O–LA szótagokat?',
  tutorPrompts:[
    'Miben különbözik egy negyed két nyolcados és három nyolcadtriolás felosztása?',
    'Tervezz tanítási sorrendet a triola bevezetéséhez, állandó mérőütéssel és mozgással!',
    'Miért nem jelenti automatikusan a 6/8-os ütemet az, hogy a 2/4-es kottában hat triolanyolcad szerepel?'
  ],
  sources:[
    {title:'Ének-zene tantárgy-pedagógia',url:'https://real.mtak.hu/193425/1/Enek_zene_tantargypedagogia.pdf',note:'Ritmusészlelés, zenei tapasztalat és a ritmikai tudatosítás módszertani háttere.'},
    {title:'ELTE TÓK – Ritmikai ismeret átadása',url:'https://www.tok.elte.hu/dstore/document/329562/03_Ritmikai_ism_atadasa_10_08_DA.pdf',note:'A tapasztalatból és ismert dalanyagból kiinduló, fokozatos ritmustanítás.'}
  ]
};
