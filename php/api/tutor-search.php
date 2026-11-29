<?php
declare(strict_types=1);
/** Search and source loading kept separate for deterministic regression testing. */
function searchTerms(string $value): array {
    $chars = ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o',
        'ú'=>'u','ü'=>'u','ű'=>'u','Á'=>'a','É'=>'e','Í'=>'i','Ó'=>'o',
        'Ö'=>'o','Ő'=>'o','Ú'=>'u','Ü'=>'u','Ű'=>'u'];
    $text = strtolower(strtr($value, $chars));
    // Hungarian text may arrive in decomposed Unicode form (for example
    // 'o' + U+0308 instead of 'ö'). The precomposed letters above are folded
    // already; strip combining marks too, without requiring intl/mbstring.
    // Otherwise the same musical term silently becomes different tokens.
    $text = preg_replace('/\\p{Mn}+/u', '', $text);
    if (!is_string($text)) return [];
    // Preserve compound meter signatures as exact searchable concepts.
    // Previously "6/8" became two one-letter number tokens which were then
    // dropped; a learner asking only "Mi a 6/8?" could never retrieve the
    // six-eight meter material. Keep each signature distinct from the others.
    $text = preg_replace_callback(
        '/(?<![a-z0-9])((?:2\\s*\\/\\s*4|3\\s*\\/\\s*4|4\\s*\\/\\s*4|6\\s*\\/\\s*8))(?=$|[^a-z0-9])/u',
        static fn(array $match): string =>
            ' utemmutato' . preg_replace('/[^0-9]/', '', $match[1]) . ' ',
        $text
    );
    if (!is_string($text)) return [];
    // Curated musical aliases only; similar concepts must remain distinct.
    // In particular: triton != trichord, pentaton != pentachord,
    // and G-clef != F-clef, even when both contain the word "kulcs".
    foreach ([
        '/(?<![a-z0-9])(?:g[\s-]*kulcs|hegedukulcs|violin[\s-]*kulcs)(?:okrol|ok|rol|ban|ben|bol|nak|hoz|hez|ot|ra|al)?(?![a-z0-9])/u' => ' violinkulcs ',
        '/(?<![a-z0-9])(?:f[\s-]*kulcs|basszus[\s-]*kulcs)(?:okrol|ok|rol|ban|ben|bol|nak|hoz|hez|ot|ra|al)?(?![a-z0-9])/u' => ' basszuskulcs ',
        '/(?<![a-z0-9])(?:harmashangzat|triad)(?:okrol|ok|rol|ban|ben|bol|nak|hoz|hez|ot|ra)?(?![a-z0-9])/u' => ' harmashangzat ',
        '/(?<![a-z0-9])(?:osszhangzatos[\s-]+moll|harmonikus[\s-]+moll)(?![a-z0-9])/u' => ' harmonikusmoll ',
        '/(?<![a-z0-9])(?:melodikus[\s-]+moll|dallamos[\s-]+moll)(?![a-z0-9])/u' => ' dallamosmoll ',
    ] as $pattern=>$canonical) {
        $text=preg_replace($pattern,$canonical,$text) ?? $text;
    }
    // Keep concepts, not the grammar surrounding a question.
    $stop = ['hogy','milyen','ennek','annak','vagy','amit','ezek','azok','egy',
        'van','nem','kerlek','roviden','tomoren','lenyegretoro','mondanal',
        'mondj','valamit','szeretnek','tudnal','par','mondatban','mit',
        'jelent','jelentese','azt','az','hogy','es','ha','mi','ki','miert',
        'hogyan','mikor','van-e','tudsz','mondani','meselj','szolj','arra',
        'nevezunk','nevezik','fogalma','definicio','fogalmat','nekem',
        'tanulunk','tanulhatunk','tanulhatok','tanulni','tanits','szeretnem',
        'legyszi','magyarazd','magyarazat','kicsit','lehet','keresek'];
    $words = preg_split('/[^a-z0-9]+/', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [];
    $terms=[];
    foreach($words as $word) {
        if (strlen($word)<=2 || in_array($word,$stop,true)) continue;
        // Equivalent historical and Hungarian spellings.
        if (in_array($word,['hexachord','hexachordum','hexachordok','hexachordot',
            'hexachordokrol','hexachordrol','hexakord','hexakordok','hexakordot',
            'hexakordokrol','hexakordrol'],true)) $word='hexachord';
        if (in_array($word,['guidoni','guidofele'],true)) $word='guido';
        // Hungarian cases of the same term must retrieve the exact textbook page.
        // E.g. "hangnevekről" (question) and "hangnevekkel" (source).
        if (preg_match('/^(?:torzs)?hangnev(?:ek)?(?:ei|einek|eit|rol|re|ben|bol|hez|nek|kel|vel|et|etol|eket|ekhez|eknek|ekben|ekbol|ekkel)?$/D', $word) === 1) $word='hangnev';
        $terms[$word]=true;
    }
    // PHP converts numeric-string array keys (e.g. '2026') to integers.
    // Ranking and prefix matching require string tokens on every path.
    return array_map('strval', array_keys($terms));
}
/**
 * A short Hungarian case suffix may follow a complete indexed concept.
 * Avoid unrestricted fuzzy substring matches: "kvintkör" should match
 * "kvintkörről", but unrelated words sharing a few letters must not.
 */
