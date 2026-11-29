<?php
declare(strict_types=1);
require __DIR__ . '/../php/api/tutor-search.php';
require __DIR__ . '/../php/api/music-answers.php';
function ensureTutorSearch(bool $yes,string $label): void {
 if (!$yes) {fwrite(STDERR,"FAIL: $label\n");exit(1);}
}
// A-07: named meter is a musical concept, not disposable punctuation.
// In 6/8 the denominator is essential; treating both digits as stopwords
// made "Mi a 6/8?" return zero indexed terms before this regression.
foreach ([
    '2/4' => 'utemmutato24',
    '3/4' => 'utemmutato34',
    '4/4' => 'utemmutato44',
    '6/8' => 'utemmutato68',
    '6 / 8' => 'utemmutato68',
    '6/8-os' => 'utemmutato68',
] as $input => $concept) {
    ensureTutorSearch(searchTerms('Mi a '.$input.'?') === [$concept],
        'Keep exact musical meter in retrieval: '.$input);
}
$meters = [
 ['source'=>'Ritmus', 'label'=>'2/4-es ütem',
  'text'=>'Két negyednyi ütem, egy súlyos és egy súlytalan negyed.'],
 ['source'=>'Ritmus', 'label'=>'3/4-es ütem',
  'text'=>'Három negyednyi ütem, egy súlyos és két súlytalan negyed.'],
 ['source'=>'Ritmus', 'label'=>'4/4-es ütem',
  'text'=>'Négy negyednyi ütem, az első a fősúlyos.'],
 ['source'=>'Ritmus', 'label'=>'6/8-os ütem',
  'text'=>'Hat nyolcad, két háromnyolcados csoport.']
];
foreach (['2/4','3/4','4/4','6/8'] as $meter) {
    $ranked = rankLessons($meter, $meters, 4);
    ensureTutorSearch(count($ranked) === 1 &&
        str_contains($ranked[0]['label'], $meter),
        'Distinct time-signature lookup must not retrieve another meter: '.$meter);
}
ensureTutorSearch(searchTerms('Mi a 5/7?') === [],
    'Unsupported signature is not silently treated as a supported musical meter');
$terms=searchTerms('Mit jelent az, hogy hexachord?');
ensureTutorSearch($terms===['hexachord'],'ignore Hungarian filler words');
ensureTutorSearch(searchTerms('Mi az a hexakord?')===['hexachord'],'Hungarian spelling');
ensureTutorSearch(searchTerms('Hexachordum és hexachord')===['hexachord'],'Latin form');
// A grade-6 book says "abszolút hangnevekkel", while the learner asks
// "mondj valamit az abszolút hangnevekről". Both must match the SAME page.
ensureTutorSearch(searchTerms('mondj valamit az abszolút hangnevekről')===
    ['abszolut','hangnev'], 'inflected Hungarian absolute pitch-name query');
$bookSearch=[
 ['source'=>'Énekeskönyv 6.', 'label'=>'11. PDF-oldal – Zenei ábécé',
  'text'=>'A zenei hangokat relatív szolmizációval és abszolút hangnevekkel azonosítjuk.'],
 ['source'=>'Általános tananyag', 'label'=>'Nem kapcsolódó fejezet',
  'text'=>'Énekeljünk együtt vidám dalokat.']
];
ensureTutorSearch(count(rankLessons('mondj valamit az abszolút hangnevekről',$bookSearch))===1 &&
    str_contains(rankLessons('mondj valamit az abszolút hangnevekről',$bookSearch)[0]['label'],'11. PDF-oldal'),
    'find exact original textbook page for inflected Hungarian prompt');
// C: curated concept aliases must retrieve the SAME musical fact without
// conflating notation, interval, collection-size or chord terminology.
ensureTutorSearch(searchTerms('Mi a G-kulcs?')===searchTerms('Mi a hegedűkulcs?')
  && searchTerms('Mi a violinkulcs?')===searchTerms('Mi a G-kulcs?'),
  'hegedűkulcs / violin kulcs / G-kulcs are equivalent');
