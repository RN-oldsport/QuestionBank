// قرارداد فرمان‌های نوار و دامنهٔ اثر آن‌ها

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Editor } from '@tiptap/core';
import type { SCOPES } from './Toolbar.constants';
import type { TChoiceLabeling, TChoiceLayout, TQuestionType } from '../../models/document.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IToolbarProps {
  editor: Editor;
  formula: () => void;
  questionType: TQuestionType;
  choiceLayout: TChoiceLayout;
  choiceLabeling: TChoiceLabeling;
  onQuestionType: (value: TQuestionType) => void;
  onChoiceLayout: (value: TChoiceLayout) => void;
  onChoiceLabeling: (value: TChoiceLabeling) => void;
}
export type TToolbarScope = (typeof SCOPES)[number];