function tutorTermMatch(string $query, string $indexed): bool {
    if ($query === $indexed) return true;
    if (strlen($query) >= 5 && str_starts_with($indexed, $query)) return true;
    if (strlen($indexed) < 5 || !str_starts_with($query, $indexed)) return false;
    $suffix = substr($query, strlen($indexed));
    return in_array($suffix, [
        't','at','et','ot','ok','ek','ak','okrol','ekrol','akrol',
        'rol','tol','hoz','hez','hon','on','en','an',
        'ban','ben','bol','nal','nel','nak','nek','ra','re',
        'ig','kent','val','vel','ert','roluk','okon','eken','akat','eket'
    ], true);
}
function knowledgeEntries(): array {
    $file=__DIR__ . '/knowledge.php';
    $list=is_file($file) ? require $file : [];
    $entries = is_array($list) ? $list : [];
    $entries = array_values(array_filter($entries, static fn($e) => !str_contains(strtolower((string)($e['source'] ?? '')), 'kesztler')));
    // Licensed full-text pedagogical book is a separate, server-side PHP data file.
    // The release builder deliberately does not bundle copyrighted full source text;
    // the site owner installs it only when their publication/AI indexing permission applies.
    $pedagogyFile = __DIR__ . '/knowledge-pedagogy.php';
    if (is_file($pedagogyFile)) {
        $pedagogyEntries = require $pedagogyFile;
        if (is_array($pedagogyEntries)) {
            foreach ($pedagogyEntries as $item) {
                if (is_array($item) && isset($item['source'], $item['label'], $item['text'])) {
                    $entries[] = $item;
                }
            }
        }
    }
    // New textbooks have owner-installed, server-side-only full text.
    // Never serve textbook page text as public .txt or blindly send to Gemini.
    foreach ([5, 6] as $grade) {
        $textbookFile=__DIR__.'/knowledge-textbook-'.$grade.'.php';
        if (!is_file($textbookFile)) continue;
        $bookEntries=require $textbookFile;
        if (!is_array($bookEntries)) continue;
        foreach ($bookEntries as $item) {
            if (is_array($item) && isset($item['source'],$item['label'],$item['text']) &&
                is_string($item['text']) && $item['text']!=='') {
                $entries[]=$item;
            }
        }
    }
    require_once __DIR__ . '/tutor-sources.php';
    return array_merge($entries, tutorExtraKnowledge());
}
/**
 * Only explainable prose is used for TEXTBOOK answer snippets. The untouched
 * OCR/source text stays in the server knowledge index and page viewer.
 * Do not silently invent musical notation or convert dubious OCR glyphs.
 */