ensureTutorSearch(searchTerms('Mi az F-kulcs?')===searchTerms('Mi a basszuskulcs?'),
  'basszuskulcs and F-kulcs are equivalent');
ensureTutorSearch(searchTerms('Mi a triád?')===searchTerms('Mi a hármashangzat?'),
  'triád and hármashangzat are equivalent');
ensureTutorSearch(searchTerms('harmonikus moll')===searchTerms('összhangzatos moll')
  && searchTerms('melodikus moll')===searchTerms('dallamos moll'),
  'exact minor-scale variant aliases resolve consistently');
ensureTutorSearch(searchTerms('Mi a G-kulcs?')!==searchTerms('Mi az F-kulcs?') &&
  searchTerms('pentaton')!==searchTerms('pentachord') &&
  searchTerms('triton')!==searchTerms('trichord') &&
  searchTerms('harmonikus moll')!==searchTerms('dallamos moll'),
  'unrelated but superficially similar theory concepts stay distinct');
$clefEntries=[
 ['source'=>'Hangkészlet','label'=>'G-kulcs – violinkulcs',
  'text'=>'A violinkulcs a második vonalon az egyvonalas G hang helyét jelöli.'],
 ['source'=>'Hangkészlet','label'=>'F-kulcs – basszuskulcs',
  'text'=>'A basszuskulcs a negyedik vonalon a kis f hang helyét jelöli.'],
 ['source'=>'Egyéb','label'=>'Általános kulcsok',
  'text'=>'Egy kulcs segítségével több hangot lehet elnevezni.']
];
foreach (['G-kulcs','hegedűkulcs','violin kulcs'] as $term) {
 $hits=rankLessons('Mi a '.$term.'?', $clefEntries);
 ensureTutorSearch(count($hits)>0 &&
    str_contains((string)$hits[0]['label'],'G-kulcs'),
    'G clef concept is unambiguously ranked: '.$term);
 ensureTutorSearch(rankLessons($term,[$clefEntries[1]])===[],
    'G clef does not misidentify the F clef: '.$term);
}
foreach (['F-kulcs','basszuskulcs'] as $term) {
 $hits=rankLessons('Mi a '.$term.'?', $clefEntries);
 ensureTutorSearch(count($hits)>0 &&
    str_contains((string)$hits[0]['label'],'F-kulcs'),
    'F clef concept is unambiguously ranked: '.$term);
 ensureTutorSearch(rankLessons($term,[$clefEntries[0]])===[],
    'F clef does not misidentify the G clef: '.$term);
}
// Broad parent chapter label must not outrank a specific definition.
$chapterEntries=[
 ['source'=>'Zeneelméleti Műhely – Tananyag',
  'label'=>'Dúr és moll hangsorok, hármashangzatok / 5.1 Dúr hangsorok',
  'text'=>'A dúr hangsor hét hangja és előjegyzései.'],
 ['source'=>'Zeneelméleti Műhely – Tananyag',
  'label'=>'Dúr és moll hangsorok, hármashangzatok / 5.3 Hármashangzatok',
  'text'=>'A hármashangzat két egymásra épített tercből áll.']
];
ensureTutorSearch(str_contains(rankLessons('Mit jelent a hármashangzat?',$chapterEntries,1)[0]['label'],'5.3'),
  'specific 5.3 theory definition outranks broad parent chapter title');
$relevance=[
 ['source'=>'Jegyzet','label'=>'41. oldal',
  'text'=>'A hangsorokat gyakoroljuk abszolút hangnevekkel.'],
 ['source'=>'Énekeskönyv','label'=>'11. PDF-oldal',
  'text'=>'A zenei hangokat relatív szolmizációval és abszolút hangnevekkel azonosítjuk.']
];
ensureTutorSearch(str_contains(rankLessons('Abszolút hangnevek',$relevance,1)[0]['label'],'11. PDF-oldal'),
  'explanatory source outranks incidental keyword appearance');
