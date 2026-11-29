<?php
declare(strict_types=1);
require __DIR__ . '/../php/api/music-answers.php';

function ensure(bool $ok, string $why): void {
    if (!$ok) { fwrite(STDERR, "HIBA: " . $why . "\n"); exit(1); }
}
$short='Röviden mondanál valamit a kvintkörről röviden, lényegretörően?';
$result=musicKnownAnswer($short);
ensure($result !== null, 'kvintkör felismerése ragozva');
ensure(str_contains($result, 'kvintkör'), 'kvintkör relevancia');
ensure(str_contains($result, 'kereszt') && str_contains($result, 'bé'), 'szakmai tartalom');
ensure(strlen($result)<500, 'kifejezetten rövid válasz');
ensure(!str_contains($result, 'furulya') && !str_contains($result,'egyetemi jegyzet'),
    'irreleváns szöveg kizárása');
ensure(musicBriefRequested($short), 'tömör válasz kérése');
ensure(musicKnownAnswer('Mi a tiszta kvint?') !== null, 'hangköz');
ensure(musicKnownAnswer('Mi az előjegyzés?') !== null, 'előjegyzés');

// Real student acceptance: answers must teach the concept rather than
// listing a marginally relevant book or creative-education game snippet.
foreach ([
  'Mondj valamit az abszolút hangnevekről!' => ['C, D, E, F, G, A, H','oktáv','2.1'],
  'Mi a szinkópa?' => ['hangsúly','nyolcad–negyed–nyolcad','1.2'],
  'Mi a különbség a G-kulcs és az F-kulcs között?' => ['második vonal','negyedik vonalon','2.1'],
] as $question=>$required) {
    $reply=musicKnownAnswer($question);
    ensure(is_string($reply) && $reply!=='','Exact learner question must receive a sourced answer: '.$question);
    foreach ($required as $term)
        ensure(str_contains($reply,$term),'Missing teaching fact "'.$term.'" in '.$question);
    ensure(str_contains($reply,'_Forrás: Zeneelméleti Műhely – Tananyag'),
        'Reviewed answer must cite first-party lesson, not unreviewed sources: '.$question);
    ensure(!str_contains($reply,'Labdajáték') && !str_contains($reply,'Előtte azonban'),
        'No irrelevant activity/lecture quote in reviewed answer: '.$question);
}
foreach ([
  'Miben különbözik az F-kulcs a G-kulcstól?',
  'Mi a különbség a basszuskulcs és a violinkulcs között?',
  'Mi a különbség a hegedűkulcs és az F-kulcs között?',
] as $question) {
    $reply=musicKnownAnswer($question);
    ensure(is_string($reply) && str_contains($reply,'G′') &&
      str_contains($reply,'kis f') && str_contains($reply,'C′'),
      'Clef comparisons work regardless of alias or order: '.$question);
}
ensure(str_contains((string)musicKnownAnswer('Röviden: mi a szinkópa?'),'ti–tá–ti'),
    'Short answer retains the correct syncopation rhythm');
ensure(musicKnownAnswer('Milyen labdajátékot játsszunk szinkópára?')===null,
    'Do not replace an activity request with a definition');
ensure(musicKnownAnswer('Mi az az F-kulcs?')!==null &&
       musicKnownAnswer('Mi az a G-kulcs?')!==null,
    'Single clef questions also receive correct verified information');

// A specific G-major question must never be consumed by the generic
// "előjegyzés" definition. Keep the unqualified glossary query intact.
foreach ([
    'de G-dúrban mi az előjegyzés',
    'Mi az előjegyzés G-dúrban?',
    'G dúrban hány kereszt van?',
] as $question) {
    $signature=musicKnownAnswer($question);
    ensure(is_string($signature) && str_contains($signature,'egy kereszt')
        && str_contains($signature,'F♯') && str_contains($signature,'G–A–H'),
        'G-dúr specific key signature answer: '.$question);
}
$genericSignature=musicKnownAnswer('Mi az előjegyzés?');
ensure(is_string($genericSignature) && str_contains($genericSignature,'kulcs'),
    'Unqualified question still gives the glossary explanation');