function tutorIsTextbookSource(string $source): bool {
    return preg_match('/^nat2020-enekzene-[1-4]\.txt$/D', $source)===1 ||
        str_starts_with($source,'Oktatási Hivatal – Énekeskönyv 5. osztály (OH-ENZ05TA)') ||
        str_starts_with($source,'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)');
}
function tutorTextbookReadableText(string $raw): string {
    if (preg_match('//u',$raw)!==1) return '';
    // A word broken by the printed end of a line is NOT a word break:
    // e.g. szol-\nmizációs, hang-\nmagasság.
    $raw=preg_replace('/(\p{L}{2,})-\h*\R\h*(\p{Ll}{2,})/u','$1$2',$raw) ?? $raw;
    // Dot-leaders in the grade-6 contents page are damaged into thousands
    // of replacement glyphs. Preserve the source while removing the glyph RUN.
    $raw=preg_replace('/\x{FFFD}{2,}/u',' ',$raw) ?? $raw;
    $lines=preg_split('/\R/u',$raw) ?: [$raw];
    $clean=[];
    foreach ($lines as $line) {
        $glyphCount=preg_match_all('/[œŒ˙™𝄞𝄢]|\p{Co}/u',$line);
        $wordCount=preg_match_all('/\p{L}{3,}/u',$line);
        // Long staff/glyph runs are not prose explanations.
        if ($glyphCount!==false && $glyphCount>=2 &&
            ($wordCount===false || $wordCount<7)) continue;
        // A stray OCR music glyph within a normal sentence is not a word.
        $line=preg_replace('/[&œŒ˙™𝄞𝄢]|\p{Co}/u',' ',$line) ?? $line;
        $line=preg_replace('/[ \t]+/u',' ',trim($line)) ?? trim($line);
        if ($line!=='') $clean[]=$line;
    }
    return implode("\n",$clean);
}

/**
 * Public aggregate only: demonstrate page-level live AI accessibility
 * without exposing page text, private uploads or copyrighted book contents.
 */
function tutorTextbookCoverage(array $entries): array {
    $expected=[1=>72,2=>69,3=>80,4=>81,5=>101,6=>93];
    $pages=[]; $chunks=array_fill_keys(array_keys($expected),0);
    foreach ($entries as $entry) {
        if (!is_array($entry) || isset($entry['sourceId'])) continue;
        $source=(string)($entry['source']??'');
        $grade=0;
        if (preg_match('/^nat2020-enekzene-([1-4])\.txt$/D',$source,$m)===1) {
            $grade=(int)$m[1];
        } elseif (str_starts_with($source,'Oktatási Hivatal – Énekeskönyv 5. osztály (OH-ENZ05TA)')) {
            $grade=5;
        } elseif (str_starts_with($source,'Oktatási Hivatal – Énekeskönyv 6. osztály (OH-ENZ06TA)')) {
            $grade=6;
        }
        if ($grade===0 || preg_match('/^(\d+)\.\s+(?:PDF-)?oldal/u',(string)($entry['label']??''),$m)!==1) continue;
        $page=(int)$m[1];
        if ($page<1 || $page>$expected[$grade]) continue;
        $chunks[$grade]++;
        $pages[$grade][$page]=($pages[$grade][$page]??0)+strlen(trim((string)($entry['text']??'')));
    }
    $result=[]; $totalReadable=0;
    foreach ($expected as $grade=>$count) {
        $have=$pages[$grade]??[];
        $missing=[]; $empty=[];
        for ($page=1;$page<=$count;$page++) {
            if (!array_key_exists($page,$have)) $missing[]=$page;
            elseif ($have[$page]===0) $empty[]=$page;
        }
        $readable=count($have)-count($empty);
        $totalReadable+=$readable;
        $result[]=[
            'grade'=>$grade,'expectedPages'=>$count,'indexedPages'=>count($have),
            'readablePages'=>$readable,'chunks'=>$chunks[$grade],
            'missingPages'=>$missing,'emptyTextPages'=>$empty,
            'installed'=>$chunks[$grade]>0
        ];
    }
    return ['expectedPages'=>array_sum($expected),'readablePages'=>$totalReadable,
        'books'=>$result];
}