$chunks=[
 ['source'=>'Tananyag','label'=>'Ritmus / Szinkópa',
  'text'=>'A szinkópa hangsúlyeltolódást eredményez.'],
 ['source'=>'Tananyag','label'=>'Ritmus / Szinkópa / 2. részlet',
  'text'=>'Szinkópa: az ütem gyenge részére kerül a hangsúly.'],
 ['source'=>'Szókártyák','label'=>'Szinkópa',
  'text'=>'A szinkópa hangsúlyeltolódás.']
];
$diverse=rankLessons('Szinkópa',$chunks,2);
ensureTutorSearch(count($diverse)===2 &&
  $diverse[0]['source']!==$diverse[1]['source'],
  'multiple chunks of same lesson do not crowd out a second cited source');
// A/B: source audit must describe the LIVE PHP index, not only the build inventory.
// Private teacher uploads must never impersonate a built-in textbook.
$sourceCoverage=tutorTextbookCoverage([
 ['source'=>'nat2020-enekzene-1.txt','label'=>'1. oldal','text'=>'Címoldal'],
 ['source'=>'nat2020-enekzene-4.txt','label'=>'1. oldal','text'=>"\n"],
 ['source'=>'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)',
  'label'=>'11. PDF-oldal / 2. rész','text'=>'Zenei ábécé'],
 ['source'=>'nat2020-enekzene-1.txt','sourceId'=>'private-spoof',
  'label'=>'2. oldal','text'=>'Illetéktelen indexmásolat']
]);
ensureTutorSearch($sourceCoverage['expectedPages']===496,'all six books have expected page counts');
ensureTutorSearch($sourceCoverage['readablePages']===2,'only genuinely readable built-in source pages count');
ensureTutorSearch($sourceCoverage['books'][0]['indexedPages']===1 &&
    in_array(2,$sourceCoverage['books'][0]['missingPages'],true),
    'private upload cannot inflate public textbook page counts');
ensureTutorSearch($sourceCoverage['books'][3]['emptyTextPages']===[1],
    'empty printed page does not masquerade as readable OCR');
ensureTutorSearch($sourceCoverage['books'][4]['installed']===false,
    'missing grade 5 server-side knowledge index is visible');
ensureTutorSearch($sourceCoverage['books'][5]['installed']===true,
    'separate grade 6 source index is recognized');
$ocrPage="ZENEI ÁBÉCÉ\nA hangokat relatív szol-\n  mizációval és abszolút hangnevekkel azonosítjuk.\n".
    "&    œ  œ  ˙  œ   œ   œ  Œ\n".
    "A G-kulcs mutatja a g' & œ hang helyét.\n";
$readable=tutorTextbookReadableText($ocrPage);
ensureTutorSearch(str_contains($readable,'szolmizációval') &&
    !str_contains($readable,'szol-') && !str_contains($readable,'œ') &&
    str_contains($readable,"A G-kulcs mutatja"),
    'OCR cleanup joins wrapped words, hides stave glyphs and retains factual prose');
$contentsPage="TARTALOM\nZENEI ÁBÉCÉ  ".str_repeat('�',100)."  11\nHANGKÖZÖK  ".str_repeat('�',120)."  27\n";
$contentsClean=tutorTextbookReadableText($contentsPage);
ensureTutorSearch(str_contains($contentsClean,'ZENEI ÁBÉCÉ') &&
    str_contains($contentsClean,'HANGKÖZÖK') &&
    !str_contains($contentsClean,'��'),
    'Corrupt grade-6 table of contents dot leaders do not overwhelm search excerpts');
$privateUseLine="Dallampélda: G–A–H\n".str_repeat("\u{E050}",4)."\nÉnekelj tisztán!";
ensureTutorSearch(!str_contains(tutorTextbookReadableText($privateUseLine),"\u{E050}") &&
    str_contains(tutorTextbookReadableText($privateUseLine),'Énekelj tisztán!'),
    'Private-use music-font glyphs stay out of prose answer excerpts');
