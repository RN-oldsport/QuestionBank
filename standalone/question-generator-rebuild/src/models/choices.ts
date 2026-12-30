// شناسه، برچسب و محتوای خالی گزینه‌ها مستقل از شمارهٔ نمایشی ساخته می‌شود.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { INHERITED_LAYOUT } from '../editor/direction/layout.constants.ts';
import type { IChoice, IChoiceContent, IChoiceGroup, TChoiceLabeling } from './document.types.ts';
import {
  ABJAD_LABELS,
  CHOICE_ID_PREFIX,
  DEFAULT_CHOICE_LABELING,
  DEFAULT_CHOICE_LAYOUT,
  LATIN_LOWER,
  LATIN_UPPER,
  MAX_CHOICES,
  PERSIAN_DIGITS,
} from './choices.constants.ts';

export function emptyChoiceContent(): IChoiceContent {
  return {
    ...INHERITED_LAYOUT,
    paragraphs: [{ ...INHERITED_LAYOUT, style: 'paragraph', units: [] }],
  };
}
export function nextChoiceId(items: readonly IChoice[]): string {
  let max = 0;
  for (const item of items) {
    const match = new RegExp('^' + CHOICE_ID_PREFIX + '(\\d+)$').exec(item.id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return CHOICE_ID_PREFIX + String(max + 1).padStart(2, '0');
}
export function createChoice(items: readonly IChoice[] = []): IChoice {
  return { id: nextChoiceId(items), content: emptyChoiceContent() };
}
export function defaultChoiceGroup(): IChoiceGroup {
  return {
    layout: DEFAULT_CHOICE_LAYOUT,
    labeling: DEFAULT_CHOICE_LABELING,
    items: [createChoice()],
  };
}
function digitsOf(value: number, alphabet: readonly string[]): string {
  return String(value)
    .split('')
    .map((digit) => alphabet[Number(digit)] ?? digit)
    .join('');
}
export function choiceLabel(labeling: TChoiceLabeling, index: number): string {
  const order = index + 1;
  if (labeling === 'persianDigits') return digitsOf(order, PERSIAN_DIGITS);
  if (labeling === 'digits') return String(order);
  if (labeling === 'abjad') return ABJAD_LABELS[index] ?? digitsOf(order, PERSIAN_DIGITS);
  const letters = labeling === 'latinUpper' ? LATIN_UPPER : LATIN_LOWER;
  return letters[index] ?? String(order);
}
export function canAddChoice(count: number, maxChoices = MAX_CHOICES): boolean {
  return count < maxChoices;
}
