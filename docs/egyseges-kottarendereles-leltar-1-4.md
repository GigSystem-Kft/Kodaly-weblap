# Egységes kottamegjelenítés – leltár és migráció (1.4)

## Forrás és cél
A tulajdonos által feltöltött `borsotfoztem_transzponalhato_v6.html` példája MuseScore Studio 4.7.7 által előállított SVG-t és beágyazott MusicXML-t használ, a transzponáló viszont annak a **konkrét SVG-nek a koordinátáira** van ráírva. Emiatt nem másoljuk át minden kotta mellé ugyanazt a MuseScore SVG-t; a cél egységes, reszponzív, zenei adatból generált SVG.

## Egységes adatból rajzolható példák – első körben migrálva
| Hely | Tartalom | Megoldás |
| --- | --- | --- |
| `InteractiveMusicVisual` | hangsor/hangkészlet és 1/2/4/8/16 hangos ritmus | `UnifiedScore` |
| `SolfegeScaleVisual` | dó–dó′, magyar szolmizáció | `UnifiedScore` |
| `CollectionLessonVisual` | biton, triton, tetraton, pentaton, bichord, trichord, pentachord, hexachord és motívumok | `UnifiedScore` |
| `IntervalExamplesVisual` | prím–oktáv, 13 minőség (és tritónusz) | `UnifiedScore` |
| `ChromaticScaleVisual` | C′–C″ kromatikus hangsor | `UnifiedScore` |
| `TonalExamplesVisual` | C/G/D/F/B dúr, 3 a-moll változat, hármashangzatok és fordítások | `UnifiedScore` |
| `MeterExamplesVisual` | 2/4, 3/4, 4/4, 6/8, két ütem | `UnifiedScore` |
| `RhythmFiguresVisual` | nyújtott, éles, szinkópa, triola | `UnifiedScore` |
| `PitchNamesView` | C–H hangok / szolmizáció | `UnifiedScore` |

Az új eszköz a magyar H és B megkülönböztetésével, előjegyzéssel, pótvonalakkal, hangértékekkel, hármashangzatokkal, félhangos transzponálással, keresztes/bés írásmóddal, SVG- és MusicXML-exporttal dolgozik. Az olyan jelenetekben, amelyeknél a hangmagasság lényeges, a hangzó példa is együtt transzponálódik. Ritmikai példáknál nem állítjuk azt, hogy az ütőhangszeres hangsúlypróba transzponálható.

## Csak képi forrásból látható, ezért még NEM migrált elemek

- `src/assets/images/ritmus_egesz.png`, `ritmus_fel.png`, `ritmus_negyed.png`, `ritmus_nyolcad.png`, `ritmus_tizenhatod.png`, `ritmus_szunetek.png` – hangértékek, szünetek, tábla és galéria.
- `src/assets/images/elmelet_abc.png`, `elmelet_kulcsok.png`, `elmelet_jelek.png`, `elmelet_utemmutatok.png`, `elmelet_utemmutatok2.png`, `elmelet_ritmusok.png`, `elmelet_hangsor.png`, `elmelet_hangkozok.png`, `elmelet_durok.png` – összetett, több elemet tartalmazó táblázatok.
- `src/data/lessonIllustrations.ts` ezek közül több képet az 01–05. fejezetekbe is beilleszt; a fájlokat a kották pontos átírásáig nem távolítjuk el.
- A tankönyvek 1–4 JPG/PDF oldalai, a ritmikai kutatási kötet oldalai, az egyetemi jegyzet képei – nyomtatott oldalak, nem különálló lejegyzett MusicXML-fájlok.
- A kvintkör és furulya-tanulási SVG-k diagramok, nem kottafejekből felépülő dallamok.

**Miért maradnak meg a képek?** Az egyszerű PNG/JPG/PDF nem hordoz biztos, géppel feldolgozható hangmagasságot, ritmust, hangnemet, oktávot, polifóniát és szöveg-alárendelést. A szabad szemmel hasonló, de egy félhanggal hibás átirat oktatási hibát okozna. Az érintett képeket MusicXML-forrás vagy kézzel bevitt és szakmailag jóváhagyott adatsor alapján, egyenként lehet felváltani.