ensureTutorSearch(tutorTextbookReadableText('szolmizáció (dó–ré–mi)')==='szolmizáció (dó–ré–mi)',
    'OCR cleanup does not erase ordinary musical terminology');
$ocrFixture=[['source'=>'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)',
   'label'=>'11. PDF-oldal','text'=>$ocrPage]];
$ocrHits=rankLessons('abszolút hangnevek',$ocrFixture);
ensureTutorSearch(count($ocrHits)===1,'cleaned grade 6 prose can be searched without deleting raw source');
$ocrAnswer=lessonReply($ocrHits,'abszolút hangnevek',true);
ensureTutorSearch(str_contains($ocrAnswer,'abszolút hangnevekkel') &&
    !str_contains($ocrAnswer,'œ') &&
    str_contains($ocrAnswer,'11. PDF-oldal'),
    'readable answer retains original page citation without OCR note glyphs');

// Regression: PHP casts numeric-string associative keys to int.
// Numeric years and catalogue numbers must never trigger TypeError in tutorTermMatch().
ensureTutorSearch(searchTerms('2026-os zenetörténet') === ['2026','zenetortenet'],
    'numeric tokens stay strings and preserve order');
$yearEntries=[
 ['source'=>'Zenetörténet','label'=>'2026-os tanév',
  'text'=>'A 2026-os tanévben hallgatható zenei példák.']
];
ensureTutorSearch(count(rankLessons('2026', $yearEntries))===1,
    'numeric tokens do not crash ranked lookup');
$entries=[
 ['source'=>'Magyar kézikönyv','label'=>'Hexachord – középkori szolmizáció',
  'text'=>'A hexachord a középkori szolmizáció hat hangú egysége: ut, re, mi, fa, sol, la.'],
 ['source'=>'Zenetörténeti adat','label'=>'Középkori hangszerek',
  'text'=>'A középkori hangszeres gyakorlat több évszázados és igen sokféle volt.'],
 ['source'=>'Hangszertan','label'=>'A furulya története','text'=>str_repeat('Furulyajáték, ábrák, történet. ',150)]
];
$hits=rankLessons('mit jelent az hogy hexachord?', $entries,2);
ensureTutorSearch(count($hits)>=1,'hexachord has search hit');
ensureTutorSearch(str_contains($hits[0]['label'],'Hexachord'),'specific glossary first');
$reply=lessonReply($hits,'mit jelent az hogy hexachord?',true);
ensureTutorSearch(str_contains($reply,'hat hangú'),'concrete definition survives fallback reply');
ensureTutorSearch(str_contains($reply,'Forrás'),'source attribution present');
// A-20: a badly transcribed, unreviewed dictionary line must not be
// presented as a clipped explanation when it contains merged headwords.
$glossaryStitch='dallamos moll – melodikus moll '.str_repeat('a VI. fok alakulása ',20).
    ' dallam – hangok sora dallamvezetés – a dallam folyamata';
$unsafeReply=lessonReply([[
    'source'=>'Zenei kifejezések – mellékelt, nem minden címszóban lektorált teljes szótár',
    'label'=>'09. Zenei kifejezések / dallamos moll',
    'text'=>$glossaryStitch
]], 'Mi a dallamos moll?', false);
ensureTutorSearch(!str_contains($unsafeReply,'dallamvezetés') &&
    str_contains($unsafeReply,'Nem találtam eléggé releváns'),
    'Merged unreviewed glossary text is not accepted as a complete answer');
$pairedReply=lessonReply([
    [
        'source'=>'Zenei kifejezések – mellékelt, nem minden címszóban lektorált teljes szótár',
        'label'=>'09. Zenei kifejezések / dallamos moll',
        'text'=>$glossaryStitch
    ],
    [
        'source'=>'Zeneelméleti Műhely – Tananyag',
        'label'=>'Moll hangnemek',
        'text'=>'A dallamos moll felszálló alakjában a VI. és VII. fok emelt.'
    ]
], 'Mi a dallamos moll?', false);
ensureTutorSearch(str_contains($pairedReply,'VI. és VII. fok emelt') &&
    !str_contains($pairedReply,'dallamvezetés'),
    'A coherent curriculum excerpt is preferred over stitched glossary text');

