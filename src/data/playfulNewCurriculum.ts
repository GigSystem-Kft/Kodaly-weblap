import type {Flashcard,MatchingPair,QuizQuestion} from '../types';
import {MUSIC_HISTORY_MASTERCLASS} from './musicHistoryMasterclass';
import {ADVANCED_PEDAGOGY_UNITS} from './musicPedagogyAdvanced';

/**
 * Játékos gyakorlóbank a 2026. novemberi 07. és 08. tananyag
 * saját, részletes kiegészítéseihez. Az eredeti könyvek vagy felvételek
 * egyetlen részlete sem kerül bele másolatként.
 *
 * A helyes válasz *egy helyen* szerepel: a szókártya, párosító és teszt
 * ugyanabból a szakmailag összehangolt feladatból áll elő.
 */
export interface PlayfulDrill{
 id:string;chapterId:'zenetortenet'|'pedagogia';category:string;
 term:string;answer:string;question:string;wrong:readonly [string,string,string];
 why:string;sourceId:string;
}
const historyCategory='Zenetörténet – hangzó jelenségek';
const pedagogyCategory='Ének-zene tantárgy-pedagógia – óragyakorlat';
const history:PlayfulDrill[]=[
 {id:'hist-ancient',chapterId:'zenetortenet',category:historyCategory,sourceId:'kezdetek',
  term:'Ókori hangzás – történeti rekonstrukció',answer:'Fennmaradt források mai előadói értelmezése, nem ókori hangfelvétel.',
  question:'Miért nevezzük a Szeikilosz-dallam mai megszólaltatását rekonstrukciónak?',
  wrong:['Mert teljes ókori hangfelvétel maradt fenn.','Mert a kottát kizárólag reneszánsz korban írták.','Mert a hangszerek mai felvételei pontosan kétezer évesek.'],
  why:'A leletből a lejegyzett dallam vizsgálható, de a hangszerelés és az előadás részben modern döntés.'},
 {id:'hist-monody',chapterId:'zenetortenet',category:historyCategory,sourceId:'kozepkor',
  term:'Középkori monódia',answer:'Egyetlen önálló dallamvonal; egyszerre többen is énekelhetik.',
  question:'Mi a lényeg a középkori egyszólamúság hallásakor?',
  wrong:['Mindig egyetlen énekes adja elő.','Két eltérő dallam indul ugyanakkor.','Csak billentyűs hangszeren adható elő.'],
  why:'Az egyszólamúság a zenei szólamok számáról, nem az előadók számáról szól.'},
 {id:'hist-organum',chapterId:'zenetortenet',category:historyCategory,sourceId:'kozepkor',
  term:'Organum – kétszólamú modell',answer:'Egy dallamhoz további, vele együtt szóló dallamvonal kapcsolódik.',
  question:'Mit hallhatsz az organum legegyszerűbb két szólamú oktatómodelljében?',
  wrong:['Egyetlen dallamot kíséret nélkül.','Csak szüneteket, hangmagasság nélkül.','Kizárólag egymás után megszólaló akkordblokkokat.'],
  why:'A 07. fejezet saját példája az egy- és kétszólamú mozgás megkülönböztetését segíti, nem történeti hangrekonstrukció.'},
 {id:'hist-homophony',chapterId:'zenetortenet',category:historyCategory,sourceId:'reneszansz',
  term:'Homofón szövet – tanulói hangmodell',answer:'A több hang nagyjából együtt vált; az akkordikus mozgás kerül előtérbe.',
  question:'Melyik megfigyelés illik a reneszánsz összehasonlító homofón modelljéhez?',
  wrong:['A második szólam két ütemmel később indítja ugyanazt a motívumot.','Csak egyetlen hang szól egyszerre.','Az ütem hét nyolcadból áll 2+2+3 csoportban.'],
  why:'A 07. fejezet két hangmodellje a homofón együttmozgást és az eltolt imitációs belépést állítja szembe.'},
 {id:'hist-imitation',chapterId:'zenetortenet',category:historyCategory,sourceId:'reneszansz',
  term:'Imitáció – eltolt szólamindítás',answer:'Az egyik motívum később egy másik szólamban is felhangzik.',
  question:'Mikor beszélhetünk imitációról a reneszánsz többszólamúságban?',
  wrong:['Amikor minden hang azonos időben vált akkordot.','Amikor az ének szigorúan egyszólamú.','Amikor minden hangszer azonos hangmagasságon játszik.'],
  why:'Az imitációban rokon dallamfordulatok egymást követő szólamindításait követjük.'},
 {id:'hist-sequence',chapterId:'zenetortenet',category:historyCategory,sourceId:'barokk',
  term:'Barokk szekvenciamodell',answer:'Rokon motívum ismétlődik új hangmagassági szinten.',
  question:'Mi történik a barokk szekvenciát bemutató saját hangmodellben?',
  wrong:['Egyetlen akkord változatlanul tart a végéig.','Minden ütemben elnémul a basszus és a dallam.','A hangszínek helyett a szöveg versszakai váltakoznak.'],
  why:'A szekvencia lényege a dallami-harmóniai fordulat más magassági szinten való ismétlése.'},
 {id:'hist-continuo',chapterId:'zenetortenet',category:historyCategory,sourceId:'barokk',
  term:'Basso continuo – kíséreti alapelv',answer:'Basszusvonalra épülő, gyakran harmóniákat is megvalósító kíséret.',
  question:'Melyik jellemzés pontos a basso continuo szerepére?',
  wrong:['Egyetlen magas szólóhangszer futama kíséret nélkül.','A zenemű kötelezően egyszólamú éneke.','A szimfónia kötelező négy tételes szerkezete.'],
  why:'A 07. fejezet a continuo-kíséretet a gyorsabb felső dallamtól elkülöníthető mély szólamként szemlélteti.'},
 {id:'hist-phrase',chapterId:'zenetortenet',category:historyCategory,sourceId:'klasszika',
  term:'Klasszikus kérdés–felelet frázis',answer:'Két összetartozó dallami egység, érzékelhető lezárással.',
  question:'Mit kell megfigyelni a klasszikus kérdés–felelet hangmodellben?',
  wrong:['Az elektromos hangszerek időbeli fejlődését.','A kizárólag hét nyolcadra tagolt súlyrendeket.','A gregorián énekek latin szövegének fordítását.'],
  why:'A frázisformálás és a jól érzékelhető zárás a klasszikus korszak egyik hasznos hallgatási szempontja.'},
 {id:'hist-motif',chapterId:'zenetortenet',category:historyCategory,sourceId:'klasszika',
  term:'Motivikus feldolgozás',answer:'Egy rövid, felismerhető zenei ötlet átalakítva tér vissza.',
  question:'Mi tesz felismerhetővé egy motívumot eltérő hangmagasságon is?',
  wrong:['Csak az azonos előadói ruházat.','A kizárólagos egyszólamúság.','A zenei művek keletkezésének pontos évszáma.'],
  why:'A ritmikai és dallami azonosság részben átalakítás után is megőrizhető.'},
 {id:'hist-cantabile',chapterId:'zenetortenet',category:historyCategory,sourceId:'romantika',
  term:'Cantabile – romantikus dallamív modellje',answer:'Éneklő, nagyobb ívben mozgó dallam megfigyelhető tetőponttal.',
  question:'Melyik hallgatási szempont kapcsolódik a romantikus cantabile modellhez?',
  wrong:['Két identikus dobütés szigorú váltakozása.','A neumaírás másolásának technikája.','Csak egyetlen ismételt, hangsúlyos hang.'],
  why:'A 07. fejezet saját romantikus modellje a dallam tetőpontját és a dinamikai ívet emeli ki.'},
 {id:'hist-chromatic',chapterId:'zenetortenet',category:historyCategory,sourceId:'romantika',
  term:'Kromatikus színezés',answer:'Félhanglépések alkalmazása a dallami vagy harmóniai mozgásban.',
  question:'Mit hallhatunk a kromatikus romantikus oktatómodellben?',
  wrong:['Kizárólag egészhangonkénti lépések sorát.','Állandóan megmaradó egyetlen oktávot.','Teljesen hangtalan ritmusimprovizációt.'],
  why:'A romantika részletezésében a kromatika fontos, de nem kizárólagos korszakjegy.'},
 {id:'hist-seven',chapterId:'zenetortenet',category:historyCategory,sourceId:'huszadik',
  term:'2+2+3-as akcentuscsoport',answer:'Hét nyolcad három egyenlőtlen hosszú hangsúlycsoportja.',
  question:'Hogyan csoportosul a 07. fejezet új 7/8-os ritmushangmodellje?',
  wrong:['2+2+2 nyolcadra.','3+3+3 nyolcadra.','4+4 nyolcadra.'],
  why:'Az A hangmodellben mindkét hét nyolcadnyi egység hangsúlyai 2+2+3 rendben térnek vissza.'},
 {id:'hist-ostinato',chapterId:'zenetortenet',category:historyCategory,sourceId:'huszadik',
  term:'Osztinátó',answer:'Rövid zenei képlet kitartó ismétlése egy további zenei réteg alatt.',
  question:'Mit érdemes követni a 20. századi B hangmodellben?',
  wrong:['A minden ütemben teljesen eltűnő mély szólamot.','A kizárólag egyszer megjelenő kíséretet.','Az énekelt versszakok pontos irodalmi szövegét.'],
  why:'A saját hangmodellben visszatérő basszusképlet alatt vagy felett változó hangok mozognak.'},
 {id:'hist-genre',chapterId:'zenetortenet',category:historyCategory,sourceId:'huszadik',
  term:'Népzenei gyűjtés és zeneszerzői feldolgozás',answer:'A népi dallam dokumentálása és új kompozícióban való felhasználása két külön tevékenység.',
  question:'Mi a fontos különbség Bartók és Kodály népzenével kapcsolatos munkájának értelmezésekor?',
  wrong:['A gyűjtés és a feldolgozás teljesen ugyanaz.','A népdalkutatásban nincs szükség forrásadatokra.','Minden 20. századi mű konkrét népdalidézet.'],
  why:'A 07. fejezet hangsúlyozza a történeti forrás és az önálló zeneszerzői mű elválasztását.'}
];
const pedagogy:PlayfulDrill[]=[
 {id:'ped-esztetikai',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'esztetikai',term:'Zenei élményből kiinduló fogalomtanítás',answer:'Hangzó és érzelmi tapasztalat után következik az elnevezés és tudatosítás.',
  question:'Mi legyen egy új zenei jelenség tanításának első lépése kisiskolásoknál?',
  wrong:['A tankönyvi definíció dolgozatszerű másolása.','A szakkifejezések felsorolása hangzás nélkül.','Csak a gyermekek gyorsaságának rangsorolása.'],why:'A 08. fejezet esztétikai nevelési órarészlete a hangzásból és élményből indul ki.'},
 {id:'ped-kepesseg',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'kepesseg',term:'Hallási felismerés és ritmusreprodukció szétválasztása',answer:'A felismerési feladat és a megszólaltatás külön is megfigyelhető és fejleszthető.',
  question:'Hogyan vizsgálható igazságosabban egy gyermek ritmuskészsége?',wrong:['Csak egyetlen tapsverseny alapján.','A véletlenül kiválasztott legnehezebb feladattal.','A ritmus hallási felismerése nélkül, kizárólag írásban.'],why:'A képességekről szóló rész elkülöníti az észlelést, utánzást és alkalmazást.'},
 {id:'ped-transzfer',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'transzfer',term:'Korreláció és okság',answer:'Két teljesítmény együttjárása önmagában nem bizonyít ok-okozati viszonyt.',
  question:'Mit mondhatunk biztosan, ha egy kutatásban a zenélők más területen is jobban teljesítenek?',wrong:['Bizonyított, hogy egyedül a zenélés az oka.','Minden hallgatónál ugyanaz az eredmény várható.','A háttértényezők biztosan nem számítanak.'],why:'A transzferfejezet módszertani óvatosságot, alternatív magyarázatok keresését tanítja.'},
 {id:'ped-kodaly',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'kodaly',term:'Kodály-szemléletű fogalomépítés',answer:'Ismert dalból hangzó felismerés, szolmizáció és csak ezután kottaolvasás.',
  question:'Melyik feladatsorrend szolgálja az ismert pentaton dal tudatosítását?',wrong:['Kottamásolás → vizsga → először éneklés.','Előbb az összes hangsor neve → majd játék.','Hangzó minta nélkül kizárólag magyarázat.'],why:'A 08. fejezet Kodály-példája a belső hallást és az élményszerű éneklést előzi meg a jelöléssel.'},
 {id:'ped-elzmenyek',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'elzmenyek',term:'Első osztályos diagnosztikus énekes játék',answer:'Játékhelyzetben feltárja az eltérő énekes és ritmikai kiindulópontokat.',
  question:'Mi az első osztályos ritmuskör egyik fontos pedagógiai célja?',wrong:['Végleges zenei tehetségrangsor készítése.','Minden gyermek azonnali osztályzása.','Ismeretlen dalokból kizárólag írásbeli vizsga.'],why:'Az óvodából érkező tapasztalatok feltérképezése nem azonos a rangsorolással.'},
 {id:'ped-orafelepites',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'orafelépites',term:'Énekóra világos fejlesztési íve',answer:'Ráhangolás, hangzó élmény, egy célzott tudatosítás és rövid visszacsatolás.',
  question:'Melyik órarészlet-sorrend segíti az egymásra épülő zenetanulást?',wrong:['Négy egymástól független feleltetés.','A tanóra minden percében új szakkifejezés.','Csak adminisztráció és szünet.'],why:'A 08. fejezet 15 perces óravázlata a zenei cél és a megfigyelhető eredmény kapcsolatát mutatja.'},
 {id:'ped-hangkepzes',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'hangkepzes',term:'Kíméletes gyermekhangképzés',answer:'Kényelmes fekvés, természetes légzés és erőlködésmentes közös éneklés.',
  question:'Mi jellemzi a jól vezetett gyermekkori hangképzést?',wrong:['Minél hangosabb, erőltetett éneklés.','Tartós rekedtség ellenére magas hangerő.','Minden hang hosszú kiabálással gyakorolható.'],why:'A 08. fejezet a természetes hangindítást és a hangvédelmet hangsúlyozza.'},
 {id:'ped-ertekeles',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'ertekeles',term:'Fejlesztő zenei visszajelzés',answer:'Egy konkrét siker és egy következő gyakorlási lépés megnevezése.',
  question:'Mi a tanulást segítő szóbeli visszajelzés legjobb példája?',wrong:['„Neked nincs zenei hallásod.”','„Csak a legjobbak kapnak új próbát.”','„A hiba miatt nem énekelhetsz többet.”'],why:'A formatív értékelés megfigyelhető tevékenységet nevez meg, nem a gyermek személyét.'},
 {id:'ped-daltanitas',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'daltanitas',term:'Daltanítás hallás után',answer:'Teljes dal bemutatása, részletek utánzása és visszatérés az önálló közös énekléshez.',
  question:'Hogyan tanítsunk új rövid gyermekdalt hallás után?',wrong:['Csak a kottaszárak másoltatásával.','Az első megszólalás előtt ne is hallják a dalt.','A dallam kizárólag szöveg nélküli feleltetésével.'],why:'A forrás alapján készített 08. fejezet a teljes zenei élményből bontja le a motívumokat.'},
 {id:'ped-ismeret',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'ismeret',term:'Új ritmusképlet tudatosítása',answer:'Ismert dalban felismerés, összehasonlítás, jelölés, új dalban alkalmazás.',
  question:'Mi biztosítja, hogy a gyermek valóban megtanulta az új szinkópát?',wrong:['Csak a „szinkópa” szó bemagolása.','A ritmuskép írása hallás nélkül.','Az egyszeri véletlenül helyes taps.'],why:'A 08. fejezet új ritmusképletje több hallható feladatkörnyezetben jelenik meg.'},
 {id:'ped-ritmusfej',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'ritmusfej',term:'Ritmuskígyó',answer:'Ismert ritmussejtek folyamatos lánca, megtartott közös lüktetéssel.',
  question:'Mi a ritmuskígyó játék pedagógiai lényege?',wrong:['A lejátszás minden képlet után megáll.','A szüneteket figyelmen kívül hagyjuk.','A tempó minden félhangnál véletlenül változik.'],why:'A 08. fejezet ritmuskígyó-feladata a folytonos belső mérő tudatosítását szolgálja.'},
 {id:'ped-dallamfej',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'dallamfej',term:'Kétszólamúság előkészítése',answer:'Ismert dallamhoz rövid osztinátó vagy bordun csatlakozik.',
  question:'Mi lehet jó első lépés a kétszólamú éneklés felé?',wrong:['Azonnal két teljesen ismeretlen, önálló szólam.','Csak a mű címének memorizálása.','A tanulók hangjának erőltetett fölemelése.'],why:'A 08. fejezet a stabil, egyszerű kísérő rétegek szerepét emeli ki.'},
 {id:'ped-olvasas',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'olvasas',term:'Hallott ritmus lejegyzése',answer:'Éneklés/taps → ritmusnevek → jelek írása → önálló visszaolvasás.',
  question:'Mi a hangzó élményből kiinduló ritmusírás sorrendje?',wrong:['Ismeretlen jelek másolása → azonnali vizsga.','Kizárólag beszédhangon előadott vers.','Előbb feleltetés → csak utána ritmus hallgatása.'],why:'A 08. fejezet megköveteli a hangzó és írott zene megfeleltetését.'},
 {id:'ped-alkotas',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'alkotas',term:'Kötött ritmusimprovizáció',answer:'Meghatározott időkereten belül önálló ritmusfelelet és tudatos változat készül.',
  question:'Melyik feladat ösztönöz biztonságos zenei improvizációra?',wrong:['A teljesen feladat nélküli feleltetés.','A dallam kizárólag szöveges felmondása.','A próbálkozás tiltása minden eltérésnél.'],why:'A 08. fejezet a kérdés–felelet alkotójátékot fokozatos kerettel kapcsolja össze.'},
 {id:'ped-zenehallgatas',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'zenehallgatas',term:'Irányított zenehallgatás',answer:'Első teljes élmény, majd egy konkrét hallási feladat és újbóli meghallgatás.',
  question:'Melyik feladatsor segíti leginkább az irányított zenehallgatást?',wrong:['Három életrajzi adat keresése zenehallgatás nélkül.','Folyamatos magyarázat a teljes mű alatt.','Csak a zeneszerző fényképének memorizálása.'],why:'A 08. fejezet a ténylegesen hallható műrészlethez kötött megfigyelést fejleszti.'},
 {id:'ped-tervezes',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'tervezes',term:'Cél–tevékenység–megfigyelés óratervezés',answer:'Egy zenei fejlesztési célhoz konkrét tevékenység és értékelhető eredmény kapcsolódik.',
  question:'Mitől ellenőrizhető egy jól elkészített énekóra-vázlat?',wrong:['Minden órán azonos dalcím szerepel.','Csak az óraszámot tartalmazza.','A cél és a feladat egymástól független.'],why:'A 08. fejezet tanmenet- és óravázlat-példája a visszacsatolásból építkezik.'},
 {id:'ped-iranyzatok',chapterId:'pedagogia',category:pedagogyCategory,sourceId:'iranyzatok',term:'Dalcroze, Orff és Kodály összehasonlítása',answer:'Mozgás, kreatív ritmusjáték és tudatos éneklés eltérő, kiegészítő pedagógiai hangsúlyai.',
  question:'Melyik összevetés áll közel a három zenepedagógiai irányzat lényegéhez?',wrong:['Mindhárom kizárólag csendes kottamásolást jelent.','Mindhárom csak elektronikus hangszert használ.','Mindhárom az éneklést teljesen mellőzi.'],why:'A 08. fejezet módszertani szemináriuma ugyanahhoz a ritmikai célhoz több pedagógiai utat hasonlít.'}
];
export const PLAYFUL_DRILLS:readonly PlayfulDrill[]=[...history,...pedagogy];
export const PLAYFUL_FLASHCARDS:Flashcard[]=PLAYFUL_DRILLS.map(x=>({
 id:'play-f-'+x.id,term:x.term,definition:x.answer,category:x.category,
 hint:'Kapcsolódó tananyag: '+(x.chapterId==='zenetortenet'?'07. Zenetörténet':'08. Ének-zene tantárgy-pedagógia')
}));
export const PLAYFUL_MATCHING:MatchingPair[]=PLAYFUL_DRILLS.map(x=>({
 id:'play-m-'+x.id,term:x.term,match:x.answer,category:x.category
}));
export const PLAYFUL_QUIZZES:QuizQuestion[]=PLAYFUL_DRILLS.map((x,i)=>{
 const answers=[x.answer,...x.wrong];
 const position=(i+1)%4;
 return{
  id:'play-q-'+x.id,chapterId:x.chapterId,question:x.question,
  options:answers.map((_,j)=>answers[(j-position+4)%4]),correctIndex:position,
  explanation:x.why+' Kapcsolódó tananyag: '+(x.chapterId==='zenetortenet'?'07. Zenetörténet.':'08. Ének-zene tantárgy-pedagógia.')
 };
});
