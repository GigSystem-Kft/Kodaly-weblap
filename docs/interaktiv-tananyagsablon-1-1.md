# Zeneelméleti Műhely – interaktív tananyagsablon 1.1

## Két valóban azonos motorú mintafejezet

A Szinkópa (1.2a) és a Nyújtott–éles ritmus (1.2b) már ugyanazt a hatlépéses
React sablont használja. Mindkettő a **01. Tananyag → Ritmus** területen van,
külön, stabil alfejezetazonosítóval.

| Szerkezeti elem | Közös kód | Témaspecifikus adat |
| --- | --- | --- |
| Tanulási célok és előismeret | RhythmLessonTemplate.tsx | szinkopaLesson.ts, nyujtottElesLesson.ts |
| Kották és hangzó összevetés | rhythmScoreMusicXml.ts, EngravedMusicXmlScore.tsx, audio.ts | patterns[].notes |
| Szókártyák, párosító, hallásfelismerés és önellenőrzés | RhythmLessonTemplate.tsx | cards, matches, questions |
| Tanításmódszertani útmutató | RhythmLessonTemplate.tsx | pedagogy, commonMistakes, differentiation, reflection |
| AI mintakérdések és magyar források | RhythmLessonTemplate.tsx | tutorPrompts, sources |
| Tanulási előrehaladás | a meglévő ChapterDetailView / progress rendszere | külön alfejezetazonosítók |

## Szakmai megkötések

- **Nyújtott**: TÁM–ti = pontozott negyed + nyolcad, 720 + 240 MusicXML egység.
- **Éles**: ti–TÁM = nyolcad + pontozott negyed, 240 + 720 MusicXML egység.
- Egy negyed = 480 MusicXML egység; mindkét példa egy 2/4-es ütem.
- A két hangzó ritmus minden hangja G4: a hallásfeladat nem oldható meg más dallam felismerésével.
- A pontozott negyed MusicXML-ben **quarter + dot**, nem külön jel, és nem három külön hang.
- A kottaképet, a teljes lejátszás hangjait és a kattintott hangjegyeket ugyanaz a notes[] adatsor határozza meg.
- A titkos hallásfeladat státusza nem fedheti fel a választ, beleértve a képernyőolvasó élő üzeneteit is.
- Az eredmények a fejezeten belüli mini-gyakorlatokban nem kerülnek automatikusan a szerverre; a meglévő teljesítési és fejezetkvíz-mentés változatlan.

## Új fejezet készítésének menete

1. Hozz létre egy új, magyar nyelvű RhythmLessonDefinition adatszerkezetet:
   célok, képletek, két hallható és jegyezhető példa, módszertan, feladatok és források.
2. A hangértékeket és hangmagasságokat a patterns[].notes mezőben add meg;
   biztosítsd a 960 MusicXML időegységet.
3. Használd a RhythmLessonTemplate React-komponenst az új oldalhoz.
4. Regisztráld az alfejezetet az eredeti musicData.ts navigációjában és a ChapterDetailView-ben,
   az eddigi stabil azonosítók megváltoztatása nélkül.
5. Egységteszteld a hangidőket, pontozást, forrásokat és kérdés-válasz kulcsot;
   Chromiummal asztali és érintéses mobilnézetben is ellenőrizd a kottát és a hangzó feladatot.
6. Élesítés előtt a meglévő PHP/CloudPanel kiadási kapukat, a visszaállítható mentést
   és a tényleges SMTP ellenőrzését külön teljesítsd.

A fejlesztési PR a Szinkópa #29 fejlesztési ágára épül, és **nem** közvetlenül a main ágra.
A #9-es, külön kottamegjelenítő PR több közös fájlt érint, automatikusan nem egyesítjük.