function searchLessons(string $question, int $limit=4): array {
    return rankLessons($question, knowledgeEntries(), $limit);
}
/**
 * Rank explanatory passages above incidental keyword mentions. This is a
 * deterministic relevance heuristic, not a generated answer. The original
 * text, its source identity and textbook page attribution are preserved.
 */
function tutorEvidenceSentenceScore(string $body,array $tokens): int {
    if (!$tokens) return 0;
    $text=preg_replace('/\s+/u',' ',$body) ?? $body;
    $sentences=preg_split('/(?<=[.!?])\s+(?=\p{Lu})/u',$text) ?: [$text];
    $best=0;
    foreach (array_slice($sentences,0,45) as $sentence) {
        $terms=searchTerms($sentence);
        $match=0;
        foreach ($tokens as $token) {
            foreach ($terms as $word) {
                if (tutorTermMatch($token,$word)) { $match++; break; }
            }
        }
        if (!$match) continue;
        $value=($match===count($tokens) ? 6 : 1);
        if (preg_match('/\b(?:jelol\w*|azonosit\w*|nevez\w*|jelent\w*|szemleltet\w*|all\w*)\b/u',
            implode(' ',searchTerms($sentence)))===1) $value+=3;
        if (mbSafeLength($sentence)>400) $value-=2;
        $best=max($best,$value);
    }
    return $best;
}
function rankLessons(string $question, array $entries, int $limit=4): array {
    $tokens=searchTerms($question);
    if (!$tokens || $limit<1) return [];
    $hits=[];
    foreach ($entries as $entry) {
        if (!is_array($entry) || !isset($entry['text'],$entry['source'],$entry['label'])) continue;
        $label=(string)$entry['label'];
        $labelWords=searchTerms($label);
        // Long course labels include a common parent chapter title. Score
        // the most specific subchapter or entry separately.
        $parts=explode(' / ',$label);
        $leafWords=searchTerms((string)end($parts));
        $body=(string)$entry['text'];
        if (tutorIsTextbookSource((string)($entry['source']??'')))
            $body=tutorTextbookReadableText($body);
        $bodyWords=searchTerms($body);
        $matched=0; $labelMatched=0; $leafMatched=0;
        foreach($tokens as $token) {
            $inLabel=false;
            foreach ($labelWords as $word) {
                if (tutorTermMatch($token,$word)) {$labelMatched++;$inLabel=true;break;}
            }
            foreach ($leafWords as $word) {
                if (tutorTermMatch($token,$word)) {$leafMatched++;break;}
            }
            $inBody=false;
            foreach ($bodyWords as $word) {
                if (tutorTermMatch($token,$word)) {$inBody=true;break;}
            }
            if ($inLabel || $inBody) $matched++;
        }
        if ($matched===0) continue;
        // An answer to a multi-concept question must cover its concepts,
        // not match only a generic word.
        if (count($tokens)>1 && $matched/count($tokens)<0.6) continue;
        $score=$matched*6 + $labelMatched*3 + $leafMatched*6;
        if ($leafMatched===count($tokens)) $score+=8;
        if (($entry['source']??'')==='Zeneelméleti Műhely – Tananyag') $score+=2;
        $score+=tutorEvidenceSentenceScore($body,$tokens);
        if ($labelMatched===0 && mbSafeLength($body)>1600) $score-=3;
        $hits[]=['score'=>$score,'entry'=>$entry,'position'=>count($hits)];
    }
    usort($hits,static fn($a,$b)=>($b['score']<=>$a['score']) ?: ($a['position']<=>$b['position']));
    // Do not fill all three answer slots with numbered chunks from the
    // same lesson when other relevant sources are available.
    $result=[];$seen=[];$leftovers=[];
    foreach ($hits as $hit) {
        $entry=$hit['entry'];
        $section=preg_replace('/ \/ \d+\. r[eé]szlet$/u','',(string)$entry['label']) ?? (string)$entry['label'];
        $key=(string)($entry['sourceId']??$entry['source'])."\0".$section;
        if (isset($seen[$key])) {$leftovers[]=$entry;continue;}
        $seen[$key]=true;
        $result[]=$entry;
        if (count($result)>=$limit) return $result;
    }
    foreach($leftovers as $entry) {
        $result[]=$entry;
        if (count($result)>=$limit) break;
    }
    return $result;
}
/**
 * D phase – select understandable, source-grounded facts, not raw OCR pages.
 * This is deterministic extraction, NOT generative paraphrasing: it can only
 * explain what the indexed evidence itself supports. Keep original sources
 * intact, and never send licensed books to an outside model.
 */
