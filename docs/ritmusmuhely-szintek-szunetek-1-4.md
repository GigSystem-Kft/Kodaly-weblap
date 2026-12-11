# Zeneelméleti Műhely – Ritmusműhely 1.4

## Fejlesztés

A meglévő **01. Tananyag → Ritmus → 1.2d Ritmusdiktálás és önálló ritmusalkotás** fejezetet
fokozatos, többütemes zenepedagógiai műhellyé bővítjük.

| Nehézség | Ütemek | Ritmuselemek | Diktálás |
| --- | --- | --- | --- |
| Alap | 1 × 2/4 | negyed, nyolcad | a korábbi egyszerű hangindítások |
| Közép | 2 × 2/4 | negyed, nyolcad, pontozott negyed, negyed- és nyolcadszünet | 5 előre ellenőrzött többütemes feladat |
| Haladó | 4 × 2/4 | az előzők + szabályos 3:2 nyolcadtriola | 5 négyütemes feladat |

A szintváltás az adott kör összes szerkesztési/értékelési állapotát törli, így korábbi
szintről származó lejegyzés vagy megoldás nem okozhat félreértést.
A tanár a hangzó feladatot és a saját alkotásokat ugyanazzal a metronómmal, állítható tempóval használhatja.

## Kotta és zenei megszólalás

- Egy negyed = **480 MusicXML egység**. Egy 2/4-es ütem 960 egység.
- A MusicXML kottában **1, 2 vagy 4 külön measure elem** van; az ütemmutató 2/4.
- A negyedszünet 480, a nyolcadszünet 240 egységű **rest**. A hangzó példában ezen idő alatt *nincs hangindítás*.
- A negyedekre kattogó metronóm minden ütem első negyedén külön hangsúlyt ad, többütemes példában is.
- Szünet és hang sem nyúlhat át ütemhatáron. Kezdőszinten a triola a negyedhatáron kezdődik.
- A 3:2 nyolcadtriola három 160 egységnyi eseményt és MusicXML time-modification + tuplet 3 jelölést kap.
- A szünetek a kottában nem aktív, hangot indító gombok: képernyőolvasó számára is „szünet – nincs hang”.
- A hangzó diktálás neve és a célkotta a válasz ellenőrzéséig titkos.

## Fontos határok

- Jelenleg kizárólag 2/4, ütemenként két negyed; nincs 3/4, 4/4 vagy 6/8.
- Nem támogatunk ütemhatáron átkötött hangot, összetett szünetcsoportokat, több szólamot és dallamalkotást.
- Az eredmény csak az oldalon, az adott munkamenetben látszik; **nincs szerverre mentés, érdemjegy vagy profil-integráció**.
- A zenei hangok továbbra is azonos G4 hangmagasságúak, a feladat *ritmikai* felismerésről szól.

## Regresszió és kiadás

A meglévő 1.2a Szinkópa, 1.2b Nyújtott–éles, 1.2c Triola és a régi 1.2d alapfeladat
továbbra is tesztelendő. Új teszt: scripts/test-rhythm-workshop-levels.ts.
A böngészős teszt ellenőrzi a többütemes kottát, szünetek hozzáférhetőségét, a 2 és
4 ütemes MusicXML exportot, a mobilos szerkesztést, a valódi hangzó lejátszás indítását és az axe akadálymentességet.

Az automatikus tesztek mellett kiadási feltétel marad a kézi zeneelméleti elfogadás,
az éles SMTP-kézbesítési próba, visszaállítható külső mentés, és a CloudPanel-kiadás hash-ellenőrzése.
**Draft PR esetén nincs main merge vagy éles deploy.**