// D: demonstrably source-grounded, understandable responses without
// generative paraphrases or uploading textbook content to Gemini.
$pedagogicalHits=[
 ['source'=>'Bartáné Góhér Edit – egyetemi jegyzet','label'=>'41. oldal',
  'text'=>'Előtte azonban sokat kell énekelgetni a hangsorokat szolmizálva és abszolút hangnévvel.'],
 ['source'=>'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)',
  'label'=>'11. PDF-oldal – Zenei ábécé',
  'text'=>'ZENEI ÁBÉCÉ. A Magyarországon használatos jelölés szerint a zenei hangokat relatív szolmizációval és abszolút hangnevekkel azonosítjuk.'],
 ['source'=>'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)',
  'label'=>'20. PDF-oldal / 2. rész',
  'text'=>'Két nyitrai lány 44 œ œ ˙ Œ ™. Az abszolút hangnevekkel kapcsolatos példákat figyeljük meg.']
];
$pedagogical=lessonReply($pedagogicalHits,'Mondj valamit az abszolút hangnevekről!',false);
ensureTutorSearch(str_starts_with($pedagogical,'**Magyarázat a forrás alapján:**'),
    'D: the assistant leads with a clear evidence-based answer rather than a copied search list');
ensureTutorSearch(str_contains($pedagogical,'11. PDF-oldal') &&
    (strpos($pedagogical,'41. oldal')===false ||
      strpos($pedagogical,'11. PDF-oldal')<strpos($pedagogical,'41. oldal')),
    'D: the direct textbook explanation outranks any incidental university note');
ensureTutorSearch(str_contains($pedagogical,'azonosítjuk.') &&
    !str_contains($pedagogical,'œ') &&
    !str_contains($pedagogical,'C–D–E'),
    'D: response is a complete supported explanation, no OCR glyphs or invented examples');
ensureTutorSearch(substr_count($pedagogical,'Forrás:')<=2,
    'D: a short teaching answer cites at most two distinct sources');
ensureTutorSearch(!str_contains($pedagogical,'Két nyitrai lány'),
    'D: OCR noise never becomes a pedagogical explanation');
$single=lessonReply([$pedagogicalHits[1]],'abszolút hangnevek',true);
ensureTutorSearch(str_contains($single,'**Magyarázat a forrás alapján:**') &&
    str_contains($single,'11. PDF-oldal') &&
    !str_contains($single,'Kapcsolódó tudnivaló'),
    'D: brief answers use exactly one clear source and retain its exact PDF page');
$noisy=lessonReply([[
 'source'=>'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)',
 'label'=>'20. PDF-oldal','text'=>'œ Œ ˙ '.str_repeat('kottarészlet ',90).' abszolút hangnevek'
]],'abszolút hangnevek',false);
ensureTutorSearch(str_contains($noisy,'Nem találtam eléggé releváns') &&
    !str_contains($noisy,'Forrás:'),
    'D: do not present a corrupt, overlong notation scrape as a music explanation');
$duplicateAnswer=lessonReply([
 ['source'=>'Tananyag','label'=>'Szinkópa / 1. részlet',
  'text'=>'A szinkópa hangsúlyeltolódást eredményez.'],
 ['source'=>'Tananyag','label'=>'Szinkópa / 2. részlet',
  'text'=>'A szinkópa hangsúlyeltolódást eredményez.'],
 ['source'=>'Második tankönyv','label'=>'32. PDF-oldal',
  'text'=>'A szinkópa az ütem gyenge részére helyez hangsúlyt.']
],'Mi a szinkópa?',false);
ensureTutorSearch(substr_count($duplicateAnswer,'Forrás:')===2 &&
    str_contains($duplicateAnswer,'Második tankönyv'),
    'D: near-identical source fragments are not repeated; complementary explanation retained');

