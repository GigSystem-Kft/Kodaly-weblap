/**
 * Ének-zene tantárgy-pedagógia – 17 fejezethez saját szerkesztésű,
 * bővített didaktikai kommentár és kipróbálható mikrotanítás.
 * A forrás mű tematikájához igazodik: Kelemen Judit (2019),
 * Ének-zene tantárgy-pedagógia tanító alapszakos hallgatók számára,
 * Líceum Kiadó, Eger. Nem a könyv szövege vagy képeinek másolata.
 *
 * A kipróbálható óravázlatok saját pedagógiai minták, nem a forrásban
 * szereplő óratervek szó szerinti átvételei.
 */
export interface AdvancedPedagogyUnit {
 unitId:string;
 interpretation:string[];
 classroom:{
  group:string; duration:string; objective:string;
  steps:{phase:string; action:string; evidence:string}[];
  differentiation:string[];
  assessment:string[];
 };
 researchConnection:string;
 visual?:{file:string;alt:string;caption:string};
}
export const ADVANCED_PEDAGOGY_UNITS:AdvancedPedagogyUnit[]=[
 {unitId:'esztetikai',interpretation:[
  'Az esztétikai nevelés nem azonos a szép hang előírásával: az a cél, hogy a gyermek észrevegyen, átéljen és saját szavakkal vagy mozdulatokkal kifejezzen hangzásbeli különbségeket. A tanító a közös élményhez később kapcsolhat elnevezést, ritmusképletet vagy formai megfigyelést. Az örömteli részvétel és a tudatos figyelem nem egymás ellentétei.',
  'Ugyanaz a dal többféle tanulási célt hordozhat: a dallam karakterének megfigyelése esztétikai, a mérő megtartása zenei készségbeli, a közös indulás pedig társas kompetenciához kapcsolódó feladat. A pedagógusnak célszerű az órán egy elsődleges zenei célt megneveznie, a többi hozadékot pedig megfigyelésként, nem automatikusan bekövetkező eredményként kezelnie.'
 ],classroom:{group:'1–2. osztály',duration:'8 perc',objective:'Egy ismert gyermekdal két eltérő karakterű előadásának megkülönböztetése.',
 steps:[
  {phase:'1. Hangzó élmény',action:'A tanító természetes hangon elénekli a jól ismert dalt; a tanulók először mozdulat nélkül figyelnek.',evidence:'A gyermekek többsége felismeri a dalt, és a kezdéskor figyelni tud.'},
  {phase:'2. Kísérletezés',action:'Ugyanaz a dallam lágyabb, majd határozottabb dinamikával hangzik el; a csoport kézmozdulattal jelzi a különbséget.',evidence:'A tanulók a két hangzás közül a megfelelőt választják.'},
  {phase:'3. Közös előadás',action:'A csoport megegyezik egy karakterben, és együtt énekel, miközben a kezdést és lezárást tanári mozdulat vezeti.',evidence:'A belépések összehangolódnak, a hangzás karaktere felismerhető.'},
  {phase:'4. Reflexió',action:'Két rövid kérdés: melyik előadás illett jobban a szöveghez, és miért?',evidence:'Legalább egy konkrét hangzási tulajdonság megjelenik a válaszokban.'}
 ],differentiation:['A beszédben bizonytalan tanuló képpel vagy mozdulattal jelezheti a karaktert.','Biztosabb tanuló egy másik dalrészlethez is megfogalmazhat előadási javaslatot.'],assessment:['Megnevezhető vagy felismerhető hangzásbeli különbség.','Az éneklés örömének megőrzése és minden tanuló bevonása.']},
 researchConnection:'A Kelemen-kötet esztétikai nevelésről szóló 7–9. oldalához kapcsolódó önálló gyakorlati alkalmazás.'},
 {unitId:'kepesseg',interpretation:[
  'Az adottság, a képesség és a készség eltérő pedagógiai fogalmak. Egy egyszeri bizonytalan éneklésből nem lehet végleges zenei képességszintet megállapítani, mert a hallási észlelés, a hangadás, az emlékezet és a figyelem külön-külön is befolyásolhatja a produkciót. Érdemes ugyanazt a jelenséget felismerési és megszólaltatási feladatban is megfigyelni.',
  'A készségfejlesztés fokozatai nem cserélhetők fel tetszőlegesen: hangzó minta, észlelés, utánzás, összehasonlítás, önálló alkalmazás és visszajelzés. A feladatok közötti nehézségnövekedés akkor követhető, ha például a ritmus marad azonos, és csak a tempó vagy a megszólaltatás módja változik.'
 ],classroom:{group:'2–3. osztály',duration:'10 perc',objective:'Ritmushallás és ritmusreprodukció elkülönített megfigyelése.',
 steps:[
  {phase:'1. Felismerés',action:'Két különböző kéttaktusos ritmust tapsol a tanító. A gyermekek eldöntik: egyforma vagy különböző?',evidence:'A hallási különbség mozdulat nélkül is felismerhető.'},
  {phase:'2. Utánzás',action:'Az egyik ritmusképletet visszhangozzák először tapssal, majd ritmusnévvel.',evidence:'Külön látható, hogy az eltérés észlelési vagy mozgásos természetű.'},
  {phase:'3. Átviteli próba',action:'Ugyanazt a képletet egy ismert dal rövid motívumából kell felismerni.',evidence:'A tanuló új zenei környezetben is azonosítja a ritmust.'},
  {phase:'4. Rögzítés',action:'Az osztály három jelzőt használ: felismertem, visszaadtam, új dalban is megtaláltam.',evidence:'Nem egyetlen hibátlan produkció az egyedüli eredménymutató.'}
 ],differentiation:['Motoros nehézség esetén a tanuló válaszolhat választókártyával is.','A haladó tanuló saját kéttaktusos ritmust alkot, amit a társai azonosítanak.'],assessment:['A felismerés és a megszólaltatás értékelése külön történik.','A fejlődés több alkalom összevetésével ítélhető meg.']},
 researchConnection:'A képesség és készség fogalmi különválasztásához: a kötet 10–13. oldala.'},
 {unitId:'transzfer',interpretation:[
  'A zenetanuláshoz kapcsolt általános fejlesztőhatások vizsgálatakor alapvető kérdés: milyen teljesítményt mértek, milyen csoportokat hasonlítottak össze, és milyen más magyarázatok lehetségesek? A közös éneklés alatt megfigyelt figyelem vagy együttműködés valós pedagógiai jelenség, de önmagában nem bizonyít matematikai vagy nyelvi teljesítményjavulást.',
  'A zeneoktatás értékét saját művészeti és közösségi céljai is megalapozzák. A tanítóképzésben hasznos gyakorlat, ha a hallgató egy kutatási állítást a bizonyítható és a csupán feltételezett következményekre bont; ez segít elkerülni a túlzó pedagógiai ígéreteket.'
 ],classroom:{group:'Egyetemi módszertani szeminárium',duration:'15 perc',objective:'A korreláció és az oksági értelmezés megkülönböztetése zenei példán.',
 steps:[
  {phase:'1. Állítás',action:'A csoport kap egy példamondatot: a zenélő tanulók átlagos olvasási pontszáma magasabb.',evidence:'A hallgatók azonosítják a megfigyelt két változót.'},
  {phase:'2. Lehetséges tényezők',action:'Párokban felsorolják a családi háttér, motiváció, korábbi tanulás és mintavétel lehetséges szerepét.',evidence:'Legalább két alternatív magyarázat megjelenik.'},
  {phase:'3. Pontosítás',action:'Átfogalmazzák az állítást módszertanilag óvatos, ellenőrizhető formára.',evidence:'A „bizonyítja” helyett a megfelelő „összefügg” megfogalmazás szerepel.'},
  {phase:'4. Zenei cél',action:'Megfogalmaznak ugyanarra az órára közvetlenül mérhető zenei célt: pontos közös belépés vagy stabil mérő.',evidence:'A zenei cél és a feltételezett átvitel elkülönül.'}
 ],differentiation:['Kezdők kapnak előre megadott lehetséges befolyásoló tényezőket.','Haladók vizsgálati tervet készítenek elő- és utóméréssel.'],assessment:['Óvatos és indokolható következtetés.','A zenei érték nem szorul kizárólag más tantárgyi haszonra.']},
 researchConnection:'A transzferhatásokról és személyiségformálásról szóló fejezethez: 14–19. oldal.'},
 {unitId:'kodaly',interpretation:[
  'Kodály zenepedagógiai elképzeléseinek értelmezésekor különítsük el a célokat (zenei műveltséghez való hozzáférés, igényes zenei anyag, aktív részvétel) és a tanulás konkrét eszközeit (relatív szolmizáció, kézjel, hangzó előkészítés). A jól vezetett óra nem pusztán „szolmizációs óra”: a fogalmi tudás a megszólaló zenéből nő ki.',
  'A zenei anyanyelv gondolata a gyermek számára élő, kulturálisan ismerős dalanyag fontosságára hívja fel a figyelmet. Ez nem tiltja a más kultúrákból származó értékes zenét. A tanár tudatosan építhet a helyi népdalkincsre, majd tágíthatja a hallgatói látókört.'
 ],classroom:{group:'2. osztály',duration:'12 perc',objective:'Ismert pentaton dal hangviszonyainak tudatosítása szolmizációval.',
 steps:[
  {phase:'1. Éneklés',action:'Egy már biztosan ismert pentaton gyermekdal hangzik el teljes egészében.',evidence:'A gyermekek természetes karakterrel, élményszerűen énekelnek.'},
  {phase:'2. Motívumemelés',action:'A tanító két-három hangos dallamfordulatot emel ki, amit a gyermekek visszhangoznak.',evidence:'A hangmagassági irányt hallásból felismerik.'},
  {phase:'3. Szolmizáció',action:'Az ismert hangviszonyokhoz kapcsolják a szolmizációs neveket és kézjeleket.',evidence:'Hangzó és mozgásos megjelenítés összekapcsolódik.'},
  {phase:'4. Kotta',action:'Csak ezután jelenik meg ugyanannak a motívumnak a kottaképe.',evidence:'A gyermek a látott jelet az előzőleg hallott fordulathoz köti.'}
 ],differentiation:['Kezdők egyetlen kézjellel és hangmagassági irányjelzéssel dolgozhatnak.','Haladók más kezdőhangról éneklik ugyanazt a viszonyt.'],assessment:['A hangzó felismerés megelőzi a jelolvasást.','A tanult hangviszony új kezdőhangról is működik.']},
 researchConnection:'A Kodály-koncepció könyvbeli értelmezése és alkalmazása: 20–27. oldal.',visual:{file:'pedagogia-hangos-felismeres-kotta.svg',alt:'Saját szerkesztésű négyfokú pedagógiai folyamatábra: éneklés, hallás, szolmizáció, kotta',caption:'Saját módszertani ábra: hangzó tapasztalattól a kottaképig.'}},
 {unitId:'elzmenyek',interpretation:[
  'Az első osztályos tanulók nem azonos repertoárral, hangterjedelemmel és ritmikai tapasztalattal érkeznek az iskolába. Az óvodai mondókák, körjátékok, rövid dallamok és mozgások azonban értékes kiindulópontot kínálnak. A tanító ne közös hiánylistából, hanem megfigyelhető erősségekből kezdje a tervezést.',
  'A diagnosztikus megfigyelés akkor kevésbé terheli a gyermeket, ha játékhelyzetbe ágyazódik. Egy ritmuskörben megtudhatjuk, ki tudja tartani a mérőt és ki figyel a kezdésre, anélkül hogy osztályzatot vagy „tehetség” címkét rendelnénk az első próbához.'
 ],classroom:{group:'1. osztály, tanév eleje',duration:'10 perc',objective:'Az óvodából hozott énekes és ritmikai tapasztalatok feltérképezése.',
 steps:[
  {phase:'1. Ismerős repertoár',action:'Három jól ismert mondóka vagy gyermekdal kezdősorát kínálja a tanító, és választási lehetőséget ad.',evidence:'A gyermekek megmutathatják, melyiket ismerik.'},
  {phase:'2. Mérőtartás',action:'Közös mondókázás során lassú, egyenletes lépéssel vagy tenyérmozdulattal követik a lüktetést.',evidence:'A tanító látja a stabil és bizonytalan mérőt.'},
  {phase:'3. Echo-játék',action:'Két egyszerű ritmus- és dallamvisszhang hangzik el.',evidence:'Külön jegyezhető fel a ritmus és a hangmagasság visszaadása.'},
  {phase:'4. Megfigyelési lap',action:'A tanító három kategóriában készít rövid, értékítélet-mentes jegyzetet.',evidence:'A következő heti differenciált csoportfeladat megtervezhető.'}
 ],differentiation:['A nem éneklő tanuló először mozdulattal vagy tapsolással csatlakozhat.','A nagyon biztos tanuló segítő visszhangvezető szerepet kaphat.'],assessment:['A cél a kiindulási pont feltárása, nem a rangsorolás.','A következő óratervben a megfigyelés konkrét feladathoz kapcsolódik.']},
 researchConnection:'Az óvodai–iskolai folyamatosság témaköre: 28–30. oldal.'},
 {unitId:'orafelépites',interpretation:[
  'Egy ének-zene óra szerkezete nem mechanikus állandó sorrend. A foglalkozás mégis megköveteli a tudatos átmeneteket: indító ráhangolás, aktív éneklés, egy kiemelt új megfigyelés, a már tanult anyag alkalmazása, majd rövid összegzés. A teljes dal és a zenei élmény ne vesszen el az elszigetelt részképesség-fejlesztő feladatok között.',
  'Az énekes köszönés, a tanári hangindítás és a leintés olyan szervezési jelzések, amelyek egyszerre szolgálhatják a figyelem kialakítását és az intonáció előkészítését. A tanító a kezdőhangot a gyermekek énekhangfekvéséhez igazítsa, a mozdulatokat pedig következetesen használja.'
 ],classroom:{group:'3. osztály',duration:'45 perces órából 15 perces minta',objective:'Összefüggő órafázisok és tudatos átmenetek tervezése.',
 steps:[
  {phase:'0–3. perc',action:'Énekes köszönés ismert hangkészlettel, közös hangindítás.',evidence:'A csoport egyszerre és kényelmes fekvésben indul.'},
  {phase:'3–8. perc',action:'Kezdő dalcsokor két rövid ismert dallal, változó karakterrel.',evidence:'Ritmus, intonáció és szöveg egyszerre aktiválódik.'},
  {phase:'8–12. perc',action:'Egy már ismert dalból kiemelt új ritmikai jelenség felismerése.',evidence:'A tanulók a hallott fordulatot felismerik, mielőtt nevet kap.'},
  {phase:'12–15. perc',action:'Ritmusválasz párokban, majd rövid közös zárás és önértékelés.',evidence:'A tanár a megfigyelés alapján dönt a folytatás nehézségéről.'}
 ],differentiation:['A bizonytalan gyermek rövidebb dallammotívummal vagy kézjellel követheti a feladatot.','A haladó tanuló az ismert dalból önállóan jelölhet ki jelenséget.'],assessment:['Minden óraszakasz világos zenei célt szolgál.','A feladatszervezés nem szakítja meg indokolatlanul az éneklés folyamatát.']},
 researchConnection:'Óratípusok és szervezés: 31–34. és 44–50. oldal.',visual:{file:'pedagogia-ora-felepitese.svg',alt:'Saját szerkesztésű óraszervezési folyamatábra a ráhangolástól az önellenőrzésig',caption:'Saját óratervezési folyamatábra – nem a könyv átvett képe.'}},
 {unitId:'hangkepzes',interpretation:[
  'A gyermeki hang védelméhez természetes testtartás, rugalmas légzés, kényelmes hangfekvés és erőlködésmentes közös éneklés szükséges. A hangerőt növelő erőltetés rendszerint nem javítja az intonációt. A tanár saját hangmintájának tiszta, kiegyensúlyozott megszólalása és a megfelelő hangmagasság megválasztása fontosabb, mint a hosszan ismételt mechanikus bemelegítés.',
  'A légzés, a rezonancia és a hangterjedelem különböző, egymással kapcsolatban lévő területek. A hangképzést érdemes játékos hangutánzó, rövid motívumos feladatokba ágyazni. A lélegzetgazdálkodás önmagában nem azonos a minél hosszabb hang kitartásával: a zenei frázis értelmes lezárása a cél.'
 ],classroom:{group:'2–4. osztály',duration:'7 perc',objective:'Kényelmes, erőltetésmentes közös éneklés előkészítése.',
 steps:[
  {phase:'1. Testtartás',action:'Könnyed nyújtózkodás, vállak elengedése, kényelmes ülés vagy állás.',evidence:'Nincs feltartott váll, kapkodó légzés.'},
  {phase:'2. Légzés és szöveg',action:'Rövid mondóka természetes beszédhangon, egyenletes levegőbeosztással.',evidence:'A szöveg utolsó szótagja is tisztán, erőltetés nélkül szólal meg.'},
  {phase:'3. Hanglejtés',action:'Finom, kis hangterjedelmű „kérdés–felelet” hangutánzás kényelmes fekvésben.',evidence:'Az éneklés közepes hangerőn, erőlködés nélkül történik.'},
  {phase:'4. Dalba átvitel',action:'Ismert dal egyetlen frázisa, tudatos kezdőhanggal és leintéssel.',evidence:'Kifejező, nem kiabáló közös hangzás.'}
 ],differentiation:['A gyermek saját kényelmes fekvésében vagy rövidebb motívummal énekelhet.','Énekhanggal nehezen csatlakozóknál közös humbolás vagy beszéddallam után következhet az éneklés.'],assessment:['Kényelmes hangadás, megfelelő hangerő és fráziszárás.','Tartós rekedtségnél a gyermek hangját nem terheljük tovább.']},
 researchConnection:'A forrás légzőgyakorlatról, hangképzésről és hangszépítésről szóló fejezete: 36–43. oldal.'},
 {unitId:'ertekeles',interpretation:[
  'A zenei értékelés több, egymástól megkülönböztethető területre vonatkozhat: részvétel, hallási felismerés, ritmustartás, tiszta intonáció, kottaképpel való tájékozódás és önálló alkalmazás. Az egyetlen szereplési helyzetben mutatott teljesítmény nem azonos a tanuló teljes zenei fejlődésével, ezért az ismétlődő formatív visszajelzés fontos.',
  'Az értékelési nyelv a javítható tevékenységet nevezze meg, ne a gyermek személyét minősítse. A „második belépésed egyre pontosabb” megfigyelés tanulási irányt ad; a „nincs hallásod” kifejezés nem fogadható el pedagógiai visszajelzésként. Az alternatív feladatok ugyanazt a zenei célt különböző módon tehetik elérhetővé.'
 ],classroom:{group:'3. osztály',duration:'6 perc',objective:'Rövid formatív értékelés és személyes következő lépés kijelölése.',
 steps:[
  {phase:'1. Közös kritérium',action:'A feladat elején megállapodnak: együtt indulunk, tartjuk a mérőt, helyesen zárunk.',evidence:'A gyermek vissza tudja mondani az előadás három megbeszélt szempontját.'},
  {phase:'2. Produkció',action:'Párok vagy kis csoportok rövid motívumot énekelnek vagy tapsolnak.',evidence:'A kisebb csoporthelyzetben több gyermek vállalja a zenei megszólalást.'},
  {phase:'3. Visszajelzés',action:'Egy konkrét siker és egy konkrét fejlesztendő elem kerül megnevezésre.',evidence:'A visszajelzés zenei tevékenységhez kötött.'},
  {phase:'4. Újrapróbálás',action:'Rövid javító ismétlés történik a kiválasztott szempont alapján.',evidence:'Azonnal látható, hogy segített-e a visszajelzés.'}
 ],differentiation:['A bizonytalan énekes tapsolással vagy társával együtt is bizonyíthat ritmusismeretet.','A biztos tanuló saját fejlődési célt fogalmaz meg a következő hétre.'],assessment:['Kritériumalapú és személyes fejlődést támogató visszajelzés.','Külön kezelt készségterületek és újrapróbálási lehetőség.']},
 researchConnection:'Számonkérés, értékelés és motiváció: 49–52. oldal.'},
 {unitId:'daltanitas',interpretation:[
  'Hallás utáni daltanításnál a teljes zenei mű élményszerű tanári bemutatása teremti meg a motivációt. Ezután a szöveg, dallam és ritmus kisebb egységei kerülhetnek fókuszba, de mindig vissza kell térni a teljes dal összefüggéséhez. Jelrendszerről tanítás csak akkor indokolt, ha a tanulók a szükséges hangviszonyokat és ritmikai elemeket már biztosan olvassák.',
  'A daltanítás hatékonyságát a kényelmes kezdőhang, a tanító pontos hangmintája, a rövid visszhangéneklés és az önálló együttes előadás támogatja. A módszer kiválasztása nem rangsor: az életkorhoz és a dal nehézségéhez illeszkedő hallás utáni vagy kottából történő tanulás egyaránt értékes lehet.'
 ],classroom:{group:'2. osztály',duration:'12 perc',objective:'Új, rövid gyermekdal első szakaszának tanítása hallás után.',
 steps:[
  {phase:'1. Bemutatás',action:'A tanító a dalt egészben, természetes tempóban és megfelelő karakterrel elénekli.',evidence:'A gyermekek felismerik a hangulatot és a szöveg témáját.'},
  {phase:'2. Szöveg és forma',action:'Egy rövid kérdés irányítja a figyelmet a visszatérő sorra vagy ritmusra.',evidence:'A formai tájékozódás megelőzi a szétbontást.'},
  {phase:'3. Visszhang',action:'Kétütemes motívumokban hangzik el a tanári minta és a tanulói ismétlés.',evidence:'A dallam és a szöveg hangsúlyai fokozatosan pontosodnak.'},
  {phase:'4. Összeillesztés',action:'A teljes szakasz közös éneklése, majd a tanári rásegítés elhagyása.',evidence:'A tanulók önállóan tudják tartani a dallam ívét és lezárását.'}
 ],differentiation:['A bizonytalan tanuló a visszatérő motívumot énekelheti először.','A biztosabb gyermek a második ismétlésnél hangindító vagy motívumvezető szerepet vállalhat.'],assessment:['A megtanult dal egésze zenei egység marad.','A hangterjedelem és a prozódia megfelel a gyermekeknek.']},
 researchConnection:'Daltanítás hallás után és jelrendszerről: 52–63. oldal.',visual:{file:'pedagogia-daltanitas.svg',alt:'Saját szerkesztésű didaktikai ábra: teljes dal, motívumok, visszhang, közös dal',caption:'Saját négyfokú daltanítási ábra, a könyv tematikájához kapcsolódva.'}},
 {unitId:'ismeret',interpretation:[
  'Az új zenei ismeret tanításának pedagógiai útja a hallott és előadott jelenségből a felismerés, megnevezés, jelölés és önálló alkalmazás felé vezet. Egy ritmusképlet vagy új szolmizációs hang bevezetése nem indulhat pusztán definícióval és a táblára írt jellel: a tanulónak előbb legyen olyan biztosan ismert hangzó mintája, amelyhez az újdonság kapcsolható.',
  'A tanító célja nem az, hogy a gyermek bemondja a helyes szakkifejezést, hanem hogy később egy másik dalban, új tempóban vagy új kezdőhangon is felismerje és alkalmazza a tanult jelenséget. Az ellenőrzés ezért tartalmazzon átvitelre irányuló feladatot is.'
 ],classroom:{group:'2–3. osztály',duration:'12 perc',objective:'A szinkópás ritmusképlet felismerése és tudatosítása.',
 steps:[
  {phase:'1. Hangzó motívum',action:'Ismert dalból kiemelt ti–tá–ti jellegű motívumot énekelnek és tapsolnak.',evidence:'A jelenség ismert hangzó zenei környezetben áll.'},
  {phase:'2. Összehasonlítás',action:'A gyermekek két változatot hallanak: az eredeti és egy egyenletesen tagolt képletet.',evidence:'A két ritmusképlet eltérését hallásból, jelrendszer nélkül azonosítják.'},
  {phase:'3. Jelölés',action:'A tanító a ritmusnevek és az egyszerű kottajelek segítségével rendezi a mintát.',evidence:'A hangzó és a lejegyzett képlet megfeleltethető.'},
  {phase:'4. Új helyzet',action:'Más ismert dal rövid részletében keresik ugyanazt a jelenséget.',evidence:'A tanult fogalom nem kötődik egyetlen dalhoz.'}
 ],differentiation:['Először ritmusnévvel, később hangjegyekkel történjen a felismerés.','Haladók önálló kéttaktusos szinkópás feleletet rögtönözhetnek.'],assessment:['A fogalom felismerése új zenei helyzetben.','Jelölés és hangzás megfelelősége.']},
 researchConnection:'Új zenei ismeret: ritmus, dallam, elmélet – 64–78. oldal.',visual:{file:'pedagogia-hangos-felismeres-kotta.svg',alt:'Észlelés, megnevezés és lejegyzés ábrája',caption:'Az új zenei fogalom megtanulásának saját szerkesztésű ábrája.'}},
 {unitId:'ritmusfej',interpretation:[
  'A ritmikai készségfejlesztés nem merülhet ki a tapshibák javításában. A stabil mérő, a ritmus és a mozdulat egyeztetése, a belső ritmus elképzelése, a kétféle időréteg összehangolása és az eltérő képletek felismerése külön-külön is fejleszthető. A tanulás tartós eredménye az alkalmazhatóság.',
  'A ritmuskígyó a könyvben is bemutatott módszertani játék: rövid ritmussejtekből folyamatos hosszabb sort hoz létre. Használatakor a hangsúly nem a vizuális minta gyors átfutásán, hanem a szünetek pontos számolásán, a közös mérőn és a hibát követő visszataláláson legyen.'
 ],classroom:{group:'2–4. osztály',duration:'10 perc',objective:'Folyamatos mérő és több rövid ritmusképlet összefűzése.',
 steps:[
  {phase:'1. Mérő',action:'Az osztály négy negyednyi lüktetést tart mozdulattal, majd csendben is követi.',evidence:'A belső mérő a szünetben sem bomlik fel.'},
  {phase:'2. Ritmussejtek',action:'Három előzetesen ismert képletet felidéznek ritmusnévvel és tapssal.',evidence:'Minden képlet önmagában felismerhető.'},
  {phase:'3. Ritmuskígyó',action:'A rövid képleteket egymás után, megállás nélkül kapcsolják össze.',evidence:'A közös tempó a képlethatárokon sem változik.'},
  {phase:'4. Önellenőrzés',action:'Egy csoport ritmizál, a másik mérőt jelez; aztán szerepet cserélnek.',evidence:'A mérő és a ritmus külön szerepként is folyamatosan megmarad.'}
 ],differentiation:['Kezdők két ritmussejtet olvasnak; haladók szünetet és szinkópát tartalmazó harmadikat.','Mozgásában akadályozott tanuló hangtalan kézjellel tarthatja a mérőt.'],assessment:['Folyamatos tempó és pontos szünetkezelés.','Hiba után újra megtalálható a közös lüktetés.']},
 researchConnection:'A ritmikai készségfejlesztés módszertana és a ritmuskígyó forrásbeli példája: 79–84. oldal, valamint a hozzá kapcsolódó könyvbeli szemléltető lapok.'},
 {unitId:'dallamfej',interpretation:[
  'A dallami készségfejlesztésben a tiszta intonáció, a hangmagassági irány felismerése, a relatív viszonyok belső hallása és a dallammemória egymást kiegészítik. A dalból kiemelt rövid motívumot érdemes felismerési, utánzási és kiegészítési feladatként is használni; a gyermek így nem csupán reprodukál, hanem zeneileg gondolkodik.',
  'A kétszólamúság előkészítése előbb egyszerű, stabilan tartható zenei rétegekkel történjen: osztinátó, bourdon, ritmikus kíséret vagy rövid egymásra válaszoló szólam. Nem szükséges rögtön teljes, önálló dallamú két szólamot követelni.'
 ],classroom:{group:'3–4. osztály',duration:'12 perc',objective:'Motívumfelismerés és egyszerű két rétegű előadás.',
 steps:[
  {phase:'1. Motívum',action:'A tanító rövid dallamfordulatot énekel szöveg nélkül, és a tanulók az ismert dalban azonosítják.',evidence:'A motívumot hangszín- vagy szövegtámasz nélkül is felismerik.'},
  {phase:'2. Relatív viszony',action:'Kézjelekkel megjelenítik a dallam irányát, majd szolmizálják.',evidence:'A felismerés és a hangviszony egybeesik.'},
  {phase:'3. Két réteg',action:'Az egyik csoport a dalt énekli, a másik egy rövid, stabil osztinátót ismétel.',evidence:'Mindkét réteg megtartható a másik jelenlétében.'},
  {phase:'4. Szerepcsere',action:'A csoportok feladatot cserélnek és röviden értékelnek.',evidence:'A zenei figyelem két szerepben is működik.'}
 ],differentiation:['Kezdők ritmikus osztinátóval csatlakoznak.','Haladók énekelt bourdonhangot vagy rövid válaszmotívumot tarthatnak.'],assessment:['Tiszta intonáció és önálló szólamtartás.','A másik szólam figyelése mellett is megmarad a belső mérő.']},
 researchConnection:'Dallami készségfejlesztés, többszólamúság előkészítése: 85–97. oldal.'},
 {unitId:'olvasas',interpretation:[
  'A zenei olvasás és írás fejlesztése akkor értelmes, ha a jelrendszer a korábban megtapasztalt hangzó zenéhez kapcsolódik. A ritmusvonal, a kézjel és a hagyományos ötvonalas kotta egymást segítő, nem egymást helyettesítő eszközök. A ritmusírás folyamatában a hallott minta pontos tagolása megelőzi a jel önálló lejegyzését.',
  'A ritmusolvasás és a dallamolvasás nem azonos készség, ezért az első olvasási feladatokban célszerű csak kevés új elemet egyszerre bevezetni. A könyv részletesen foglalkozik a ritmusírás fokozataival; a példák alkalmazásakor a tanító figyeljen arra is, hogy a helyes ütembeosztás nem csupán vonalak közé rajzolást jelent.'
 ],classroom:{group:'2–3. osztály',duration:'10 perc',objective:'Ismert ritmus hallásból történő jelölése, majd visszaolvasása.',
 steps:[
  {phase:'1. Ének és taps',action:'A csoport egy ismert gyermekdal kéttaktusos motívumát énekli és ritmizálja.',evidence:'A tanulók a közös éneklés és taps segítségével a zenei mintát biztosan ismerik.'},
  {phase:'2. Ritmusnév',action:'A motívumot beszélt ritmusnevekkel jelenítik meg.',evidence:'A különböző hangértékek azonosíthatók.'},
  {phase:'3. Lejegyzés',action:'A gyermekek ritmuspálcikákkal vagy hagyományos jelekkel írják le a motívumot.',evidence:'Helyes sorrend, időtartam és ütembeosztás jelenik meg.'},
  {phase:'4. Ellenőrzés',action:'Egy másik csoport a leírt ritmust látásból visszaolvassa.',evidence:'A kotta és a hangzás egyezése közösen ellenőrizhető.'}
 ],differentiation:['Kezdőknél csak két hangérték szerepel, segítségként ritmusnévvel.','Haladók ütemvonalakat vagy szünetjeleket is elhelyeznek.'],assessment:['A hangzó és a lejegyzett ritmus megfelel egymásnak.','Önálló visszaolvasás, nem pusztán lemásolás.']},
 researchConnection:'Zenei olvasás és írás – a ritmusírás fokozatai és a zenei jelrendszer tanítása: 98–106. oldal.'},
 {unitId:'alkotas',interpretation:[
  'Az improvizáció az iskolai énekórán nem feltétlenül szabad, korlátlan rögtönzés. Egy könnyen érthető keret – adott ritmushossz, megadott két-három hang, kérdés–felelet forma vagy ismert osztinátó – biztonságos támaszt ad. A gyermeki ötletet érdemes azonnal visszahallgatni, alakítani és közösen eljátszani.',
  'Az alkotó feladat akkor válik zeneileg tudatossá, ha a tanuló saját döntésének hatását megfigyeli: mi történik, ha másik hangon zár, ritmust vált vagy szünetet iktat be? A tanító olyan feladattal is fejleszthet, amelyben a „nem sikerült” első próbát javítható változatként kezelik.'
 ],classroom:{group:'3–4. osztály',duration:'12 perc',objective:'Négyütemes kérdés–felelet ritmuspár alkotása.',
 steps:[
  {phase:'1. Keret',action:'A tanító kétütemes ritmuskérdést ad négy negyednyi időkeretben.',evidence:'A gyermekek érzik a zenei egység kezdetét és végét.'},
  {phase:'2. Felelet',action:'Párokban eltérő kétütemes ritmusfeleletet alkotnak, majd tapsolnak.',evidence:'A felelet azonos hosszúságú és saját ötletet tartalmaz.'},
  {phase:'3. Változat',action:'Egy elemet tudatosan megváltoztatnak: szünetet, nyolcadpárt vagy lezáró negyedet.',evidence:'Az új változat hallhatóan különbözik.'},
  {phase:'4. Előadás',action:'A csoportok kérdés–felelet párjukat bemutatják, majd visszajelzést kapnak.',evidence:'A létrehozott ritmus reprodukálható.'}
 ],differentiation:['Kezdők előre adott ritmussejtekből válogathatnak.','Haladók rövid szolmizációs dallamfeleletet is írhatnak.'],assessment:['A kötött időkeret és az ötlet megvalósul.','A tanuló meg tudja nevezni, mit változtatott és miért.']},
 researchConnection:'Alkotótevékenység, rögtönzés és ritmusvariációk: 107–116. oldal.',visual:{file:'pedagogia-daltanitas.svg',alt:'Dallami ötletből közös zenei előadássá alakítható folyamatábra',caption:'Saját szerkesztésű tanulási folyamatábra; improvizációban is alkalmazható.'}},
 {unitId:'zenehallgatas',interpretation:[
  'Az irányított zenehallgatásnál a hallgató nem minden zenei paramétert figyel egyszerre. Az első megszólalás adjon teljes hangzó benyomást, ezt követheti egyetlen előre megadott kérdés – például melyik hangszer kezdi a témát vagy mikor tér vissza az ismert motívum. A következő hallgatás során a figyelem tárgya megváltozhat.',
  'A tanítónak ellenőriznie kell, hogy a kérdésre valóban a hangzó részletből lehet-e választ adni. Az életrajzi tudás vagy az előadás körülményeinek felidézése kiegészítő lehet, de nem helyettesíti a hangszín, forma, karakter és dinamika megfigyelését.'
 ],classroom:{group:'4. osztály',duration:'9 perc',objective:'Hangszerhangszín és formai visszatérés azonosítása rövid műrészletben.',
 steps:[
  {phase:'1. Első meghallgatás',action:'Egy 60–90 másodperces, pedagógiailag kiválasztott részlet hangzik el megszakítás nélkül.',evidence:'A gyermekek összefüggő hangzó élményt kapnak.'},
  {phase:'2. Egy kérdés',action:'A tanító egyetlen konkrét hallási feladatot ad: mikor tér vissza a kezdőtéma?',evidence:'A tanulók a választ kizárólag a hallott zenei részletből azonosíthatják.'},
  {phase:'3. Újrahallgatás',action:'A tanulók diszkrét kézjellel jelzik a felismert visszatérést.',evidence:'Több tanuló ugyanott azonosítja a zenei eseményt.'},
  {phase:'4. Megfogalmazás',action:'Két hangzásbeli bizonyítékot gyűjtenek a felismeréshez.',evidence:'A válasz nem puszta benyomás, hanem hallható jelenségre hivatkozik.'}
 ],differentiation:['Kezdők két alternatívából választhatnak, szükség esetén rövidebb részletet hallanak.','Haladók a visszatérés előtti kontrasztot is jellemezhetik.'],assessment:['A tanuló konkrét hallható jelenséghez kapcsolja válaszát.','A második hallgatás új megfigyelést eredményez.']},
 researchConnection:'A zenehallgatás tanítása és megfigyelési szempontjai: 117–125. oldal.'},
 {unitId:'tervezes',interpretation:[
  'A tanmenet, a tematikus terv és az óravázlat különböző időléptékű döntéseket rögzít. A jó óraterv nem a feladatok mennyiségét, hanem a cél–tevékenység–megfigyelhető eredmény viszonyát mutatja meg. Egy dalból ritmikai, dallami és művészeti cél is kibontakozhat, de ugyanazon a rövid órán nem érdemes minden célt maximális mélységben követelni.',
  'A mindennapos éneklés célja a zenei kultúra részévé váló élő, természetes éneklés. Tanórán kívüli alkalmak tervezésekor a megvalósíthatóság, az önkéntes vagy tantervi részvétel keretei, a tanulók hangterhelése és a közösség változatos igényei is lényegesek.'
 ],classroom:{group:'Tanító szakos egyetemi hallgató',duration:'20 perc',objective:'Négy egymást követő órarészlet fejlesztési ívének megtervezése.',
 steps:[
  {phase:'1. Fejlesztési cél',action:'Válasszon egyetlen átfogó célt: például egyenletes mérő és egyszerű ritmusképletek biztos alkalmazása.',evidence:'A cél tanulói tevékenységben mérhető.'},
  {phase:'2. Feladatsor',action:'Négy hétre tervezzen hallás–utánzás–olvasás–alkalmazás feladatokat.',evidence:'Az új elem nem előzi meg annak hangzó előkészítését.'},
  {phase:'3. Differenciálás',action:'Minden héthez egy könnyített és egy nehezített változat tartozzon.',evidence:'A feladat a változó kiindulási szintekhez is igazodik.'},
  {phase:'4. Visszacsatolás',action:'Jelölje, melyik héten melyik tanulói produkció alapján módosítaná a további tervezést.',evidence:'Az óratervezés nem merev végrehajtási lista.'}
 ],differentiation:['Kezdők kitöltendő óravázlat-sablont kapnak.','Haladók két eltérő osztályprofilhoz készítenek párhuzamos tervezést.'],assessment:['A cél, tevékenység és értékelés kapcsolata világos.','A tanmenet tartalmaz ismétlést és visszacsatolást.']},
 researchConnection:'A zenei nevelőmunka tervezése és mindennapos éneklés: 126–130. oldal.',visual:{file:'pedagogia-ora-felepitese.svg',alt:'Cél, tevékenység, megfigyelés és visszacsatolás kapcsolata',caption:'Saját óravázlat-készítési segédábra.'}},
 {unitId:'iranyzatok',interpretation:[
  'A 20. századi zenepedagógiai irányzatok összehasonlításában mindig a pedagógiai célt tartsuk szem előtt. A Dalcroze-féle euritmika hangsúlyozhatja a testmozgás és a zenei idő kapcsolatát; az Orff-szemlélet a beszéd, mozgás, ütőhangszer és improvizáció összekapcsolását; a Kodály-koncepció pedig a tudatos éneklést, zenei anyanyelvet és művészi igényességet.',
  'Egyetlen ritmikai jelenség többféle pedagógiai megközelítéssel tanítható. A módszernevek mechanikus felsorolása helyett a hallgató indokolja: melyik eljárás alkalmas az első tapasztalatszerzésre, melyik az önálló alkalmazásra, és milyen osztályhelyzetben érdemes őket összekapcsolni?'
 ],classroom:{group:'Egyetemi módszertani szeminárium',duration:'18 perc',objective:'Egy ritmusképlet tanítása három zenepedagógiai megközelítéssel.',
 steps:[
  {phase:'1. Dalcroze-fókusz',action:'A mérőt járással, a hosszabb hangértéket mozdulatkitartással jelenítik meg.',evidence:'A zenei idő és a testmozgás összekapcsolódik.'},
  {phase:'2. Orff-fókusz',action:'Beszédrhythmussal és egyszerű testritmusos kísérettel improvizálnak.',evidence:'A ritmikai minta önálló változatot kaphat.'},
  {phase:'3. Kodály-fókusz',action:'Ismert dalból kiemelve ritmusnévvel és hangzó felismeréssel tudatosítják a mintát.',evidence:'A ritmusélmény konkrét dalhoz kapcsolódik.'},
  {phase:'4. Mérlegelés',action:'A hallgatók két szempont szerint értékelnek: tanulói aktivitás és a ritmikai cél megvalósulása.',evidence:'A módszerválasztást pedagógiai indoklás támasztja alá.'}
 ],differentiation:['Kezdők egy megközelítés erősségeit emelik ki.','Haladók több eljárást kombinálnak azonos célhoz, a redundanciát is mérlegelve.'],assessment:['A módszerek eltérései szakmailag pontosak.','A kiválasztott eljárás megfigyelhető tanulási célt szolgál.']},
 researchConnection:'Zenei neveléstörténet és európai irányzatok: 131–143. oldal.'}
];