function tutorPedagogicalSentenceScore(string $sentence, array $tokens): ?int {
    $sentence=trim($sentence);
    if ($sentence==='' || preg_match('//u',$sentence)!==1) return null;
    $length=mbSafeLength($sentence);
    if ($length<16 || $length>420) return null;
    // Unreliable transcription is not a teaching statement.
    if (preg_match('/[\x{FFFD}\p{Co}œŒ˙™𝄞𝄢]/u',$sentence)===1) return null;
    $wordCount=preg_match_all('/\p{L}{2,}/u',$sentence);
    if ($wordCount===false || $wordCount<3) return null;
    $terms=searchTerms($sentence);
    $matched=0;
    foreach ($tokens as $token) {
        foreach ($terms as $term) {
            if (tutorTermMatch($token,$term)) { $matched++; break; }
        }
    }
    if ($matched===0 || (count($tokens)>1 && $matched/count($tokens)<0.6)) return null;
    $score=$matched*12;
    if ($matched===count($tokens)) $score+=12;
    // Prefer a definition or a demonstrated musical relationship over a
    // sentence that merely mentions the expression in passing.
    if (preg_match('/\b(?:jelol\w*|azonosit\w*|nevez\w*|jelent\w*|szemleltet\w*|all\w*|eredmenyez\w*|tartalmaz\w*|kulonboz\w*|tagol\w*|elhelyez\w*|alkot\w*)\b/u',
        implode(' ',$terms))===1) $score+=18;
    if ($length>=45 && $length<=280) $score+=4;
    if (preg_match('/[.!?]$/u',$sentence)===1) $score+=3;
    if ($length>300 && preg_match('/[.!?]$/u',$sentence)!==1) $score-=12;
    // Exercise instructions or incidental mentions do not substitute for
    // a definition. They may still appear as supporting context when useful.
    if (preg_match('/\b(?:gyakorol\w*|enekel\w*|figyel\w*|folytass\w*|rajzol\w*|tapsol\w*|probald\w*)\b/u',
        implode(' ',$terms))===1) $score-=17;
    return $score;
}

