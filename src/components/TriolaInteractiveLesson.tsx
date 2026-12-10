import React from 'react';
import { RhythmLessonTemplate } from './RhythmLessonTemplate';
import { TRIOLA_LESSON } from '../data/triolaLesson';

export const TriolaInteractiveLesson: React.FC<{onOpenQuiz:()=>void}> = ({onOpenQuiz}) =>
  <RhythmLessonTemplate lesson={TRIOLA_LESSON} onOpenQuiz={onOpenQuiz}/>;