// A-20: exact live tutor questions must each receive a complete reviewed
// comparison, not a generic kvint definition or a clipped glossary entry.
foreach ([
    'Mi a különbség a tiszta kvint és a szűkített kvint között?',
    'Miben különbözik a szűkített kvint a tiszta kvinttől?'
] as $question) {
    $answer=musicKnownAnswer($question);
    ensure(is_string($answer) && str_contains($answer,'7 félhang') &&
        str_contains($answer,'6 félhang') && str_contains($answer,'C–Gesz'),
        'A-20 complete perfect/diminished fifth comparison: '.$question);
}
foreach ([
    'Miben különbözik a természetes, harmonikus és dallamos a-moll hangsor?',
    'Hasonlítsd össze a természetes, harmonikus és dallamos moll hangsort!'
] as $question) {
    $answer=musicKnownAnswer($question);
    ensure(is_string($answer) && str_contains($answer,'természetes a-moll') &&
        str_contains($answer,'harmonikus a-moll') &&
        str_contains($answer,'dallamos a-moll') &&
        str_contains($answer,'Fisz') && str_contains($answer,'Gisz') &&
        !str_contains($answer,'823. sor'),
        'A-20 complete three forms of A minor: '.$question);
}
// A-20: exact previously sampled live question and two natural rephrasings.
// The direct answer must preserve both rhythms, their order, and 60 BPM
// durations rather than a partial or stitched glossary excerpt.
foreach ([
    'Mi a különbség a nyújtott és az éles ritmus között?',
    'Hasonlítsd össze az éles és nyújtott ritmust!',
    'Röviden miben különbözik a nyújtott ritmus az éles ritmustól?',
] as $question) {
    $answer = musicKnownAnswer($question);
    ensure(is_string($answer)
        && str_contains($answer, 'nyújtott ritmus')
        && str_contains($answer, 'éles ritmus')
        && str_contains($answer, 'pontozott negyed + nyolcad')
        && str_contains($answer, 'nyolcad + pontozott negyed')
        && str_contains($answer, '1,5 másodperc')
        && str_contains($answer, '0,5 másodperc')
        && !str_contains($answer, '823. sor'),
        'A-20 dotted versus reverse-dotted rhythm is fully compared: '.$question);
}
ensure(musicKnownAnswer('Mit jelent a nyújtott ritmus egyetlen példában?') === null,
    'Unreviewed standalone rhythm question is not invented as a reviewed comparison');

// A-09: composed and decomposed Hungarian accents must reach the SAME
// reviewed facts, rather than silently dropping into a less precise source
// excerpt. This also covers copy/paste from differently normalized editors.
foreach ([
    ["Mi a kvintko\u{0308}r?", "Mi a kvintkör?", "kvintkör"],
    ["Mi az elo\u{030B}jegyze\u{0301}s?", "Mi az előjegyzés?", "előjegyzés"],
    ["Mi a szolmiza\u{0301}cio\u{0301}?", "Mi a szolmizáció?", "szolmizáció"],
    ["G-du\u{0301}rban ha\u{0301}ny kereszt van?",
        "G-dúrban hány kereszt van?", "F♯"],
    ["Mi a ku\u{0308}lo\u{0308}nbse\u{0301}g a tiszta kvint e\u{0301}s a szu\u{030B}ki\u{0301}tett kvint ko\u{0308}zo\u{0308}tt?",
        "Mi a különbség a tiszta kvint és a szűkített kvint között?", "C–Gesz"],
    ["Miben ku\u{0308}lo\u{0308}nbo\u{0308}zik a terme\u{0301}szetes, harmonikus e\u{0301}s dallamos a-moll hangsor?",
        "Miben különbözik a természetes, harmonikus és dallamos a-moll hangsor?", "Gisz"]
] as [$decomposed, $composed, $fact]) {
    $expected = musicKnownAnswer($composed);
    $actual = musicKnownAnswer($decomposed);
    ensure(is_string($actual) && $actual === $expected &&
        str_contains($actual, $fact),
        'A-09 Unicode-equivalent Hungarian reviewed question: '.$composed);
}
ensure(musicBriefRequested("Ro\u{0308}viden mondd el a kvintko\u{0308}rt!") === true,
    'Decomposed röviden still asks for the short answer');
$shortDecomposed = musicKnownAnswer("Ro\u{0308}viden mi a kvintko\u{0308}r?");
ensure(is_string($shortDecomposed) && strlen($shortDecomposed) < 500,
    'Decomposed brief request must remain brief');
ensure(musicNormalize("O\u{030B}sz") === musicNormalize('Ősz'),
    'Long double-acute Hungarian vowel normalized identically');
ensure(musicNormalize("é\xFF") === '' &&
    musicKnownAnswer("Mi a kvintkör?\xFF") === null,
    'Invalid UTF-8 cannot turn into a falsely reviewed answer');

ensure(musicKnownAnswer('Mi a szolmizáció?') !== null, 'szolmizáció');
ensure(musicKnownAnswer('Hogyan kell árnyékolni a hangszereket?') === null,
    'ismeretlen kérdésre nem költ választ');
// Regression for the exact question reported in the human AI test.
foreach (['Mi a különbség a 3/4-es és a 6/8-os ütem között?',
          'Miben tér el a 6/8 a 3/4 ütemtől?'] as $question) {
    $answer = musicKnownAnswer($question);
    ensure(is_string($answer) && str_contains($answer,'3+3 nyolcadra') &&
        str_contains($answer,'három negyedből'), '3/4 versus 6/8 reviewed comparison');
}
ensure(musicKnownAnswer('Mi az a zorbafonikus hetedik kvantumhangzat?') === null,
    'nonsensical question cannot get a fabricated reviewed answer');
fwrite(STDOUT, "Offline music answers tests passed\n");