function lessonReply(array $hits, string $question, bool $short=false): string {
    $tokens=searchTerms($question);
    if (!$tokens) return 'Nem találtam eléggé releváns, rövid választ a helyi forrásokban.';
    $candidates=[];
    foreach ($hits as $hitIndex=>$hit) {
        if (!is_array($hit) || !is_string($hit['text']??null) ||
            !is_string($hit['source']??null) || !is_string($hit['label']??null)) continue;
        $raw=$hit['text'];
        if(tutorIsTextbookSource($hit['source'])) $raw=tutorTextbookReadableText($raw);
        if (trim($raw)==='' || preg_match('//u',$raw)!==1) continue;
        // A-20: stitched, unreviewed dictionary entries are not reliable prose.
        $unreviewed=str_contains($hit['source'],'nem minden címszóban lektorált');
        if ($unreviewed && mbSafeLength($raw)>320 && substr_count($raw,' – ')>=2) continue;
        $body=preg_replace('/\s+/u',' ',$raw) ?? $raw;
        // Sentence boundaries only; no blind character truncation, which used
        // to end explanations midway through a musical term or a fact.
        $sentences=preg_split('/(?<=[.!?])\s+(?=\p{Lu})/u',$body) ?: [$body];
        $best=null;
        foreach (array_slice($sentences,0,70) as $index=>$sentence) {
            $sentence=trim($sentence);
            // Remove an all-caps OCR heading before a complete introductory sentence.
            $sentence=preg_replace('/^(?:\p{Lu}[\p{Lu}\s:–-]{4,40})\s+(?=(?:A|Az|Egy)\s+\p{Lu}\p{Ll})/u','',$sentence) ?? $sentence;
            $score=tutorPedagogicalSentenceScore($sentence,$tokens);
            if ($score===null) continue;
            $value=['sentence'=>$sentence,'score'=>$score,'sentenceIndex'=>$index];
            if ($best===null || $value['score']>$best['score']) $best=$value;
        }
        if ($best===null) continue;
        $best['source']=$hit['source'];
        $best['label']=$hit['label'];
        $best['private']=is_string($hit['sourceId']??null);
        $best['hitIndex']=$hitIndex;
        // Trusted, approved chapters get a small tie-breaker, not precedence
        // over more complete explanations found in a textbook.
        if (($hit['source']??'')==='Zeneelméleti Műhely – Tananyag' &&
            ($hit['contextApproved']??false)===true) $best['score']+=2;
        $candidates[]=$best;
    }
    usort($candidates,static fn($a,$b)=>($b['score']<=>$a['score']) ?:
        ($a['hitIndex']<=>$b['hitIndex']));
    $selected=[];$seenPages=[];$seenFacts=[];
    // A definition question must not turn a card with a game instruction
    // into the apparent source of a second theoretical explanation.
    $definitionQuestion=preg_match(
        '/(?:^|\s)(?:mi\s+(?:a|az)\s|mit\s+jelent|miben\s+különbözik|mi\s+a\s+különbség)/iu',
        $question
    )===1;
    foreach ($candidates as $candidate) {
        $isActivity=$definitionQuestion && preg_match(
            '/labdajáték|kreatív zenei nevelés|játék\s+szinkópára|ritmusjáték/iu',
            $candidate['source'].' '.$candidate['label']
        )===1;
        if ($isActivity) continue;
        // A secondary quotation must explain the concept almost as
        // directly as the primary one, not merely repeat a query word.
        if ($selected && $candidate['score'] < max(20, $selected[0]['score']*0.75)) continue;
        $pageKey=$candidate['source']."\0".preg_replace(
            '/\s*\/\s*\d+\.\s*r[eé]szlet$/u','',$candidate['label']);
        $factTerms=searchTerms($candidate['sentence']);
        $factKey=implode('|',$factTerms);
        if (isset($seenPages[$pageKey]) || isset($seenFacts[$factKey])) continue;
        // Avoid near-duplicate excerpts merely phrased differently.
        $duplicate=false;
        foreach ($selected as $prior) {
            $a=searchTerms($prior['sentence']);
            $b=$factTerms;
            $common=count(array_intersect($a,$b));
            if ($common>=4 && $common/max(1,min(count($a),count($b)))>=0.85) {
                $duplicate=true;break;
            }
        }
        if ($duplicate) continue;
        $seenPages[$pageKey]=true;$seenFacts[$factKey]=true;
        $selected[]=$candidate;
        if (count($selected)>=($short?1:2)) break;
    }
    if (!$selected) return 'Nem találtam eléggé releváns, rövid választ a helyi forrásokban.';
    $result=[];
    foreach ($selected as $index=>$item) {
        $heading=$index===0 ? '**Magyarázat a forrás alapján:**' :
            '**Kapcsolódó tudnivaló egy másik forrásból:**';
        $attribution=$item['private'] ? 'Tanár által feltöltött forrás: ' : 'Forrás: ';
        $result[]=$heading."\n".$item['sentence']."\n_".
            $attribution.$item['source'].' – '.$item['label'].'_';
    }
    return implode("\n\n",$result);
}

/** Unicode grapheme-aware answer previews; no intl/mbstring extension required. */
function mbSafeLength(string $text): int {
    // A base letter plus its combining acute accent is one visible glyph,
    // as is an emoji/ZWJ musical sequence. Match the UI's visible units.
    $count=preg_match_all('/\\X/u', $text);
    return $count===false ? strlen($text) : $count;
}
function mbSafeCut(string $text,int $max): string {
    if ($max<=0) return '';
    // mb_substr uses Unicode code points, so even on hosts with mbstring it
    // may separate a Hungarian combining accent or joined music emoji.
    $count=preg_match_all('/\\X/u', $text, $clusters);
    if ($count===false) return '';
    if ($count<=$max) return $text;
    return implode('',array_slice($clusters[0],0,$max));
}


