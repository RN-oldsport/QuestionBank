// پیش‌فرض‌های محلی نوع سؤال، چیدمان، برچسب و سقف تعداد

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { TChoiceLabeling, TChoiceLayout, TQuestionType } from './document.types';

/**
 * Module Constants
 * __________________________________________________________________________________________________________________________
 */
export const QUESTION_TYPES = ['descriptive', 'multipleChoice'] as const satisfies readonly TQuestionType[];
export const CHOICE_LAYOUTS = ['vertical', 'horizontal'] as const satisfies readonly TChoiceLayout[];
export const CHOICE_LABELINGS = [
  'persianDigits',
  'abjad',
  'latinLower',
  'latinUpper',
  'digits',
] as const satisfies readonly TChoiceLabeling[];
export const DEFAULT_QUESTION_TYPE: TQuestionType = 'descriptive';
export const DEFAULT_CHOICE_LAYOUT: TChoiceLayout = 'vertical';
export const DEFAULT_CHOICE_LABELING: TChoiceLabeling = 'abjad';
export const MAX_CHOICES = 26;
export const CHOICE_ID_PREFIX = 'C';
export const PERSIAN_DIGITS = [
  '\u06f0',
  '\u06f1',
  '\u06f2',
  '\u06f3',
  '\u06f4',
  '\u06f5',
  '\u06f6',
  '\u06f7',
  '\u06f8',
  '\u06f9',
] as const;
export const ABJAD_LABELS = [
  '\u0627\u0644\u0641',
  '\u0628',
  '\u062c',
  '\u062f',
  '\u0647',
  '\u0648',
  '\u0632',
  '\u062d',
  '\u0637',
  '\u06cc',
  '\u06a9',
  '\u0644',
  '\u0645',
  '\u0646',
  '\u0633',
  '\u0639',
  '\u0641',
  '\u0635',
  '\u0642',
  '\u0631',
  '\u0634',
  '\u062a',
  '\u062b',
  '\u062e',
  '\u0630',
  '\u0636',
  '\u0638',
  '\u063a',
] as const;
export const LATIN_LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const LATIN_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