// D+ live regression: a low-relevance second quote must NOT be added just
// to reach an arbitrary two-source quota.
$secondaryIrrelevance=lessonReply([
 ['source'=>'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)',
  'label'=>'11. PDF-oldal',
  'text'=>'A Magyarországon használatos jelölés szerint a zenei hangokat relatív szolmizációval és abszolút hangnevekkel azonosítjuk.'],
 ['source'=>'Bartáné Góhér Edit – egyetemi jegyzet',
  'label'=>'41. oldal',
  'text'=>'Előtte azonban sokat kell énekelgetni a hangsorokat szolmizálva és abszolút hangnévvel.']
],'Mondj valamit az abszolút hangnevekről!',false);
ensureTutorSearch(str_contains($secondaryIrrelevance,'11. PDF-oldal') &&
    !str_contains($secondaryIrrelevance,'41. oldal'),
    'Incidental chanting instruction cannot be added as a second explanation');
$syncopaDefinition=lessonReply([
 ['source'=>'Zeneelméleti Műhely – Szókártyák','label'=>'Ritmus / Szinkópa',
  'text'=>'Szinkópa – Ritmusképlet [TI-TÁ-TI], amely két nyolcad értékből s középen negyed értékből áll.'],
 ['source'=>'Zeneelméleti Műhely – Szókártyák','label'=>'Kreatív zenei nevelés / Labdajáték szinkópára',
  'text'=>'Labdajáték szinkópára – A labdát csak a szinkópás ritmusképletnél adhatjuk tovább.']
],'Mi a szinkópa?',false);
ensureTutorSearch(str_contains($syncopaDefinition,'Ritmus / Szinkópa') &&
    !str_contains($syncopaDefinition,'Labdajáték'),
    'A creative game card must not masquerade as theoretical explanation');
// D refinement: the indexed lesson uses "törzshangnevei", a noun phrase
// related to the user's "abszolút hangnevekről" question.
ensureTutorSearch(in_array('hangnev',searchTerms('Az abszolút hangok magyar törzshangnevei'),true),
 'D: Hungarian textbook noun compounds and possessive pitch names normalize to hangnev');
$complementary=lessonReply([
 ['source'=>'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)',
  'label'=>'11. PDF-oldal',
  'text'=>'ZENEI ÁBÉCÉ A Magyarországon használatos jelölés szerint a zenei hangokat relatív szolmizációval és abszolút hangnevekkel azonosítjuk.'],
 ['source'=>'Zeneelméleti Műhely – Tananyag',
  'label'=>'2.1 Abszolút hangok',
  'text'=>'Az abszolút hangok magyar törzshangnevei: C, D, E, F, G, A, H.']
],'Mondj valamit az abszolút hangnevekről!',false);
ensureTutorSearch(str_contains($complementary,'C, D, E, F, G, A, H') &&
  str_contains($complementary,'11. PDF-oldal') &&
  !str_contains($complementary,'ZENEI ÁBÉCÉ A Magyarországon'),
  'D: combine complementary source facts, strip uppercase OCR headings, keep citations');
// A teacher upload can have the same title as a built-in bank. The student
// must still see that it is an uploaded, not an official curriculum source.
$teacherReply=lessonReply([[
    'source'=>'Zeneelméleti Műhely – Szókártyák',
    'sourceId'=>str_repeat('a',32),
    'label'=>'1. szövegrész',
    'text'=>'A kvintkör az előjegyzések kapcsolatát szemlélteti.'
]],'Mi a kvintkör?',true);
ensureTutorSearch(str_contains($teacherReply,'Tanár által feltöltött forrás: Zeneelméleti Műhely – Szókártyák'),
    'Uploaded source is clearly labeled even when its title copies an official bank');
ensureTutorSearch(!str_contains($reply,'Tanár által feltöltött forrás:'),
    'Built-in reference retains ordinary source attribution');
