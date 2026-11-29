/**
 * 07. Zenetörténet – az átadott 16 oldalas „A zene története” jegyzet,
 * a kapcsolódó magyar nyelvű források és az ellenőrzött történeti
 * műhallgatási javaslatok alapján készített SAJÁT egyetemi feldolgozás.
 *
 * A zenei szemléltető dallamok független, eredeti pedagógiai minták.
 * Egyik sem történeti hangfelvétel, történeti kotta rekonstrukciója
 * vagy modern szerző művéből másolt részlet.
 */
export interface MusicHistoryMasterclass {
 periodId:string;
 sourcePages:number[];
 thesis:string;
 interpretation:string[];
 sourceCriticism:string;
 classroom:{
  audience:string;
  duration:string;
  objective:string;
  phases:{heading:string;task:string;observe:string}[];
  differentiation:string[];
  evidence:string[];
 };
 listening:{
  instruction:string;
  comparison:string;
  questions:string[];
  answer:string;
 };
}

export const MUSIC_HISTORY_MASTERCLASS: MusicHistoryMasterclass[]=[
 {
  periodId:'kezdetek',sourcePages:[1,2,3],
  thesis:'A zenei régészet, az írott forrás és a modern hangzó rekonstrukció három különböző bizonyító erejű forrástípus.',
  interpretation:[
   'Az ókor zenéjét nem tekinthetjük egyetlen közös „ókori stílusnak”. A görög, egyiptomi, mezopotámiai, indiai és kínai zenei hagyományok történeti és társadalmi közege eltérő. Az átadott jegyzet első oldalai több zeneeredet-elméletet ismertetnek, de a munkaritmusra vagy állati hangutánzásra visszavezető elbeszélések hipotézisek: egyik sem bizonyítja önmagában a zene keletkezését. A fennmaradt hangszerek, képi ábrázolások és elméleti szövegek segítenek megérteni a zenélés szerepét, de nem adják vissza egykori hangzásának minden részletét.',
   'Az ókori görög zenei emlékek között a Szeikilosz-sírfelirat azért figyelemre méltó, mert szöveg és hangjelölés is fennmaradt. Egy mai előadás szabadon megválasztott hangszínt, hangszerelést és tempót is használhat. Az aquincumi víziorgona régészeti lelete különösen fontos magyar vonatkozás: a tárgyból megismerhetjük a hangszer felépítésének bizonyos elemeit, a rekonstruált hangzást mégsem szabad azonosítani egy kétezer éves koncertfelvétellel.'
  ],
  sourceCriticism:'Az ókorra alkalmazott modern hangrendszerek és az itt játszható szintetizált modell nem hiteles régészeti hangrekonstrukciók. A jegyzet kultúrákat általánosító kijelentéseit forráskritikával kell kezelni.',
  classroom:{
   audience:'7–8. osztály vagy egyetemi bevezető szeminárium',duration:'15 perc',
   objective:'Legalább háromféle történeti zeneforrás azonosítása és egy mai rekonstrukció bizonytalanságainak megfogalmazása.',
   phases:[
    {heading:'1. Forrásszemle',task:'A csoport képet lát ókori hangszerről, egy görög dallamjelölésről és egy mai koncertelőadásról.',observe:'A három tárgyat külön kategóriába tudják sorolni: régészeti lelet, kotta, interpretáció.'},
    {heading:'2. Két saját hangmodell',task:'Hallgassák meg a kíséret nélküli dallammodellt, majd ugyanazt eltérő kísérettel; a két változat nem ókori zene.',observe:'A tanulók legalább két modern előadói döntést észlelnek, például a kíséretet és hangszínt.'},
    {heading:'3. Valódi műforrás',task:'Nyissák meg a Szeikilosz-dallam már hivatkozott két mai megszólaltatását, és állítsanak fel összehasonlítási táblázatot.',observe:'A fennmaradt dallami forrás és a választott hangszerelés közti különbséget megnevezik.'},
    {heading:'4. Múzeumi címke',task:'Írjanak négy mondatos, óvatos forráskritikai bemutatást az aquincumi víziorgonáról.',observe:'A szöveg nem állítja, hogy a mai felvétel az ókori hangzás pontos másolata.'}
   ],
   differentiation:['Kezdők kapjanak három előre felírt forrástípust és képes választókártyát.','Haladók különítsék el az ősi hangszerek anyagára és tényleges hangszínére vonatkozó következtetéseket.'],
   evidence:['A forrás és a modern értelmezés fogalmának pontos elkülönítése.','Legalább egy konkrét bizonytalansági tényező megnevezése önálló mondatban.']
  },
  listening:{
   instruction:'A két saját modellen azonos dallam mellett a kíséret megjelenésére figyelj; utána valós felvételre alkalmazd ugyanezt a megfigyelési logikát.',
   comparison:'Egyszólamú hangzás – kísérő réteggel megszólaltatott ugyanaz a dallam.',
   questions:['Melyik változatban hallható több egymástól elkülönülő hangforrás?','Miért nem állíthatjuk a hangmodellről, hogy „így szólt az ókori görög zene”?'],
   answer:'A kíséretes változatban a dallam mellett további hangok hallhatók. Ez csupán az előadói rétegek elkülönítését szemlélteti, nem egy ókori korhű művet.'
  }
 },
 {
  periodId:'kozepkor',sourcePages:[3,4],
  thesis:'A monódia és az organum különbsége valóban meghallgatható, ha a szólamok számát tudatosan figyeljük.',
  interpretation:[
   'A középkor európai írott zenéjének jelentős forrásanyaga a liturgikus ének. A gregorián repertoár tipikusan egyszólamú; az egyszólamúság azonban nem jelenti azt, hogy egyetlen énekes adja elő. A dallamokat sokan énekelhették egyhangúlag. A hangrendszer modális szerveződése és a latin szöveghez kapcsolódó szövegmondás értelmezése nélkül a hallgató könnyen összekeverheti a historikus gyakorlatot a modern tonalitás fogalmaival.',
   'Az organum a már ismert dallamhoz egy vagy több további szólamot rendelő korai többszólamú technikák gyűjtőneve. Kezdő oktatási összehasonlításban egy egyszerű párhuzamos szólam is megvilágíthatja a többszólamúság alapötletét, de az ilyen hangszeres szintetizált modell nem helyettesíti a középkori előadási gyakorlat sokféleségét. Guido d’Arezzo szolmizációs és vonalrendszeres tanítási újításai a hangok követhetőbb és ismételhetőbb lejegyzésében jelentettek előrelépést.'
  ],
  sourceCriticism:'A modern ötvonalas kotta, a temperált hangolás és a szintetizátor hangszíne nem tekinthető hiteles középkori hangzásnak. Az organum nem csupán párhuzamos kvintmozgás volt.',
  classroom:{
   audience:'6–8. osztály',duration:'12 perc',
   objective:'Egyszólamúság és kétszólamúság hallás utáni, indokolható megkülönböztetése.',
   phases:[
    {heading:'1. Egyszólamúság',task:'Hallgassák meg a modális hangulatú, saját készítésű dallammodellt.',observe:'Egyetlen dallamvonal követhető, akkor is, ha elképzelésben kórus énekelné.'},
    {heading:'2. Második szólam',task:'Hallgassák meg ugyanazt a dallamot alatta mozgó, kvinttávolságra írt második szólammal.',observe:'A tanulók a két, egy időben megszólaló hangmagasságot megkülönböztetik az előző, egyszólamú változattól.'},
    {heading:'3. Történeti kitekintés',task:'Hasonlítsanak össze gregorián éneket és Pérotin-műrészletet a már meglévő külső műkeresőkkel.',observe:'Az eredeti művekben többféle ritmikai és szólamviszony azonosítható.'},
    {heading:'4. Jegyzetrajz',task:'Rajzoljanak két vonalat: az egyiken egy motívum, a másikon párhuzamos vagy kitartott hang.',observe:'Az elkészült két idősáv a valóban hallható dallamvonalak számát és együttmozgását is megmutatja.'}
   ],
   differentiation:['Kezdők kézjelzéssel válaszolhatnak: egy vagy két szólam?','Haladók azonosíthatják, mikor haladnak együtt, és mikor különböznek a hangok.'],
   evidence:['A dallamvonal és az előadók száma nem keveredik össze.','A többszólamúságot hallási megfigyeléssel, nem pusztán tankönyvi definícióval indokolják.']
  },
  listening:{
   instruction:'Az A példa egyetlen modális jellegű dallam, a B ugyanannak a dallamnak egyszerű kétszólamú modellje.',
   comparison:'Monódia – oktatási célú párhuzamos organum-modell.',
   questions:['Hány egymástól elkülöníthető szólamot hallasz?','A második változatban a két hang egyszerre változik vagy felváltva indul?'],
   answer:'Az első modellen egy, a másodikon két egyszerre mozgó hangvonal szerepel. Ez egyszerű didaktikai párhuzamos mozgás, nem hiteles organum-kivonat.'
  }
 },
 {
  periodId:'reneszansz',sourcePages:[4],
  thesis:'A reneszánsz polifónia imitációs belépéseit a szólamok időbeli eltolódásával lehet legegyszerűbben szemléltetni.',
  interpretation:[
   'A 15–16. század vokális polifóniájában az egyes szólamok gyakran egyenrangú zenei gondolatokat valósítanak meg. Az imitáció során a jellegzetes motívum egyik szólam után másikban is megszólal, ami a hallgatót az időben egymásra épülő belépések felismerésére készteti. A motetta, mise és világi madrigál különböző szöveges és társadalmi helyzeteket képvisel; nem helyes az egész korszakot egyetlen a cappella műfajjal azonosítani.',
   'A hangjegynyomtatás elterjedése a zenei művek nagyobb földrajzi terjedését és másféle előadási gyakorlatok kialakulását segítette. A reneszánsz zene nem kizárólag imitációs szerkesztésű: léteznek homofón, akkordszerű szakaszok és önálló hangszeres művek is. Két saját összehasonlító modell alkalmas arra, hogy a teljes, együtt megszólaló akkordblokkok és az egymás után belépő szólamok eltérését hallhatóvá tegye.'
  ],
  sourceCriticism:'Az oktatómodell modern szintetizált hangszíne és temperált hangolása nem reneszánsz kórushangzás. A valós Palestrina- vagy Josquin-művet mindig teljes előadásból származó részlettel is vizsgáljuk.',
  classroom:{
   audience:'7–8. osztály, középiskola',duration:'14 perc',
   objective:'A homofón és imitációs szövés közti hallható szerkezeti különbség felismerése.',
   phases:[
    {heading:'1. Együtt indulás',task:'A mintahangzás első változatában egyszerre induló, egyszerre váltó akkordhangokat hallanak.',observe:'A hallgatók az egyszerre induló három akkordhangot közös mozdulattal, téves késleltetés nélkül jelzik.'},
    {heading:'2. Imitáció',task:'Második modellben ugyanaz a négyhangú motívum két eltérő időpontban kezdődik.',observe:'A tanulók a késleltetett szólam belépési idejét a második lejátszás során következetesen azonosítják.'},
    {heading:'3. Valódi reneszánsz példa',task:'Rövid Josquin- vagy Palestrina-részletben kézfelemeléssel jelzik az új belépést.',observe:'Az előző modellben tanult mintafelismerés valódi kórushangzásba átvihető.'},
    {heading:'4. Szerkezeti vázlat',task:'Két vízszintes idősávon jelölik a szólamok kezdését és közös zárását.',observe:'A két felrajzolt idősávon az imitációs kezdések időpontja és a közös lezárás szemléletesen látható.'}
   ],
   differentiation:['Kezdők csak a második belépés időpontját jelölik.','Haladók azonosítják az imitált motívum hangmagassági eltérését és egy homofón lezárást.'],
   evidence:['A homofón és utánzásos textúra definícióját konkrét hallási tapasztalat támasztja alá.','A hallgató nem minden együttes éneklést nevez imitációnak.']
  },
  listening:{
   instruction:'Előbb az együtt váltó akkordokat hallgasd, majd ugyanazt a motívumot két külön belépéssel. A kettő nem azonos történeti kompozíció.',
   comparison:'Homofón akkordmozgás – két szólamban eltolva belépő imitáció.',
   questions:['Hányszor indul újra felismerhetően a motívum?','Melyik változatnál tudsz minden hangváltásra egyszerre tapsolni?'],
   answer:'A homofón modellben az akkordhangok együtt haladnak, az imitációban a második szólam később indítja a rokon motívumot.'
  }
 },
 {
  periodId:'barokk',sourcePages:[5,6],
  thesis:'A szekvencia és a continuo eltérő szerkesztési rétegek; a hallgató mindkettőt önállóan megfigyelheti.',
  interpretation:[
   'A barokk zenében a basso continuo nem egyetlen kötelező hangszer neve, hanem a basszusvonalra épülő, gyakran harmóniákat is megvalósító kísérő gyakorlat. A kor zenei műfajai, a korai opera, az oratórium, a szvit, a concerto és a fúga különböző összjátékot és előadói szervezetet kívántak. A ritornelló elve egy visszatérő zenei anyaggal teszi követhetővé a nagyobb formát; a szekvencia egy zenei fordulatot új hangmagassági szinten ismétel.',
   'A történeti zenehallgatásnál célszerű különféle részleteket egymás mellé helyezni: Vivaldi versenyművében a ritornelló és a szóló szakaszok váltását, Bach fúgájában a témabelépések egymásutánját. A két új, önálló hangmodell közül az egyik szekvenciális motívumokat, a másik basszuskísérettel megszólaló dallamot mutat. A hangszínek nem korabeli hangszerek akusztikai másolatai.'
  ],
  sourceCriticism:'A basso continuo nem egyszerűen egy mindenütt egyforma „csembalós balkéz”; a korabeli előadói gyakorlat változatos. A virtuozitás és a fúga sem kizárólag barokk jelenség.',
  classroom:{
   audience:'8. osztály / középiskola',duration:'13 perc',
   objective:'A szekvenciális motívum és a lassabban mozgó basszus-kísérő szólam önálló hallási felismerése.',
   phases:[
    {heading:'1. Motívum',task:'A szekvenciális hangmodellt kétszer hallják meg, és a kezdő motívum hangmagasságát összevetik.',observe:'Az ismétlés nem pontosan ugyanott, hanem új magassági szinten hangzik.'},
    {heading:'2. Basszus',task:'A kíséretes mintában külön jelezzék a felső dallamot és az alsó hosszabb basszushangokat.',observe:'A felső, gyorsabban mozgó dallamot és a ritkábban váltó mély basszust a tanulók külön kézjellel jelölik.'},
    {heading:'3. Műhallgatás',task:'A már hivatkozott Vivaldi-felvételen keressenek visszatérő zenekari ritornellót.',observe:'A tanuló a visszatérő zenekari fordulatot konkrét műrészlethez köti, és nem egyszerű hangszínváltást jelöl.'},
    {heading:'4. Összehasonlítás',task:'Írjanak két mondatot: mi ismétlődik a szekvenciában, és mi az alap a continuo-kíséretben?',observe:'A tanuló a szekvenciát magasságában változó ismétlésként, a continuót basszushoz kapcsolódó kíséretként definiálja.'}
   ],
   differentiation:['Kezdők két, egymás után elhangzó motívum közti magasabb–mélyebb viszonyt jelölik.','Haladók a basszushanghoz kapcsolódó harmóniai változást is megfigyelhetik.'],
   evidence:['A szekvenciát új hangmagassági szinten megismételt zenei fordulatként ismerik fel.','A kísérő basszus és a vezető dallam viszonya hallásban követhető.']
  },
  listening:{
   instruction:'Az első modellben hallgasd a motívum hangmagassági lépcsőzését, a másodikban külön a basszust.',
   comparison:'Szekvenciális motívumsor – dallam önálló basszuskísérettel.',
   questions:['Melyik hangzó példában hallasz egy fordulatot több magasságból?','Melyikben van a dallamtól eltérő tempójú, mély kísérőréteg?'],
   answer:'A szekvenciamodell emelkedve ismétel; a kíséretes modellben a basszus hosszabb, harmóniát kijelölő hangokkal halad.'
  }
 },
 {
  periodId:'klasszika',sourcePages:[6],
  thesis:'A világosan záruló frázis és az átalakított motívum megkülönböztetése segít a klasszikus formák követésében.',
  interpretation:[
   'A bécsi klasszika zenéjében gyakori a jól elkülöníthető mondatszerkezet, a világos formai tagolás és a motívumok tudatos fejlesztése. A periodikus frázis azonban nem jelent minden négyütemes résznél egyforma hangsúlyt vagy mechanikus szimmetriát. A szonátaforma témái között lehet kontraszt, tematikus rokonság és hangnemi átrendeződés is; a forma nem pusztán két külön dallam egymás mellé helyezése.',
   'Haydn, Mozart és Beethoven életművében a rövid ritmikai magból felépíthető nagyobb formák hallási követése különösen hasznos. A hangzó összehasonlítás egyik modellje világos, lezáró kérdés–felelet frázist mutat, a másik egy rövid motívum ritmikai átalakulását. Ezután Mozart kamarazenéjében vagy Beethoven V. szimfóniájában az eredeti műben azonosítható szerkesztési eljárások kerülhetnek előtérbe.'
  ],
  sourceCriticism:'A két saját, néhány másodperces zenei fordulat nem egy teljes szonátaforma, és nem idézet Mozarttól vagy Beethoventől. A klasszika és romantika időhatárai átfednek.',
  classroom:{
   audience:'8. osztály / középiskola',duration:'12 perc',
   objective:'A tisztán lezáruló frázis és az átalakított, mégis felismerhető ritmikai motívum különbségének meghallása.',
   phases:[
    {heading:'1. Frázis',task:'Hallgassák meg a kérdés–felelet jellegű hangmintát, majd mutassák meg a zárás pontját.',observe:'A két frázis lehetséges zárását egymással összevetve meg tudják nevezni, melyik ponton érzik a legerősebb feloldódást.'},
    {heading:'2. Motívum',task:'Második modellen ugyanazon rövid ritmusmag eltérő hangmagassági alakjait keresik.',observe:'A visszatérő ritmikai alak felismerhető a dallami változás ellenére.'},
    {heading:'3. Történeti mű',task:'A Mozart- vagy Beethoven-felvételben jelöljék a felismerhető motívum visszatérését.',observe:'A saját modellen megismert elv teljes mű részletére átvihető.'},
    {heading:'4. Egyszerű kotta',task:'Egy kétütemes saját motívumból alkossanak feleletet és jelöljék a záróhangot.',observe:'A saját feleletben világos kezdés és zárás, továbbá az első motívumhoz kapcsolható ritmikai megoldás szerepel.'}
   ],
   differentiation:['Kezdők a zárást kézfelemeléssel jelzik, nem szükséges szolfézslejegyzés.','Haladók a kérdés és felelet harmóniai kapcsolatát is értelmezhetik.'],
   evidence:['Konkrét dallami helyhez rendelt fráziszárás.','Motívumazonosság felismerése eltérő hangmagassági alak mellett.']
  },
  listening:{
   instruction:'Az A minta egyszerűen lezárul, a B egy rövid motívum többszöri változatát tartalmazza.',
   comparison:'Tagolt kérdés–felelet dallam – motívumfejlesztő modell.',
   questions:['Hol érzed a legerősebb zárást?','Melyik ritmikai forma tér vissza eltérő hangokon?'],
   answer:'Az első dallam kiegyensúlyozott feleletben ér véget, a másodikban a rövid motívum változó hangmagassággal és ritmussal tér vissza.'
  }
 },
 {
  periodId:'romantika',sourcePages:[7,12,13],
  thesis:'A kifejező dallamív, kromatika és tematikus átalakítás jól vizsgálható anélkül, hogy minden romantikus művet programzenének neveznénk.',
  interpretation:[
   'A romantika zenéje sokféle szerzői magatartást foglal magába. A műdal, karakterdarab, szimfonikus költemény, opera és virtuóz hangszeres kompozíció nem ugyanazon céllal született. A programzene esetében zenén kívüli gondolat, irodalmi mű vagy természeti kép kapcsolódhat a zenei szerkezethez; ettől még nem minden dinamikus vagy érzelmes darab programzene. A gazdagabb harmóniai és kromatikus nyelv a tonális tájékozódást is árnyalhatja.',
   'Schubert műdalaiban a szöveg és kíséret összefüggése, Chopin zongoraműveiben a kifejező előadásmód, Liszt zenéjében a motívumok átalakítása jól szemléltethető. A magyar vonatkozású forrásjegyzet a verbunkos és a nemzeti törekvések történetét is érinti. A saját hangminták előbb a dallami ív és egy kromatikusan színezett fordulat eltérését játsszák le; később eredeti Liszt-művet kell hallgatni a tényleges hangzás és forma felismeréséhez.'
  ],
  sourceCriticism:'A modern szintetizátor legato- és dinamikai modellje nem 19. századi zongora, és egy kromatikus hang önmagában nem határoz meg korszakot. A verbunkos és a népzene műfaji elkülönítése szükséges.',
  classroom:{
   audience:'8. osztály / középiskola',duration:'14 perc',
   objective:'A nagyívű cantabile dallamvezetés és a félhanglépésekkel létrehozott kromatikus színezés hallás utáni elkülönítése.',
   phases:[
    {heading:'1. Cantabile',task:'A lírai, ívelt hangmintát egyszer hallják, majd kézmozdulattal rajzolják fel a dallam emelkedését és ereszkedését.',observe:'A tanulók a hangmagassági tetőpontot a két visszahallgatás során következetesen azonos helyen jelölik.'},
    {heading:'2. Kromatika',task:'A második hangmintában keressék meg a szomszédos félhanglépéseket és a feszültség növekedését.',observe:'A két hangmodell megkülönböztetését a jelen lévő félhanglépésekre és a dallami ív eltérésére alapozzák.'},
    {heading:'3. Valódi mű',task:'Liszt Les Préludes című művéből vagy Chopin egy rövidebb részletéből hallgatnak; előadás közben követik a dinamika ívét.',observe:'Az eredeti hangfelvételben a hangszíni és dinamikai változásra is figyelnek.'},
    {heading:'4. Fogalomalkalmazás',task:'Összehasonlítják a programzene és az érzelmes, de konkrét program nélküli darab lehetséges értelmezését.',observe:'Nem következtetnek automatikusan történetre pusztán a hangulatból.'}
   ],
   differentiation:['Kezdők hangmagassági irányt követnek, a hangnevek ismerete nélkül.','Haladók megnevezhetik a kromatikus szomszédhangokat és a harmóniai szerepüket.'],
   evidence:['A dallamív és az expresszív előadói eszközök megkülönböztetése.','A programzene fogalmának nem túláltalánosító alkalmazása.']
  },
  listening:{
   instruction:'Az első dallam nagyobb ívű és egyszerűbb hangkészletű, a második kisebb félhanglépésekből épül.',
   comparison:'Lírai dallamív – kromatikusan színezett rövid motívum.',
   questions:['Hol található a dallam legmagasabb hangja?','Melyik változat tartalmaz egymás melletti félhanglépéseket?'],
   answer:'Az ívelt motívum több nagyobb hangközlépéssel éri el a tetőpontot; a kromatikus modell szűk félhangmozgásokat használ.'
  }
 },
 {
  periodId:'huszadik',sourcePages:[8,9,10,11,12,13,14,15,16],
  thesis:'A 20–21. század zenei sokféleségét nem lehet egyetlen hangzásra vagy műfajra egyszerűsíteni.',
  interpretation:[
   'A 20. századi és kortárs zene egyszerre jelent új műzenei nyelveket, a népzene kutatásával és újraértelmezésével foglalkozó kompozíciókat, a dzsessz különböző hagyományait, elektronikus technológiákat és tömegkulturális műfajokat. Az átadott zenetörténeti jegyzet 8–16. oldala igen nagy terjedelemben tárgyalja a jazz, populáris zene, diszkókultúra, elektronikus zene és magyar zenetörténet témáit. Ezeket nem célszerű mind „20. századi komolyzenének” nevezni, de összehasonlító zenetörténeti oktatásban fontos párhuzamokat adnak.',
   'Bartók és Kodály népzenekutatása elválasztható konkrét műveik szerkesztési elveitől, noha a két terület egymásra hatott. Sztravinszkij egyes műveiben a szabálytalan hangsúlycsoportok, a jazzben a szinkópa és improvizáció, a minimalizmusban a szigorúan ismétlődő folyamatok eltérő zenei célokat szolgálnak. Az oktatómodellek közül az első egy tudatosan 2+2+3-as akcentuscsoportokat használó saját ritmus, a második egy ismétlődő osztinátóra épülő rövid hangszeres textúra. Egyik sem Bartók-, Reich- vagy jazzmű-részlet.'
  ],
  sourceCriticism:'A 20. század nem egységes stíluskorszak. A népdalgyűjtés, alkotói feldolgozás, szórakoztató zene, jazz és kortárs műzene fogalmi különválasztása különösen fontos; a jegyzet egyes műfaji és történeti egyszerűsítéseit kritikával kell kezelni.',
  classroom:{
   audience:'8. osztály / középiskola / bevezető egyetemi szeminárium',duration:'16 perc',
   objective:'Az aszimmetrikus 7/8-os akcentuscsoport és az osztinátó szerepének megfigyelése, majd valódi műpélda összevetése.',
   phases:[
    {heading:'1. Aszimmetrikus lüktetés',task:'A 2+2+3 tagolású eredeti hangmodellt lépéssel vagy tenyérmozdulattal követik.',observe:'A hangsúlycsoportok követhetők anélkül, hogy egyenlő hosszúságú ütemrészeket erőltetnének.'},
    {heading:'2. Osztinátó',task:'A második modellben ismétlődő rövid alapszólam fölött változó hangokat figyelnek.',observe:'Az ismétlődő réteg megmarad a felső dallami változások ellenére.'},
    {heading:'3. Magyar kapcsolódás',task:'A hallgatók a már hivatkozott Bartók-mű vagy Kodály-felvétel hallgatásakor dokumentálják a népzenei eredet és zeneszerzői megoldás különbségét.',observe:'A műhivatkozásban elkülönül a forrásként felhasznált dallam és a teljes kompozíció.'},
    {heading:'4. Több stílus párhuzamosan',task:'Egyszerű történeti térképre felírják a népzenei kutatás, jazz, elektronikus zene és minimalizmus fogalmait.',observe:'Az egymással párhuzamosan létező hagyományokat nem rendezik egyetlen zárt időrendbe.'}
   ],
   differentiation:['Kezdők a 2+2+3 ritmust tapsmintával követik.','Haladók magyarázzák el a jazzbeli szinkópa és a minimálzenei ismétlés eltérő szerepét.'],
   evidence:['A 7/8 akcentuscsoportok helyes belső tagolása.','Egy konkrét hangzó ismétlés és egy valódi történeti mű közti szerkezeti különbség felismerése.']
  },
  listening:{
   instruction:'Hallgasd a hangsúlyos 2+2+3 ritmuscsoportot, majd az ismétlődő osztinátó fölötti mozgást.',
   comparison:'Aszimmetrikus 7/8-os akcentusmodell – ismétlődő osztinátómodell.',
   questions:['Hogyan csoportosíthatod a hét nyolcadot?','Melyik változatban hallasz újra és újra visszatérő önálló basszusmotívumot?'],
   answer:'Az első modell 2+2+3 nyolcados csoportokra tagolódik. A másodikban egy stabil alsó osztinátóra eltérő felső hangok kerülnek.'
  }
 }
];
