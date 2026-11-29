<?php
declare(strict_types=1);
/**
 * Release gate A/B: compare textbook page-viewer JSON with EXACT exported
 * server-side PHP tutor index. This checks searchable textual coverage, not
 * copyright permission, OCR semantic quality or a live CloudPanel server.
 */
require __DIR__.'/../php/api/tutor-search.php';
$root=$argv[1]??'release';
if (!is_dir($root)) throw new RuntimeException('Missing build directory: '.$root);
$file=rtrim($root,'/').'/api/knowledge.php';
if (!is_file($file)) throw new RuntimeException('Missing PHP tutor knowledge: '.$file);
$entries=require $file;
if (!is_array($entries)) throw new RuntimeException('Bad PHP knowledge index');

$expected=[1=>72,2=>69,3=>80,4=>81,5=>101,6=>93];
foreach ([5,6] as $grade) {
    $extra=rtrim($root,'/').'/api/knowledge-textbook-'.$grade.'.php';
    if (!is_file($extra)) continue; // optional licensed owner-installed material
    $more=require $extra;
    if (!is_array($more)) throw new RuntimeException('Invalid optional textbook '.$grade.' PHP index');
    $entries=array_merge($entries,$more);
}
$coverage=tutorTextbookCoverage($entries);
if ($coverage['expectedPages']!==array_sum($expected)) throw new RuntimeException('Expected page count drift');

foreach ($coverage['books'] as $book) {
    $grade=$book['grade'];
    $folder=$grade<=4?$grade:$grade+1; // original book 5 in viewer ID 6, book 6 in ID 7
    $pageFile=rtrim($root,'/').'/tankonyvek/'.$folder.'/oldalak.json';
    if (!is_file($pageFile)) {
        if ($grade<=4) throw new RuntimeException('Required public reader missing: '.$grade);
        if ($book['indexedPages']>0) throw new RuntimeException('AI index published without matching reader: '.$grade);
        echo "5–6. Énekeskönyv {$grade}. osztály: optional owner-installed source NOT in this release; live verification required\n";
        continue;
    }
    $pages=json_decode((string)file_get_contents($pageFile),true,512,JSON_THROW_ON_ERROR);
    if (!is_array($pages)||count($pages)!==$expected[$grade]) throw new RuntimeException('Wrong reader page count grade '.$grade);
    if ($book['indexedPages']!==$expected[$grade]||$book['missingPages']!==[])
        throw new RuntimeException('AI lost textbook page(s) in grade '.$grade);
    $name=$grade<=4?'nat2020-enekzene-'.$grade.'.txt':
        'Oktatási Hivatal – Énekeskönyv '.$grade.'. osztály (OH-ENZ0'.$grade.'TA)';
    $indexed=[];
    foreach ($entries as $item) {
        if (!is_array($item)||($item['source']??null)!==$name||isset($item['sourceId']))continue;
        if(preg_match('/^(\d+)\.\s+(?:PDF-)?oldal/u',(string)($item['label']??''),$matches)!==1)continue;
        $number=(int)$matches[1];
        $indexed[$number]=($indexed[$number]??'').(string)($item['text']??'');
    }
    foreach ($pages as $page) {
        $number=(int)($page['oldal']??0);
        if ($number<1||$number>$expected[$grade]||!array_key_exists($number,$indexed))
            throw new RuntimeException("Textbook page missing in AI index: {$grade}/{$number}");
        $canonical=static fn(string $text):string=>preg_replace('/\s+/u','',$text) ?? $text;
        if ($canonical((string)($page['szoveg']??''))!==$canonical($indexed[$number]))
            throw new RuntimeException("OCR not identical between page reader and tutor: {$grade}/{$number}");
    }
    echo "{$grade}. Énekeskönyv: {$book['indexedPages']}/{$book['expectedPages']} indexed, ".
      "{$book['readablePages']} readable, {$book['chunks']} source chunks – reader parity OK\n";
}
echo "All present textbook source indexes match their page-level reader texts.\n";
