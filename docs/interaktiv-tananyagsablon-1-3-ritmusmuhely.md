# Interaktív tananyagsablon 1.3 – Ritmusdiktálás és önálló ritmusalkotás

## Beépítés

**01. Tananyag → Ritmus → 1.2d Ritmusdiktálás és önálló ritmusalkotás**

A modul a Szinkópa (1.2a), Nyújtott–éles (1.2b) és Triola (1.2c) fejlesztés folytatása. Megmaradnak a stabil alfejezetazonosítók, a navigáció, a profilmentés és a PHP backend.

### Két üzemmód

**Hallás utáni diktálás:** 12 különböző, azonos hangmagasságú 2/4-es motívum közül választ a program. A feladat címét és a helyes MusicXML-kottát csak a válasz ellenőrzése után mutatja. Hallgatás közben a státuszszövegben sincs megoldásszivárgás; a hallgató hangértékkártyákat választ, majd a saját kottáját ellenőrzi a célkottával. A két utolsó kör nem azonos, a helyes kísérleteket csak az aktuális oldal állapotában tárolja.

**Saját ritmusalkotás:** negyed, nyolcad, pontozott negyed és nyolcadtriola építőelemekből önálló ritmust lehet összeállítani. A rendszer azonnal tiltja a 2/4-ből kilógó hangokat és a negyedhatáron kívül kezdett triolacsoportokat. A teljes ütemet valódi MusicXML-kottában mutatja, Web Audio motorral lejátszható, MusicXML fájlként helyben exportálható.

### Kotta és zenei modell

- Egy negyed = 480 belső MusicXML időegység; egy teljes 2/4 = 960.
- A nyolcad = 240, a negyed = 480, a pontozott negyed = 720.
- A nyolcadtriola hangjai 160–160–160 egységet kapnak (3:2 tuplet, time-modification és vizuális 3-as jel).
- Hangmagasság: egységes G4. A hallás utáni feladat a ritmusra, nem a dallamra koncentrál.
- Vegyes ritmusok esetén a két, azonos negyeden belüli szomszédos nyolcad egy gerendacsoport.
- A lejátszás ugyanazt a Web Audio időzítőt használja, mint a korábbi leckék.
- A modul **kezdő szintű**: egyetlen kétnegyedes ütem, nincsenek szünetek, átkötések, komplex vegyes triolák vagy szerveroldali munkamentés.

### Kód

- src/utils/rhythmWorkshop.ts: hangértékkártyák, 12 diktálási feladat, teljesítés, pontozás, triolakezdés ellenőrzése.
- src/utils/audio.ts: közös időzített lejátszó, saját ritmus lejátszása.
- src/utils/rhythmScoreMusicXml.ts: valós MusicXML, triolák és gerendázás.
- src/components/RhythmCreativeWorkshop.tsx: két működési mód, billentyűzet-/érintésvezérlés, kotta, export és módszertani útmutató.
- scripts/test-rhythm-workshop.ts: ritmushosszok, 12 motívum egyedisége, triolák és kottagenerálás.
- scripts/browser-smoke.mjs: titkos diktálás megoldásának elrejtése, hallás, lejegyzés, alkotás, MusicXML-letöltés, mobilos kotta és akadálymentesség.

### Elfogadási kapu

A GitHub automatikus tesztjei önmagukban nem jelentenek élesítési engedélyt. A kiadás előtt még szükséges a hangzási és kottaszedési szakmai próba, az SMTP tényleges kézbesítése, a biztonsági mentés és a CloudPanel-kiadás felülvizsgálata. A #9-es egységes kottamegjelenítő PR ettől továbbra is független.
