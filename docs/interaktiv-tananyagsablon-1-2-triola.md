# Interaktív tananyagsablon 1.2 – a triola és a 3:2 osztás

## Új tananyag

**01. Tananyag → Ritmus → 1.2c A triola**.

A korábbi **1.2a Szinkópa** és **1.2b Nyújtott–éles ritmus** fejezetet nem váltja le: a harmadik lecke ugyanazt a RhythmLessonTemplate React-felületet használja, külön tananyagadatokkal, tanításmódszertani feladatokkal és MusicXML-lejátszással.

## Zeneelméleti modell

Egy negyed = 480 MusicXML egység.

| Példa | Hangindítások egy 2/4-es ütemben | MusicXML időérték | Jelölés |
| --- | --- | --- | --- |
| Négy közönséges nyolcad (kettős osztás) | 0, ½, 1, 1½ negyedhely | 4 × 240 | nyolcad, kettes gerendázás |
| Két nyolcadtriola (hármas osztás) | 0, ⅓, ⅔, 1, 1⅓, 1⅔ | 6 × 160 | nyolcad + time-modification 3:2 + két tuplet 3-as jel |

A time-modification elem a hangzási időt, a notations/tuplet a triolát jelölő 3-as megjelenítését biztosítja. A MusicXML generáló kötelezően megköveteli a triolánkénti három egyenlő hangot és az ütemegység elején induló csoportot. Az eredeti egynegyedes triola ritmusképlet változatlanul elérhető; a feladat új triola-ket-negyed változata két negyedre szól.

Mindkét ritmuspélda **azonos G4 hangon** szólal meg: a hallgatónak a kettes vagy hármas osztást kell hallania, nem a dallamot felismernie. A mérő és a tempó nem változik. Két nyolcadtriola 2/4-ben **nem ugyanaz**, mint a 6/8-os ütem.

## Hat lépés – közös tananyagsablon

1. Célok, előismeret
2. Hallásos felismerés, összehasonlító kotta, Web Audio lejátszás, BPM és mérőütés
3. Kettős és hármas osztás tudatosítása (négy vagy hat nyolcadhely)
4. Halláspróba, szókártyák, párosító, négykérdéses önellenőrzés
5. Ének-zene tantárgy-pedagógiai óratervezés, differenciálás
6. Források és másolható kérdések az oldal meglévő AI Tanársegédjéhez

## Ellenőrzések

- scripts/test-triola-lesson.ts: hangindítások, 160/240 egységek, triolajelölés, teljes 2/4, eltérő tempók, stabil fejezetazonosító.
- scripts/browser-smoke.mjs: közös motor asztali és mobil Chromiumon, két OSMD-kotta és 10 hangfej, hangzó példa, titkos feladat, önellenőrzés és axe.
- Kézi ének-zenei elfogadás: a ténylegesen hallható egyenletes 3:2 osztás és a MusicXML triolacsoportok olvasható 3-as jelölésének vizuális megítélése.
- A PHP, SMTP, biztonsági mentés és élesítési kapuk változatlanok. Nem írunk az éles MySQL adatbázisba.

A fejlesztés a #31-es, Szinkópára épülő tananyagsablon-ágon alapul; a main és az éles oldal nem érintett.