/** Count public knowledge groups without exposing private upload IDs or titles. */
function tutorKnowledgeCounts(array $entries): array {
    $sourceKeys=[];
    $lessons=0;
    foreach ($entries as $entry) {
        if (!is_array($entry)) continue;
        $privateId=is_string($entry['sourceId'] ?? null) ? $entry['sourceId'] : null;
        if ($privateId===null && ($entry['source'] ?? '')==='Zeneelméleti Műhely – Tananyag' &&
            ($entry['contextApproved'] ?? null)===true) {
            $lessons++;
        } else {
            $key=$privateId!==null
                ? 'private:'.$privateId : 'built-in:'.(string)($entry['source'] ?? '');
            $sourceKeys[$key]=true;
        }
    }
    return [
        'indexedSources'=>count($sourceKeys),
        'lessonChunks'=>$lessons,
        'indexedChunks'=>count($entries)
    ];
}

/** Only aggregate status: do not reveal private uploaded source titles to anonymous visitors. */
function tutorSourceAudit(array $entries): array {
    $coverage=[];
    for($n=1;$n<=9;$n++) $coverage[(string)$n]=0;
    $visual=0; $glossary=0;
    foreach($entries as $entry) {
        if(!is_array($entry)) continue;
        // Private uploads use labels like "1. szövegrész", which are NOT
        // chapter 1. Counting them as numbered curriculum sections falsely
        // inflated the public source coverage for chapters 1–9.
        if (is_string($entry['sourceId'] ?? null)) continue;
        $label=(string)($entry['label']??'');
        $source=(string)($entry['source']??'');
        foreach($coverage as $n=>$count) {
            if(preg_match('/^0?'.preg_quote((string)$n,'/').'\\./u',$label)) {
                $coverage[$n]++;
                break;
            }
            if($n===6 && str_contains($label,'Kreatív zenei nevelés')) { $coverage[$n]++; break; }
            if($n===7 && str_contains($label,'Zenetörténet')) { $coverage[$n]++; break; }
            if($n===8 && str_contains($label,'Ének-zene tantárgy-pedagógia')) { $coverage[$n]++; break; }
        }
        if(str_contains($source,'szemléltetőanyag-katalógus')) $visual++;
        if(str_contains($source,'fogalomtár') || str_contains($label,'fogalomtár')) $glossary++;
    }
    require_once __DIR__ . '/tutor-sources.php';
    return [
      'generatedIndexPresent'=>is_file(__DIR__.'/knowledge.php'),
      'licensedBookIndexPresent'=>is_file(__DIR__.'/knowledge-pedagogy.php'),
      'supplementarySourceCount'=>count(tutorSourceList()),
      'chapters'=>$coverage,
      'mediaMetadataChunks'=>$visual,
      'verifiedGlossaryChunks'=>$glossary,
      'textbooks'=>tutorTextbookCoverage($entries),
      'notIndexedAutomatically'=>['PDF képi tartalom és kottaképek','Videók hang- és képtartalma','Nem feltöltött külső oldalak teljes szövege']
    ];
}

