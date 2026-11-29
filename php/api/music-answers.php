<?php
declare(strict_types=1);

/**
 * Carefully reviewed, intentionally small glossary for the offline teacher assistant.
 * No claims that retrieved documents or generative AI produced these answers.
 */
function musicNormalize(string $text): string {
    $text = strtolower(strtr($text, [
        'á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o',
        'ú'=>'u','ü'=>'u','ű'=>'u',
        'Á'=>'a','É'=>'e','Í'=>'i','Ó'=>'o','Ö'=>'o','Ő'=>'o',
        'Ú'=>'u','Ü'=>'u','Ű'=>'u'
    ]));
    // A-09: pasted Hungarian questions may use decomposed Unicode accents
    // (for example "o" followed by U+0308 instead of a precomposed "ö").
    // Match the source searcher's normalization without requiring intl or
    // mbstring on shared PHP hosts. Reject invalid UTF-8 rather than turning
    // it into a misleading, partially normalized reviewed answer.
    $folded = preg_replace('/\\p{Mn}+/u', '', $text);
    return is_string($folded) ? $folded : '';
}

function musicBriefRequested(string $question): bool {
    return preg_match('/\b(roviden|tomoren|lenyegretoro|par mondat|egy mondat|rovid valasz|egyszeruen)\b/u',
        musicNormalize($question)) === 1;
}

