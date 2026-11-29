import test from 'node:test';
import assert from 'node:assert/strict';
import { PEDAGOGY_UNITS, PEDAGOGY_SOURCE } from '../src/data/musicPedagogy';
import { DEEP_PEDAGOGY_LESSONS } from '../src/data/musicPedagogyDeep';
import { ADVANCED_PEDAGOGY_UNITS } from '../src/data/musicPedagogyAdvanced';
import { PEDAGOGY_FLASHCARDS, PEDAGOGY_MATCHING, PEDAGOGY_QUIZZES } from '../src/data/musicPedagogyExercises';
import { FLASHCARDS_DATA, MATCHING_PAIRS, QUIZ_QUESTIONS } from '../src/data/musicData';

test('pedagogy course covers 17 sourced teaching-methodology units', () => {
 assert.equal(PEDAGOGY_UNITS.length,17);
 assert.equal(new Set(PEDAGOGY_UNITS.map(x=>x.id)).size,17);
 assert.equal(PEDAGOGY_SOURCE.isbn,'978-615-5621-66-6');
 assert.ok(PEDAGOGY_SOURCE.originalUrl.startsWith('https://publikacio.uni-eszterhazy.hu/'));
 for(const unit of PEDAGOGY_UNITS){
  assert.ok(unit.page && unit.goal && unit.title);
  assert.ok(unit.sections.length >=2);
  assert.ok(unit.sections.every(section=>section.text.length>=130));
  assert.ok(unit.seminar.length>=2);
  assert.ok(unit.reflection.length>=1);
 }
 assert.ok(PEDAGOGY_UNITS.some(x=>x.title.includes('Kodály')));
 assert.ok(PEDAGOGY_UNITS.some(x=>x.title.includes('Daltanítás')));
 assert.ok(PEDAGOGY_UNITS.some(x=>x.title.includes('Ritmikai')));
 assert.ok(PEDAGOGY_UNITS.some(x=>x.title.includes('zenehallgatás')));
});

test('new expanded pedagogy lessons cover every course topic and original figure sources',()=>{
 assert.equal(DEEP_PEDAGOGY_LESSONS.length,PEDAGOGY_UNITS.length);
 assert.deepEqual([...new Set(DEEP_PEDAGOGY_LESSONS.map(x=>x.unitId))].sort(),PEDAGOGY_UNITS.map(x=>x.id).sort());
 for(const deep of DEEP_PEDAGOGY_LESSONS){
  assert.ok(deep.explanation.length>=2);
  assert.ok(deep.explanation.every(p=>p.length>120));
  assert.ok(deep.lessonPlan.length>=5);
  assert.ok(deep.pitfalls.length>=2);
 }
 assert.equal(DEEP_PEDAGOGY_LESSONS.filter(x=>x.figure).length,4);
 for(const fig of DEEP_PEDAGOGY_LESSONS.map(x=>x.figure).filter(x=>x!==undefined)){
  assert.ok(fig.file.endsWith('.png'));
  assert.equal(fig.pdfPage,fig.printPage,'Published PDF viewer page number matches its printed page number');
 }
});
test('all 17 pedagogy subchapters have original, substantial microteaching and source-linked guidance',()=>{
 assert.equal(ADVANCED_PEDAGOGY_UNITS.length,17);
 assert.deepEqual(ADVANCED_PEDAGOGY_UNITS.map(x=>x.unitId).sort(),
   PEDAGOGY_UNITS.map(x=>x.id).sort());
 for(const lesson of ADVANCED_PEDAGOGY_UNITS){
  const unit=PEDAGOGY_UNITS.find(x=>x.id===lesson.unitId);
  assert.ok(unit,lesson.unitId+' must correspond to an original chapter');
  assert.equal(lesson.interpretation.length,2);
  assert.ok(lesson.interpretation.every(p=>p.length>160),lesson.unitId+' substantial explanation');
  assert.ok(lesson.classroom.objective.length>32);
  assert.ok(lesson.classroom.steps.length===4,'four observable phases for '+lesson.unitId);
  assert.ok(lesson.classroom.steps.every(step=>
    step.phase && step.action.length>35 && step.evidence.length>35));
  assert.ok(lesson.classroom.differentiation.length>=2);
  assert.ok(lesson.classroom.assessment.length>=2);
  assert.ok(lesson.researchConnection.includes(unit!.page.split('–')[0]),
    lesson.unitId+' keeps book page reference');
  assert.ok(!lesson.interpretation.join(' ').includes('© Kelemen'),
    'text is independently written rather than quoted');
  if(lesson.visual) {
   assert.match(lesson.visual.file,/^pedagogia-[a-z-]+\.svg$/);
   assert.ok(lesson.visual.caption.includes('Saját') || lesson.visual.caption.includes('saját'));
  }
 }
 assert.equal(new Set(ADVANCED_PEDAGOGY_UNITS.flatMap(x=>x.visual?[x.visual.file]:[])).size,3);
});

test('pedagogy practice contains unique and valid questions with variable correct positions',()=>{
 assert.equal(PEDAGOGY_FLASHCARDS.length,34);
 assert.equal(PEDAGOGY_MATCHING.length,26);
 assert.equal(PEDAGOGY_QUIZZES.length,28);
 for(const bank of [FLASHCARDS_DATA,MATCHING_PAIRS,QUIZ_QUESTIONS]) assert.equal(new Set(bank.map(x=>x.id)).size,bank.length);
 for(const question of PEDAGOGY_QUIZZES){
  assert.equal(question.chapterId,'pedagogia');
  assert.equal(question.options.length,4);
  assert.equal(new Set(question.options).size,4);
  assert.ok(question.options[question.correctIndex].length>5);
  assert.ok(question.explanation.length>20);
 }
 assert.deepEqual([...new Set(PEDAGOGY_QUIZZES.map(x=>x.correctIndex))].sort(),[0,1,2,3]);
});