/** Detailed inventory for authenticated admins; never expose titles of private sources publicly. */
function tutorDetailedCoverage(array $entries): array {
    $groups = []; $totalCharacters = 0; $glossaryEntries = 0;
    foreach ($entries as $entry) {
        if (!is_array($entry) || !is_string($entry['source'] ?? null)) continue;
        $name = $entry['source'];
        $privateId = is_string($entry['sourceId'] ?? null) &&
            preg_match('/^[a-f0-9]{32}$/D',$entry['sourceId'])===1
            ? $entry['sourceId'] : null;
        // Private uploads with identical titles must remain distinct; nor
        // may a teacher-upload title impersonate a required built-in bank.
        $key = $privateId !== null ? 'private:' . $privateId : $name;
        if ($privateId===null &&
            str_starts_with((string)($entry['label'] ?? ''), '09. Zenei kifejezések / ')) {
            ++$glossaryEntries;
        }
        $characters = mbSafeLength((string)($entry['text'] ?? ''));
        if (!isset($groups[$key])) {
            $groups[$key] = [
                'source'=>$name,'sourceId'=>$privateId,
                'chunks'=>0,'characters'=>0,
                'kind'=>$privateId===null ? 'indexed' : 'teacher-upload'
            ];
        }
        $groups[$key]['chunks']++;
        $groups[$key]['characters'] += $characters;
        $totalCharacters += $characters;
    }
    ksort($groups);
    $missing = [];
    if (!is_file(__DIR__.'/knowledge.php')) $missing[]='knowledge.php (beépített tudásbázis)';
    // Each PHP release should index the complete 09. glossary; a partial
    // manual upload must be visible to the administrator.
    if ($glossaryEntries !== 1793) $missing[]='09. Zenei kifejezések – PHP keresőindex: ' . $glossaryEntries . '/1793 tétel';
    // A-08: a on-server report must flag missing teaching banks even when
    // knowledge.php exists (e.g. an incomplete or mixed-version upload).
    // Full item-by-item equality is still enforced by release-time parity CI.
    $requiredTeachingBanks = [
        'Zeneelméleti Műhely – Szókártyák',
        'Zeneelméleti Műhely – Teszt',
        'Zeneelméleti Műhely – Párosító',
        'Zeneelméleti Műhely – Hangzó hangsor és akkord',
        'Zeneelméleti Műhely – Hangkészletek és pentaton példák',
        'Zeneelméleti Műhely – Kvintkör',
    ];
    foreach ($requiredTeachingBanks as $bank) {
        if (!isset($groups[$bank]) || $groups[$bank]['chunks'] < 1) {
            $missing[] = 'Hiányzik a PHP Tanársegédből: ' . $bank;
        }
    }
    require_once __DIR__ . '/tutor-sources.php';
    $privateIntegrity=tutorPrivateSourceIntegrity($entries);
    $rejectedSourceIds=tutorRejectedSourceIds();
    foreach ($rejectedSourceIds as $rejectedId) {
        $missing[]='Sérült, veszélyes vagy nem olvasható tanári forrásfájl: '.$rejectedId;
    }
    foreach ($privateIntegrity as $source) {
        if ($source['complete'] !== true) {
            $missing[]='Tanári forrás hiányosan indexelve: ' . $source['title'] .
                ' (' . $source['id'] . ')';
        }
    }
    $omitted = [
        ['file'=>'Kesztler – ellenőrizetlen OCR-átirat',
         'reason'=>'A gépi szöveg szakmai ellenőrzéséig a PHP tudásbázisból kizárva']
    ];
    return [
        'generatedAt'=>gmdate('c'),
        'indexChunks'=>count($entries),
        'chapter09GlossaryEntries'=>$glossaryEntries,
        'indexedCharacters'=>$totalCharacters,
        'sources'=>array_values($groups),
        'privateSourceIntegrity'=>$privateIntegrity,
        'rejectedSourceIds'=>$rejectedSourceIds,
        'missing'=>$missing,
        'omitted'=>$omitted,
        'limitations'=>[
            'Az index valóban felhasznált PHP-szövegrészleteit mutatja; a források teljes fájlmérete eltérhet.',
            'A karakterek Unicode-jelek száma, nem UTF-8 bájtok; a statikus és élő index eltérő darabolása nem jelent automatikus hiányt.',
            'A kötelező gyakorlóbankok jelenlétének ellenőrzése nem bizonyítja a teljes kérdésszámot; ezt a kiadási paritásteszt vizsgálja.',
            'A PDF-ek ábrái és a külső videók hangja nem automatikusan részei a keresőindexnek.',
            'A knowledge-pedagogy.php csak jogszerű, külön engedélyezett telepítés esetén kerül a szerverre.',
            'A forrás elérhetősége önmagában nem igazolja a generált AI-válasz tartalmi helyességét.'
        ],
        'liveSources'=>count(tutorSourceList())
    ];
}