## Következő migrációs kör
1. Az összes önálló, képbe égetett kottapéldához MusicXML-t vagy eredeti MuseScore-fájlt társítani.
2. A forrásból előnézeti SVG-t és MusicXML-hangnemváltozatokat előállítani; minden képnél hangmagasság, ritmus, előjegyzés, szolmizáció, ütem és szöveg szakmai ellenőrzése.
3. Ha minden régi példa ellenőrzötten kiváltható, `lessonIllustrations`, `NoteGallery`, `NotationTable` képhivatkozásait átvezetni a közös komponensre; a tankönyvek eredeti oldalképeit továbbra is változatlanul hagyni.

## Kiadási szabály
Amíg az automata és manuális kottaszakmai ellenőrzés nincs lezárva, a változás fejlesztési PR marad. A működő PWA 1.3, a tanulói eredmények, a profilok és az adminszövegek nem módosulnak.
## 2026-11-28: eredeti MuseScore ritmusérték-minták

A szerző öt külön MusicXML 4.0 állományt adott át (MuseScore Studio 4.7.7). A teljes, érintetlen XML tartalom a `public/musicxml/ritmus/` mappában, feldolgozási metaadatok a `src/data/rhythmMusicXmlSources.ts` fájlban találhatók.

| Forrás | G′ hangok darabszáma | 4/4 összérték | Kötőgerendázás (az eredeti XML szerint) |
| --- | ---: | --- | --- |
| `egesz.musicxml` | 1 egész | 4 negyed | nincs |
| `fel.musicxml` | 2 fél | 4 negyed | nincs |
| `negyed.musicxml` | 4 negyed | 4 negyed | nincs |
| `nyolcad.musicxml` | 8 nyolcad | 4 negyed | 1–4, 5–6; utolsó két hang külön |
| `tizenhatod.musicxml` | 16 tizenhatod | 4 negyed | 1–4, 5–8, 9–12, 13–14; utolsó két hang külön |

**Fontos eredeti grafikai szándék:** az öt MusicXML-fájl minden vonalrendszeri vonala `line-detail print-object="no"` jelölésű. A további megjelenítőnek ezt a **vonal nélküli ritmuspélda**-formátumot támogatnia kell. A ritmusképleteket nem szabad önkényesen újracsoportosítani (pl. a nyolcadot 4+4-be, a tizenhatodot 4+4+4+4-be), mert a szerző más kötőgerendázást adott meg.

Automatikus forrásintegritási teszt: `scripts/test-rhythm-musicxml-sources.ts`; ellenőrzi a darabszámot, összértéket, G4 hangot, 4/4 ütemet, öt elrejtett vonalat és a pontos beam csoportokat.

**Állapot:** a forrásokat GitHubon rögzítettük és védjük a véletlen átírástól. A meglévő `NotationTable` ritmusképei még nem lettek lecserélve; erre csak a MusicXML-t értő, profi SVG-kottagrafikai megjelenítővel végzett szakmai vizuális összevetés után kerüljön sor. A szünetértékek külön MusicXML-anyagát még nem kaptuk meg.

## 2026-11-29: szerzői MuseScore SVG-referenciák és feliratos MusicXML-k

**Megérkezett** hat egyedi, valódi SVG-vektorgrafika: `egesz.svg`, `fel.svg`, `negyed.svg`, `nyolcad.svg`, `tizenhatod.svg`, `szunetek.svg` (eredetiek a `public/notation/ritmus/` mappában). A kétszer átadott `tizenhatod.svg` / `tizenhatod-1.svg` bájtazonos volt; egy változatot tartunk meg.

A vektorgrafikák a `NotationTable`, `NoteGallery` és az `src/data/lessonIllustrations.ts` kapcsolódó hangérték-/szünetábráiban **lecserélik a korábbi PNG-megjelenítést** a fejlesztési ágon. A korábbi PNG-fájlok megmaradnak a repóban a visszaállíthatóság érdekében. Az alapritmus illusztrációk SVG-jeit az offline PWA alkalmazásváz is előre gyorsítótárazza.

**Új MusicXML:** `public/musicxml/ritmus/egesz-feliratos.musicxml`, `negyed-feliratos.musicxml`, `nyolcad-feliratos.musicxml`, `tizenhatod-feliratos.musicxml`, `szunetek.musicxml`. A korábbi öt XML változatlanul megmarad, mert az új formák a ritmusszótagokat vagy megjelenítési beállításokat egészítik ki.