ensureTutorSearch(rankLessons('Hogyan készül a tritónusz?', $entries)===[],'no unrelated fake answer');
// Natural inflected Hungarian queries must find the same teaching facts as
// dictionary forms without introducing broad unrelated substring matches.
$inflectedEntries=[
 ['source'=>'Tananyag','label'=>'Kvintkör', 'text'=>'A kvintkör a hangnemek előjegyzéseit és rokonságát szemlélteti.'],
 ['source'=>'Tananyag','label'=>'Szinkópa', 'text'=>'A szinkópa hangsúlyeltolódást eredményez.'],
 ['source'=>'Történeti szótár','label'=>'Hexachord', 'text'=>'A hexachord hat diatonikus hangból áll.'],
 ['source'=>'Egyéb','label'=>'Más jelenség', 'text'=>'Az orgona egy billentyűs hangszer.']
];
foreach ([
 'Mi a kvintkör?' => 'Kvintkör',
 'Mesélj a kvintkörről!' => 'Kvintkör',
 'Mit tanulunk a szinkópáról?' => 'Szinkópa',
 'Mesélj a hexachordokról!' => 'Hexachord',
 'Mesélj a hexakordokról!' => 'Hexachord'
] as $question=>$expected) {
 $found=rankLessons($question,$inflectedEntries,2);
 ensureTutorSearch(count($found)>0 && $found[0]['label']===$expected,
   'Hungarian concept inflection: '.$question);
 $answer=lessonReply($found,$question,true);
 ensureTutorSearch(str_contains($answer,'_Forrás:'),'Inflected reply includes attribution: '.$question);
}
// A-09: browsers and text editors can submit decomposed Unicode letters
// ("o" + combining diaeresis) even when the source uses precomposed "ö".
foreach ([
    "Mi a kvintko\u{0308}r?" => 'Kvintkör',
    "Mesélj a kvintko\u{0308}rről!" => 'Kvintkör',
    "Mit tanulunk a szinko\u{0301}pa\u{0301}ról?" => 'Szinkópa',
    "Mesélj a he\u{0301}xachordokról!" => 'Hexachord'
] as $question=>$expected) {
    $found=rankLessons($question,$inflectedEntries,2);
    ensureTutorSearch(count($found)>0 && $found[0]['label']===$expected,
        'Decomposed Hungarian accents preserve retrieval: '.$question);
}
ensureTutorSearch(searchTerms("ko\u{0308}r")===searchTerms('kör'),
    'Precomposed and decomposed search terms normalize identically');

ensureTutorSearch(!tutorTermMatch('kvintkorhajo','kvintkor'),
 'Reject an unrelated longer word with the same prefix');
ensureTutorSearch(rankLessons('Mi a kvintkorhajo?', $inflectedEntries)===[],
 'Unrelated compound is not treated as a kvintkör search hit');
// Shared-hosting PHP may omit mbstring: never truncate Hungarian answers
// in the middle of an accented UTF-8 code point or count bytes as letters.
ensureTutorSearch(mbSafeLength('Őő')===2,'UTF-8 character count, not bytes');
ensureTutorSearch(mbSafeCut('Őszinte',2)==='Ős','UTF-8 character-safe truncation');
ensureTutorSearch(mbSafeLength("e\u{0301}👩‍🎼𝄞")===3,
 'Count complete grapheme clusters, including Hungarian accents and music emoji');
ensureTutorSearch(mbSafeCut("e\u{0301}👩‍🎼𝄞",1)==="e\u{0301}",
 'Keep the combining accent attached to its base when shortening an answer');
ensureTutorSearch(mbSafeCut("e\u{0301}👩‍🎼𝄞",2)==="e\u{0301}👩‍🎼",
 'Never split an emoji/ZWJ sequence in a generated study answer');
$trimmed=mbSafeCut(str_repeat('ő',240),200);
ensureTutorSearch(mbSafeLength($trimmed)===200 && preg_match('//u',$trimmed)===1,
 '200 visible accented letters without malformed UTF-8');
