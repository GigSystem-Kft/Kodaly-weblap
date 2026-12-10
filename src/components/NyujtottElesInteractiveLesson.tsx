import React from 'react';
import { RhythmLessonTemplate } from './RhythmLessonTemplate';
import { NYUJOTT_ELES_LESSON } from '../data/nyujtottElesLesson';

export const NyujtottElesInteractiveLesson: React.FC<{onOpenQuiz:()=>void}> = ({onOpenQuiz}) =>
  <RhythmLessonTemplate lesson={NYUJOTT_ELES_LESSON} onOpenQuiz={onOpenQuiz}/>;
