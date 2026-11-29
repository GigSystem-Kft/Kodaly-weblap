import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PLAYFUL_DRILLS,PLAYFUL_FLASHCARDS,PLAYFUL_MATCHING,PLAYFUL_QUIZZES} from '../src/data/playfulNewCurriculum';
import {MUSIC_HISTORY_MASTERCLASS} from '../src/data/musicHistoryMasterclass';
import {ADVANCED_PEDAGOGY_UNITS} from '../src/data/musicPedagogyAdvanced';
import {HISTORY_AUDIO_EXAMPLES,historySoundPairs} from '../src/data/musicHistoryAudioAdvanced';
import {HISTORY_EAR_CHOICES} from '../src/components/HistoryEarGame';
import {FLASHCARDS_DATA,QUIZ_QUESTIONS,MATCHING_PAIRS} from '../src/data/musicData';

test('new games contain 31 original curriculum-aligned learning triples with unique identifiers',()=>{
 assert.equal(PLAYFUL_DRILLS.length,31);
 assert.equal(PLAYFUL_FLASHCARDS.length,31);
 assert.equal(PLAYFUL_MATCHING.length,31);
 assert.equal(PLAYFUL_QUIZZES.length,31);
 const ids=new Set<string>();
 const sourceHistory=new Set(MUSIC_HISTORY_MASTERCLASS.map(s=>s.periodId));
 const sourcePedagogy=new Set(ADVANCED_PEDAGOGY_UNITS.map(s=>s.unitId));
 for(const item of PLAYFUL_DRILLS){
  assert.ok(!ids.has(item.id),'Duplicate drill '+item.id);
  ids.add(item.id);
  assert.ok(item.answer.length>35);
  assert.ok(item.question.length>30);
  assert.equal(new Set([item.answer,...item.wrong]).size,4);
  assert.ok(item.why.length>45);
  assert.ok(item.chapterId==='zenetortenet'?sourceHistory.has(item.sourceId):sourcePedagogy.has(item.sourceId),
    'No primary lesson for '+item.id);
  const flash=PLAYFUL_FLASHCARDS.find(x=>x.id==='play-f-'+item.id);
  const match=PLAYFUL_MATCHING.find(x=>x.id==='play-m-'+item.id);
  const quiz=PLAYFUL_QUIZZES.find(x=>x.id==='play-q-'+item.id);
  assert.ok(flash&&match&&quiz,'Missing corresponding card/pair/question '+item.id);
  assert.equal(flash.definition,item.answer);
  assert.equal(match.match,item.answer);
  assert.equal(quiz.options[quiz.correctIndex],item.answer);
  assert.equal(quiz.chapterId,item.chapterId);
  assert.ok(quiz.explanation.includes(item.why));
  assert.ok(FLASHCARDS_DATA.some(x=>x.id===flash.id));
  assert.ok(MATCHING_PAIRS.some(x=>x.id===match.id));
  assert.ok(QUIZ_QUESTIONS.some(x=>x.id===quiz.id));
 }
 assert.equal(PLAYFUL_DRILLS.filter(x=>x.chapterId==='zenetortenet').length,14);
 assert.equal(PLAYFUL_DRILLS.filter(x=>x.chapterId==='pedagogia').length,17);
});

test('31 new cards and matching pairs have no unsolvable visually duplicate terms/answers',()=>{
 for(const category of new Set(PLAYFUL_DRILLS.map(x=>x.category))){
  const subset=PLAYFUL_DRILLS.filter(x=>x.category===category);
  const normalize=(text:string)=>text.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('hu-HU');
  assert.equal(new Set(subset.map(x=>normalize(x.term))).size,subset.length);
  assert.equal(new Set(subset.map(x=>normalize(x.answer))).size,subset.length);
 }
 for(const source of [
  FLASHCARDS_DATA.map(x=>x.id),
  MATCHING_PAIRS.map(x=>x.id),
  QUIZ_QUESTIONS.map(x=>x.id),
 ]){
  assert.equal(new Set(source).size,source.length,'No duplicate pre-existing or new IDs');
 }
});

test('Hallás history detective draws only source-backed original samples and one round per era',()=>{
 const periods=MUSIC_HISTORY_MASTERCLASS.map(x=>x.periodId);
 assert.equal(new Set(HISTORY_AUDIO_EXAMPLES.map(x=>x.periodId)).size,7);
 assert.deepEqual(Object.keys(HISTORY_EAR_CHOICES).sort(),[...periods].sort());
 for(const period of periods){
  const choices=HISTORY_EAR_CHOICES[period];
  const pair=historySoundPairs(period);
  assert.equal(pair.length,2);
  assert.ok(choices[0]&&choices[1]&&choices[0]!==choices[1]);
  assert.ok(pair.every(x=>x.notes.length>=8));
 }
 const game=readFileSync('src/components/HistoryEarGame.tsx','utf8');
 assert.match(game,/makeHistoryEarRound/);
 assert.match(game,/playHistoryComparisonAudio\(current\.sample\)/);
 assert.match(game,/answeredRef\.current/);
 assert.match(game,/nem mentődik a profilba/);
 const ear=readFileSync('src/components/EarTrainingView.tsx','utf8');
 assert.match(ear,/Zenetörténeti hangzásnyomozó/);
 assert.match(ear,/<HistoryEarGame\/>/);
});

test('all four menus have game variety but preserve completed XP and official quiz-score semantics',()=>{
 const flash=readFileSync('src/components/FlashcardsView.tsx','utf8');
 const matching=readFileSync('src/components/MatchingGame.tsx','utf8');
 const quiz=readFileSync('src/components/QuizView.tsx','utf8');
 assert.match(flash,/Csak a még gyakorlandó kártyák/);
 assert.match(flash,/practiceOnly/);
 assert.match(flash,/onMasterCard\(currentCard\.id\)/);
 assert.match(matching,/Hibátlan kör/);
 assert.match(matching,/setMistakes\(count=>count\+1\)/);
 assert.match(matching,/onCompleted\(newMatched\)/);
 assert.match(quiz,/Villámkvíz \(5\)/);
 assert.match(quiz,/if\(!quickRound\)/);
 assert.match(quiz,/onSaveQuizScore/);
 assert.match(quiz,/return shuffled\.slice\(0, 15\)/);
});
