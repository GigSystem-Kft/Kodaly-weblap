<?php
declare(strict_types=1);
/**
 * F: repeatable, evidence-grounded tutor quality gate.
 * No external API or private student records are needed.
 */
require __DIR__.'/../php/api/music-answers.php';
require __DIR__.'/../php/api/tutor-search.php';
$count=0;
function quality(bool $ok,string $label): void {
    global $count;
    $count++;
    if (!$ok) { fwrite(STDERR,"F QUALITY FAIL #{$count}: {$label}\n");exit(1); }
}
$core=[
 'Mondj valamit az abszolút hangnevekről!' => [
     'basic'=>['C, D, E, F, G, A, H','oktáv','2.1'],
     'secondary'=>['C, D, E, F, G, A, H','C″','3.1'],
     'university'=>['C, D, E, F, G, A, H','relatív szolmizáció','2.2'],
 ],
 'Mi a szinkópa?' => [
     'basic'=>['hangsúly','ti–tá–ti','1.2'],
     'secondary'=>['hangsúly','nyolcad–negyed–nyolcad','1.2'],
     'university'=>['hangsúly','nyolcad–negyed–nyolcad','1.3']
 ],
 'Mi a különbség a G-kulcs és az F-kulcs között?' => [
     'basic'=>['G′','kis f','2.1'],
     'secondary'=>['második vonal','C′','2.1'],
     'university'=>['G′–H′','kis f','C′'],
 ]
];
foreach ($core as $question=>$levels) {
    $outputs=[];
    foreach ($levels as $level=>$needles) {
        $answer=musicLevelAnswer($question,$level);
        quality(is_string($answer)&&trim($answer)!=='',
            "No {$level} answer for {$question}");
        foreach ($needles as $needle)
            quality(str_contains($answer,$needle),
                "{$level} missing {$needle} for {$question}");
        quality(str_contains($answer,'_Forrás: Zeneelméleti Műhely – Tananyag'),
            "{$level} lacks first-party source citation");
        quality(!str_contains($answer,'Labdajáték') && !str_contains($answer,'Előtte azonban'),
            "{$level} accidentally quotes a low-value OCR snippet");
        $outputs[$level]=$answer;
    }
    quality(count(array_unique($outputs))===3,'All three teaching levels must differ for '.$question);
    quality($outputs['secondary']===musicKnownAnswer($question),
        'Existing secondary level must stay backward-compatible');
    quality(strlen($outputs['basic'])<strlen($outputs['university']),
        'Primary-school explanation must be shorter than university for '.$question);
}
foreach ([
 'Mi a hegedűkulcs?' => 'G′',
 'Mi az F-kulcs?' => 'kis f',
 'Mi a kvintkör?' => 'kvintkör',
 'Mi a tiszta kvint?' => 'félhang',
 'Mit jelent a hármashangzat?' => 'terc',
 'Mi az előjegyzés?' => 'kulcs',
 'Mi az a 6/8-os ütemmutató?' => 'ütemmutató',
 'Mi a szolmizáció?' => 'szolmizáció',
 'G-dúrban hány kereszt van?' => 'F♯',
] as $q=>$term) {
    $answer=musicLevelAnswer($q,'basic');
    quality(is_string($answer)&&str_contains($answer,$term),
        'Other reviewed teaching fact is still present: '.$q);
    quality($answer===musicKnownAnswer($q),
        'Do not silently regenerate unreviewed alternate level for '.$q);
}
foreach(['basic','secondary','university','unexpected','<?php die(); ?>'] as $level) {
    quality(musicLevelAnswer('Mi a teljesen kitalált zorbafonikus hangzat?',$level)===null,
        'Unknown knowledge never receives a fabricated explanation');
}
quality(musicLevelAnswer('Mi a szinkópa?','unexpected')===musicKnownAnswer('Mi a szinkópa?'),
    'Invalid level falls back to reviewed default');
quality(musicLevelAnswer('Röviden mi a szinkópa?','university')===musicKnownAnswer('Röviden mi a szinkópa?'),
    'Explicit short-request instruction is honored over the chosen learning level');
// The local fallback keeps its own source labels when no curated answer exists.
$hits=[['source'=>'Tananyag','label'=>'1.2 Ritmusképletek',
 'text'=>'A szinkópa hangsúlyeltolódást eredményez.']];
$reply=lessonReply($hits,'Mi a szinkópa?',true);
quality(str_contains($reply,'Forrás: Tananyag') &&
 !str_contains($reply,'generatív'),
 'One-source extraction stays source-grounded without invention');
fwrite(STDOUT,"F QA gate passed: {$count} assertions, three core topics × three levels plus existing answers.\n");
