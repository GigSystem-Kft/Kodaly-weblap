# Interaktív tananyagsablon – 1. mintafejezet: Szinkópa

## Cél és hely

A meglévő React/Vite + PHP oktatási oldal **01. Tananyag → Ritmus, Tempó és Ütemfajták → 1.2a Szinkópa** alfejezetében használható, a jelenlegi 1.2 Ritmusképletek rész mellett.
A ritmus-szinkopa önálló, stabil azonosító; a régi alfejezetazonosítókat és hallgatói adatokat nem módosítjuk.

## Sablon – hat tanulási lépés

1. Célok, előismeret
2. Hallásos felfedezés, mérőütés, tempóváltoztatás
3. Fogalomalkotás, kotta, metrumhoz viszonyított magyarázat
4. Szókártyák, hallásfelismerés, párosító, négykérdéses önellenőrzés
5. Ének-zene tantárgy-pedagógiai alkalmazás, differenciálás
6. Források és mintakérdések az oldalon már működő AI Tanársegédhez

A tananyagszöveg, kérdések, források és az előállított MusicXML a
src/data/szinkopaLesson.ts állományban találhatók. A React felület a
src/components/SzinkopaInteractiveLesson.tsx komponensben van.

## Meglévő rendszerhez való kapcsolódás

- **Kotta:** a közös EngravedMusicXmlScore OSMD renderelő. Nem új, párhuzamos rajzolómotor.
- **Hang:** a közös playRhythmFigure Web Audio ütemező és leállító. Az egyenletes nyolcadok összehasonlító mintája a rhythmFigurePattern segítségével érhető el.
- **Fejezet és navigáció:** ChapterDetailView meglévő alfejezetkezelése.
- **Profil:** a meglévő „Alfejezet tanulmányozva” művelet a régi eredménymentési folyamatot használja. A mini játékpontok csak ebben a nyitott leckében élnek, nem kerülnek automatikusan a szerverre.
- **Fejezetkvíz:** a gomb az eredeti Ritmus-fejezet tesztnézetét nyitja meg; a meglévő kvíz eredménymentése változatlan.
- **AI:** a mintakérdések a meglévő Tanársegédbe másolhatók. Nincs új API, önálló AI-endpoint vagy kulcs.

## Kiadás előtti kötelező ellenőrzés

- npm test (benne: scripts/test-szinkopa-lesson.ts)
- npm run lint
- VITE_PHP_API=1 npm run build
- Mobil, billentyűzetes és hallás utáni próba: metronóm, leállítás, MusicXML, önellenőrzés.
- A #9 nyitott MusicXML-kottamegjelenítő PR változásaival össze kell egyeztetni.
- Élesítés csak a meglévő PHP ZIP / azonos commit / mentés / elfogadási folyamat után.

Ez a sablon nem módosít adatbázissémát és nem ír felül privát konfigurációt.