$coverage=tutorSourceAudit([
 ['source'=>'Fogalomtár', 'label'=>'09. Zenei kifejezések', 'text'=>'Allegro'],
 ['source'=>'Tananyag', 'label'=>'08. Ének-zene tantárgy-pedagógia', 'text'=>'Kodály'],
]);
// A-08: a teacher's first and second indexed paragraphs are NOT chapters
// one and two. Duplicate document titles also must not hide distinct uploads
// from the anonymous aggregate count or forge an official lesson.
$privateFirst=str_repeat('a',32);
$privateSecond=str_repeat('b',32);
$syntheticCoverage=[
 ['source'=>'Zeneelméleti Műhely – Tananyag','contextApproved'=>true,
  'label'=>'01. Hangértékek / negyed','text'=>'A negyedhang értéke egy egység.'],
 ['source'=>'Zeneelméleti Műhely – Tananyag','sourceId'=>$privateFirst,
  'label'=>'1. szövegrész','text'=>'Tanári jegyzet másolható címmel.'],
 ['source'=>'Zeneelméleti Műhely – Tananyag','sourceId'=>$privateSecond,
  'label'=>'2. szövegrész','text'=>'Másik forrás azonos címmel.'],
 ['source'=>'Zenei fogalomtár','sourceId'=>$privateSecond,
  'label'=>'9. szövegrész','text'=>'Ez nem a kötelező, ellenőrzött szótár.']
];
$counts=tutorKnowledgeCounts($syntheticCoverage);
ensureTutorSearch($counts['lessonChunks']===1,'only verified first-party passage is an official lesson');
ensureTutorSearch($counts['indexedSources']===2,'each private source ID counted independently of duplicate titles');
ensureTutorSearch($counts['indexedChunks']===4,'all passages counted in public aggregate');
$chapterReport=tutorSourceAudit($syntheticCoverage);
ensureTutorSearch($chapterReport['chapters']['1']===1 &&
    $chapterReport['chapters']['2']===0 && $chapterReport['chapters']['9']===0,
    'private numbered excerpts cannot inflate the official chapter coverage');
ensureTutorSearch($chapterReport['verifiedGlossaryChunks']===0,
    'private title cannot masquerade as the official glossary');

ensureTutorSearch(count($coverage['chapters'])===9,'all nine curriculum chapters audited');
ensureTutorSearch(($coverage['chapters']['9']??0)===1,'ninth chapter coverage counted');
ensureTutorSearch(($coverage['chapters']['8']??0)===1,'eighth chapter coverage counted');
$coverageDetail=tutorDetailedCoverage([
 ['source'=>'Zenei fogalomtár','label'=>'09. Zenei kifejezések / ritmus / andante', 'text'=>'Mérsékelten lassú tempó'],
 ['source'=>'Tananyag','label'=>'01. Ritmus és hangértékek', 'text'=>'Ütem, szinkópa']
]);
ensureTutorSearch($coverageDetail['chapter09GlossaryEntries']===1,
 'live PHP report counts chapter 09 glossary entries explicitly');
ensureTutorSearch(count(array_filter($coverageDetail['missing'], static fn($v) =>
 str_contains($v,'09. Zenei kifejezések') && str_contains($v,'1/1793')))===1,
 'live report flags incomplete chapter 09 glossary');
ensureTutorSearch($coverageDetail['indexedCharacters']===mbSafeLength('Mérsékelten lassú tempó')+mbSafeLength('Ütem, szinkópa'),
 'A-08 live source report counts Hungarian Unicode characters, not UTF-8 bytes');
$missingBanks=array_values(array_filter($coverageDetail['missing'],
 static fn($message)=>str_starts_with($message,'Hiányzik a PHP Tanársegédből: ')));
ensureTutorSearch(count($missingBanks)===6,
 'A-08 partial deployments flag all six missing student-facing practice banks');
fwrite(STDOUT,"Hungarian tutor search regression tests passed\n");