function musicKnownAnswer(string $question): ?string {
    $q = musicNormalize($question);
    $short = musicBriefRequested($question);
    // Tested real learner questions. Each explanation is checked against the
    // first-party 1.2 / 2.1 lesson. They require no external generative model
    // and must not be replaced by irrelevant second OCR snippets.
    $gClef=preg_match('/\b(?:g[\s-]*kulcs|hegedu[\s-]*kulcs|violin[\s-]*kulcs)[a-z]*\b/u',$q)===1;
    $fClef=preg_match('/\b(?:f[\s-]*kulcs|basszus[\s-]*kulcs)[a-z]*\b/u',$q)===1;
    if ($gClef && $fClef) {
        return 'A **G-kulcs (violinkulcs)** a vonalrendszer **második vonalán** jelöli '
            . 'az **egyvonalas G′** hangot. Az **F-kulcs (basszuskulcs)** a '
            . '**negyedik vonalon** jelöli a **kis f** hangot. A kulcs határozza meg, '
            . 'milyen hangmagasságokat jelentenek ugyanazok a vonalak és vonalközök. '
            . 'A G-kulcsot gyakran a magasabb, az F-kulcsot a mélyebb fekvésű '
            . 'szólamok lejegyzésére használjuk. **Példa:** az egyvonalas C′ '
            . 'a G-kulcsban az alsó első segédvonalon, az F-kulcsban a felső '
            . 'első segédvonalon található. '
            . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok, '
            . 'zenei kulcsok és kottaolvasás._';
    }
    if ($gClef || $fClef) {
        return $gClef
            ? 'A **G-kulcs (violinkulcs)** a kotta **második vonalán** jelöli az '
                . '**egyvonalas G′** hangot. Az öt vonal hangjai alulról: '
                . 'E′–G′–H′–D″–F″. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok és kottaolvasás._'
            : 'Az **F-kulcs (basszuskulcs)** a kotta **negyedik vonalán** jelöli '
                . 'a **kis f** hangot. Az öt vonal hangjai alulról: '
                . 'nagy G–nagy H–kis d–kis f–kis a. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok és kottaolvasás._';
    }
    if (preg_match('/\b(?:abszolut\s+hangnev[a-z]*|torzshangnev[a-z]*)\b/u',$q)===1) {
        return $short
            ? 'Az **abszolút hangnevek** a zenei hangokat jelölik. A magyar '
                . 'törzshangnevek: **C, D, E, F, G, A, H**. A konkrét '
                . 'hangmagasságot az oktáv megadásával különböztetjük meg. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok és kottaolvasás._'
            : 'Az **abszolút hangnevek** a zenei hangok hangmagassági '
                . 'osztályait nevezik meg. A magyar törzshangnevek: '
                . '**C, D, E, F, G, A, H**. A konkrét hangmagassághoz '
                . 'az **oktávfekvés** is hozzátartozik: például '
                . '**C′** és **C″** egy oktávra vannak egymástól. '
                . 'A relatív szolmizációban a **dó** helye változhat '
                . 'a hangnemmel, az abszolút hangnév viszont '
                . 'az adott hang neve marad. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, '
                . '2.1 Abszolút hangok, zenei kulcsok és kottaolvasás; '
                . '3.1 Relatív szolmizáció és transzponálás._';
    }
    if (preg_match('/\bszinkop[a-z]*\b/u',$q)===1 &&
        preg_match('/\b(?:labdajatek|jatek|gyakorlat|foglalkozas|tanit|nevel|mozgas)[a-z]*\b/u',$q)!==1) {
        return $short
            ? 'A **szinkópa** hangsúlyeltolódással járó ritmikai jelenség. '
                . 'Gyakori ritmusképlete: **ti–tá–ti (nyolcad–negyed–nyolcad)**. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 1.2 Ritmusképletek._'
            : 'A **szinkópa** olyan ritmikai jelenség, amelyben a hangsúly '
                . 'a szabályos metrikai súlyrendhez képest eltolódik, '
                . 'gyakran egy gyengébb helyre kerül. '
                . 'Ismert gyakorlóképlete a **ti–tá–ti**, vagyis '
                . '**nyolcad–negyed–nyolcad**. A középső, hosszabb '
                . 'érték összekapcsolja a két rövidebbet; a hatást '
                . 'a zenei környezet és a metrikai elhelyezés is meghatározza. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 1.2 Ritmusképletek._';
    }

    // A-20: answer these whole-concept comparisons with reviewed teaching facts
    // rather than letting a generic "kvint" match swallow a comparison.
    if (preg_match('/\\b(tiszta|tiszta\\s+kvint[a-z]*)\\b/u', $q)
        && preg_match('/\\bszukitett\\s+kvint[a-z]*\\b/u', $q)) {
        return 'A **tiszta kvint** öt hangnévnyi távolság és **7 félhangból** áll, például **C–G**. A **szűkített kvint** ugyancsak öt hangnévnyi távolság, de csak **6 félhangból** áll, például **C–Gesz**. A különbség tehát egy félhang: a szűkített kvint kisebb a tiszta kvintnél.';
    }
    // Hungarian tradition: melodic minor raises VI and VII ascending and
    // usually uses natural minor descending. A minor has no key signature.
    if (preg_match('/\\b(termeszetes|naturalis)[a-z]*\\b/u', $q)
        && preg_match('/\\bharmonikus[a-z]*\\b/u', $q)
        && preg_match('/\\b(dallamos|melodikus)[a-z]*\\b/u', $q)
        && preg_match('/\\b(a\\s*[- ]?moll|moll\\s+hangsor)[a-z]*\\b/u', $q)) {
        return 'Az **a-moll** három gyakori alakja: '
            . '**természetes a-moll:** A–H–C–D–E–F–G–A (nincs módosított hang); '
            . '**harmonikus a-moll:** A–H–C–D–E–F–Gisz–A (a VII. fok emelt); '
            . '**dallamos a-moll:** felszállva A–H–C–D–E–Fisz–Gisz–A '
            . '(a VI. és VII. fok emelt), hagyományosan leszállva A–G–F–E–D–C–H–A, '
            . 'vagyis a természetes moll hangjaival. A harmonikus mollban az F–Gisz '
            . 'közötti bővített szekundot a dallamos moll felszálló alakja elkerüli.';
    }
    // A-20: the owner-tested long-short vs short-long rhythm comparison
    // must not degrade into an unrelated dictionary excerpt. In 4/4 context
    // the two examples each span two quarter-note beats.
    if (preg_match('/\\bnyujtott[a-z]*\\b/u', $q)
        && preg_match('/\\beles[a-z]*\\b/u', $q)
        && preg_match('/\\britmus[a-z]*\\b/u', $q)) {
        return 'A **nyújtott ritmus** hosszú–rövid sorrendű: például '
            . '**pontozott negyed + nyolcad** (1½ + ½ negyedérték). '
            . 'Az **éles ritmus** ennek fordítottja, rövid–hosszú: '
            . '**nyolcad + pontozott negyed** (½ + 1½ negyedérték). '
            . 'Mindkettő összesen két negyedértéknyi időt tölt ki; '
            . '60 BPM mellett a hosszú érték 1,5 másodperc, '
            . 'a rövid 0,5 másodperc. A különbség a hangértékek sorrendje.';
    }
    // A teaching comparison is not a single dictionary term: answer it directly
    // from reviewed meter definitions before scanning the full source index.
    if (preg_match('/\\b3\\s*\\/\\s*4\\b/', $q) && preg_match('/\\b6\\s*\\/\\s*8\\b/', $q)) {
        return 'A **3/4-es ütem** három negyedből áll, rendszerint **súlyos–súlytalan–súlytalan** lüktetéssel. A **6/8-os ütem** hat nyolcadnyi értékből áll, általában **3+3 nyolcadra**, vagyis **két pontozott negyednyi lüktetési egységre** tagolódik. Az első és negyedik nyolcad csoportkezdő, az első a főhangsúlyos. A 6/8 tehát nem egyszerűen gyorsabb 3/4: a hangsúlyrendjük és a lüktetési egységeik eltérnek.';
    }
    // A named-key question needs its actual signature, not a generic
    // dictionary definition of "előjegyzés".
    if (preg_match('/\\bg\\s*[- ]?\\s*dur(?:ban|ben|nak|hoz|rol|t)?\\b/u', $q)
        && preg_match('/\\b(elojegyz[a-z]*|kereszt[a-z]*|modositojel[a-z]*|hany\\s+kereszt[a-z]*)\\b/u', $q)) {
        return 'A **G-dúr előjegyzése egy kereszt (♯): a fisz, vagyis az F♯**. A G-dúr hangsor hangjai: G–A–H–C–D–E–Fisz–G. A kereszt a kotta elején az F hangot módosítja, amíg más előjegyzés vagy helyi módosítójel nem változtatja meg.';
    }
    $answers = [
        '/\\b(hexachord|hexakord|hexachordum)[a-z]*\\b/' => [
            'A **hexachord (hexakord)** hat hangból álló hangsorszakasz. A középkori Guido-féle szolmizációban az ut–re–mi–fa–sol–la hangsort jelenti (egész–egész–fél–egész–egész lépésrend). _Magyar forrás: Kelemen Judit, Zempléni Múzsa: https://zemplenimuzsa.hu/latoter/kelemen-judit-matyas-korabeli-zenei-neveles-sarospatakon-a-szalkai-kodex-tukreben/_',
            'A **hexachord (hexakord)** hat hangból álló diatonikus hangsorszakasz. A középkori Guido-féle szolmizációban az **ut–re–mi–fa–sol–la** hangsor, lépésrendje egész–egész–fél–egész–egész. Három típusa: **természetes** C–D–E–F–G–A, **kemény** G–A–H–C–D–E, **lágy** F–G–A–B–C–D (a magyar B a H leszállított alakja). A mai gyermekdal-elemzésben a hexachord egyszerűen hat egymás melletti hangot is jelenthet. _Magyar forrás: Kelemen Judit, Zempléni Múzsa: https://zemplenimuzsa.hu/latoter/kelemen-judit-matyas-korabeli-zenei-neveles-sarospatakon-a-szalkai-kodex-tukreben/_'
        ],
        '/\bkvintkor[a-z]*\b/' => [
            'A **kvintkör** a hangnemeket kvinttávolság szerint rendezi körbe. Az óramutató járásával megegyező irányban haladva mindig eggyel több kereszt, az ellenkező irányban eggyel több bé kerül az előjegyzésbe. Segít eligazodni a hangnemek és rokonságuk között.',
            'A **kvintkör** a hangnemeket kvintlépések szerint rendezi el. C-dúrból az egyik irányban G-, D-, A-, E-, H-dúr következik (egyre több kereszttel), a másikban F-, B-, Esz-, Asz-dúr (egyre több bével). Az egymás melletti hangnemek közeli rokonok; a párhuzamos moll hangnemek is megjeleníthetők a körön.'
        ],
        '/\bel[o]?jegyz[eé]s[a-z]*\b/' => [
            'Az **előjegyzés** a kotta elején, a kulcs után álló keresztek vagy bék összessége. Megmutatja, mely hangokat kell alapértelmezés szerint módosítani, és általában a hangnemre is utal.',
            'Az **előjegyzés** a kulcs után, az ütemmutató előtt elhelyezett módosítójelek együttese. Az adott hangokat az egész darabban vagy egy új előjegyzésig érinti, hacsak helyi módosítójel másként nem rendelkezik.'
        ],
        '/\btiszta\s+kvint\b|\bkvint[a-z]*\b/' => [
            'A **kvint** öt diatonikus hangfok távolsága. A tiszta kvint hét félhangból áll; például C–G.',
            'A **kvint** öt egymást követő hangnév távolságát fogja át. A tiszta kvint hét félhang, például C–G; létezik szűkített és bővített kvint is.'
        ],
        '/\bkvart[a-z]*\b/' => [
            'A **kvart** négy diatonikus hangfok távolsága. A tiszta kvart öt félhang; például C–F.',
            'A **kvart** négy hangnév távolságát fogja át. A tiszta kvart öt félhangból áll, például C–F.'
        ],
        '/\bhangkoz[a-z]*\b/' => [
            'A **hangköz** két hang magasságának távolsága. Neve a hangfokok számát, minősége pedig a félhangok szerinti nagyságát is kifejezi.',
            'A **hangköz** két hang közötti hangmagasság-különbség. Megnevezése például szekund, terc, kvart vagy kvint; a minősége lehet többek között tiszta, nagy, kis, bővített vagy szűkített.'
        ],
        '/\bszolmiz[a-z]*\b/' => [
            'A **szolmizáció** a hangok éneklését és felismerését segítő szótagrendszer: dó–ré–mi–fá–szó–lá–ti.',
            'A **szolmizáció** a zenei hangviszonyok hallás utáni megértését segíti. A relatív szolmizációban a dó helye a hangnemhez igazodik, így azonos dallamviszonyok más hangmagasságról is énekelhetők.'
        ],
        '/\bharmashangzat[a-z]*\b/' => [
            'A **hármashangzat** három különböző hangból, egymásra épített tercekből álló akkord. Például C–E–G: C-dúr hármashangzat.',
            'A **hármashangzat** két egymásra épített tercből áll. Lehet dúr, moll, szűkített vagy bővített; például C–E–G egy dúr hármashangzat.'
        ],
        '/\bakkord[a-z]*\b/' => [
            'Az **akkord** egyszerre megszólaló vagy összetartozó, több különböző hangból álló hangzat. Gyakori típusa a hármashangzat.',
            'Az **akkord** több különböző hang harmonikus egysége. Az alaphelyzetű dúr hármashangzat például egy nagy és fölötte egy kis tercből épül fel.'
        ],
        '/\butemmutato[a-z]*\b/' => [
            'Az **ütemmutató** megadja az ütem ritmikai beosztását. Például a 3/4-es ütemben három negyedértéknyi idő fér el.',
            'Az **ütemmutató** a kotta elején jelzi az ütem hosszát és alapvető beosztását. A 3/4 három negyedértéket, a 6/8 hat nyolcadértéket jelöl egy ütemben.'
        ],
    ];
    foreach ($answers as $pattern => $forms) {
        if (preg_match($pattern, $q)) return $forms[$short ? 0 : 1];
    }
    return null;
}