- Egész: `TÁ – Á – Á – Á` felirat külön zenei szövegként.
- Negyed: négy `TÁ` jelölés.
- Nyolcad: nyolc `TI` dalszövegszótag, kötőgerendák 1–4 és 5–6; utolsó két hang külön.
- Tizenhatod: tizenhat `RI` dalszövegszótag, kötőgerendák 1–4, 5–8, **9–10, 11–12**, utolsó négy hang külön. Ez eltér a korábbi, felirat nélküli XML 9–12 és 13–14 csoportjaitól; az utóbbi fájlt ezért nem írjuk felül.
- Szünetek: tizenhatod, nyolcad, negyed, fél, egész szünet; az extra hatodik tizenhatod szünet `print-object="no"`, vagyis csak a MuseScore tördeléséhez kell. Az ütemmutató **8/4, de szándékosan láthatatlan**: ez szemléltető jelábra, **nem szokványos 4/4 ritmusgyakorlat**.

Az új 11 forrásállomány SHA-256 integritását, a módosított nyolcad/tizenhatod ritmusszótagokat és kötőgerendacsoportokat, a rejtett szünetet és a felhasználási pontokat a `scripts/test-approved-rhythm-svgs.ts` automatikus teszt ellenőrzi.

Az itt felhasznált SVG-k **kész, szerző által exportált vektorképek**, nem futásidőben újraszedett MusicXML-kották. A dinamikus, hangnemváltásos MusicXML-renderelés továbbra is az 1.4-es fejlesztés külön feladata. A beépítés még csak PR-változás, az éles CloudPanel/PWA-nak nincs új verziója.

## 2026-11-29 – szövegközi elrendezés, 1.1 és 1.2 átszervezése

Az alfejezetek felhasználói kérése szerinti új címei:
- **1.1 Ritmus, ritmusértékek, szünetek** – a szünetek magyarázata átkerült ide az 1.2-ből.
- **1.2 Ritmusképletek** – az 1.2-ből eltávolítottuk a szünetek magyarázatát.

Az összes forrásként már ellenőrzött SVG nem a tananyag végén szereplő `Szemléltető kottaképek` blokkban, hanem **a lecke megfelelő magyarázó mondata után** jelenik meg. Az új képek az eredeti MuseScore SVG-k:

| Alfejezet | Kapcsolódó magyarázat | Beágyazott kép |
| --- | --- | --- |
| 1.1 | Egész érték, tá-á-á-á | `/notation/ritmus/egesz.svg` |
| 1.1 | Fél érték, tá-á | `/notation/ritmus/fel.svg` |
| 1.1 | Negyed érték, tá | `/notation/ritmus/negyed.svg` |
| 1.1 | Nyolcad érték, ti-ti | `/notation/ritmus/nyolcad.svg` |
| 1.1 | Tizenhatod érték, ri-ri | `/notation/ritmus/tizenhatod.svg` |
| 1.1 | Szünetértékek | `/notation/ritmus/szunetek.svg` |
| 1.2 | Szinkópa | `/notation/ritmus/szinkopa.svg` |
| 1.2 | Éles ritmus | `/notation/ritmus/eles.svg` |
| 1.2 | Nyújtott ritmus | `/notation/ritmus/nyujtott.svg` |
| 1.2 | Triola | `/notation/ritmus/triola.svg` |

Az 1.2 új, eredeti MusicXML-forrásai: `public/musicxml/ritmus/{szinkopa,eles,nyujtott,triola}.musicxml`. A valós időértékek 2/4-es szinkópa = nyolcad, negyed, nyolcad; 2/4-es éles = nyolcad + pontozott negyed; 2/4-es nyújtott = pontozott negyed + nyolcad; 1/4-es triola = három, egyenlő triolás nyolcad.

`src/data/inlineRhythmScores.ts` térképe a szövegindexhez köti a megfelelő vektorképet. `ChapterDetailView` a szöveggel együtt rendereli, külön nagyítható és hozzáférhető SVG-képként. Az alfejezeteknek nincs többé külön, ismétlődő lapvégi illusztrációs szakasza. A többi lecke képei nem változtak.

A PWA az összes tíz szövegközi SVG-t előre gyorsítótárazza, a tartalmi változásukat verzióváltásként kezeli. Ellenőrzés: `scripts/test-inline-rhythm-scores.ts` és a Chromium smoke teszt 1.1/1.2 ágai.

**Kiadási állapot:** az átrendezés még csak a #9 fejlesztési PR része, nem az éles CloudPanel/PWA állapota.