/**
 * F: curated, learner-level wording, never a new evidence source.
 *
 * 'secondary' is exactly the existing reviewed answer; other levels only
 * change wording for explicitly proofread topics. Unknown or unsupported
 * topics keep the old sourced retrieval path, without fabricated details.
 */
function musicLevelAnswer(string $question, string $level='secondary'): ?string {
    $reviewed=musicKnownAnswer($question);
    if ($reviewed===null || !in_array($level,['basic','secondary','university'],true) ||
        $level==='secondary' || musicBriefRequested($question)) return $reviewed;

    $q=musicNormalize($question);
    $gClef=preg_match('/\b(?:g[\s-]*kulcs|hegedu[\s-]*kulcs|violin[\s-]*kulcs)[a-z]*\b/u',$q)===1;
    $fClef=preg_match('/\b(?:f[\s-]*kulcs|basszus[\s-]*kulcs)[a-z]*\b/u',$q)===1;
    if ($gClef && $fClef) {
        return $level==='basic'
            ? 'A **G-kulcs** a második vonalon mutatja a **G′** hang helyét. '
                . 'Az **F-kulcs** a negyedik vonalon mutatja a **kis f** helyét. '
                . 'Azért kell a kulcsot elolvasni, mert ugyanazon a vonalon '
                . 'a két kulcsban más hang állhat. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok és kottaolvasás._'
            : 'A **G-kulcs** a 2. vonalhoz rendeli az **egyvonalas G′** hangot; '
                . 'a **basszuskulcs** a 4. vonalhoz a **kis f** hangot. '
                . 'A vonalrendszer hangjainak abszolút magasságát ezért '
                . 'a kulcs és a hangjegy helye együtt határozza meg. '
                . '**Példa:** a **C′** a G-kulcsban az alsó első segédvonalon, '
                . 'az F-kulcsban a felső első segédvonalon szerepel. '
                . 'A G-kulcs vonalai alulról **E′–G′–H′–D″–F″**, '
                . 'az F-kulcs vonalai **nagy G–nagy H–kis d–kis f–kis a**. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok, '
                . 'zenei kulcsok és kottaolvasás._';
    }
    if (preg_match('/\b(?:abszolut\s+hangnev[a-z]*|torzshangnev[a-z]*)\b/u',$q)===1) {
        return $level==='basic'
            ? 'A hangok magyar nevei: **C, D, E, F, G, A, H**. '
                . 'Ezek az **abszolút hangnevek**. Ugyanaz a hangnév '
                . 'mélyebben és magasabban is előfordulhat, ezért az '
                . 'oktávot is jelöljük. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok és kottaolvasás._'
            : 'Az abszolút hangnevek **hangmagassági osztályokat** jelölnek: '
                . 'a magyar hét törzshangnév **C, D, E, F, G, A, H**. '
                . 'Az adott hang konkrét fekvéséhez oktávjelölés is szükséges, '
                . 'például **C′** és **C″** egy oktávra vannak egymástól. '
                . 'A **relatív szolmizáció** a hangok egymáshoz és '
                . 'a tonális központhoz való viszonyát segít kifejezni; '
                . 'a dó áthelyezhető, az abszolút hangnév nem. '
                . 'A **kereszt (♯)** és a **bé (♭)** módosítja az '
                . 'adott törzshang magasságát. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 2.1 Abszolút hangok; '
                . '2.2 Módosító jelek; 3.1 Relatív szolmizáció._';
    }
    if (preg_match('/\bszinkop[a-z]*\b/u',$q)===1 &&
        preg_match('/\b(?:labdajatek|jatek|gyakorlat|foglalkozas|tanit|nevel|mozgas)[a-z]*\b/u',$q)!==1) {
        return $level==='basic'
            ? 'A **szinkópa** a ritmus hangsúlyainak eltolódása. '
                . 'Jellegzetes gyakorlóritmusa a **ti–tá–ti**: '
                . '**nyolcad–negyed–nyolcad**. '
                . 'Mondd ki és tapsold el egyenletes lüktetés mellett! '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 1.2 Ritmusképletek._'
            : 'A **szinkópa** a szabályos metrikai súlyrenddel szemben '
                . 'létrejövő **hangsúlyeltolódás**. Gyakori mintája a '
                . '**nyolcad–negyed–nyolcad (ti–tá–ti)**, összesen négy '
                . 'nyolcadnyi időtartammal. A középső negyed átnyúlik '
                . 'a lüktetési hangsúly határán, ezért az észlelt '
                . 'hangsúly eltérhet a szabályos súlyrendtől. '
                . 'Fontos: önmagában egy hangértéksor nem minden '
                . 'metrikai elhelyezésben kelt azonos szinkópahatást. '
                . '_Forrás: Zeneelméleti Műhely – Tananyag, 1.2 Ritmusképletek; '
                . '1.3 Tempó, metrum és hangsúly._';
    }
    // Other reviewed facts are displayed unchanged, instead of generating
    // unverified extra detail for every glossary entry.
    return $reviewed;
}
