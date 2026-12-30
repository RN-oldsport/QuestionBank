// جهت و تراز مؤثر را جداگانه از زنجیرهٔ والدها می‌خواند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { ILayout, TDirection, TAlign } from '../../models/document.types.ts';

import { INHERITED_LAYOUT } from './layout.constants.ts';
export const isLayout = (v: unknown): v is ILayout =>
  !!v &&
  typeof v === 'object' &&
  'direction' in v &&
  'alignment' in v &&
  ['rtl', 'ltr', 'auto', 'inherit'].includes(typeof v.direction === 'string' ? v.direction : '') &&
  ['left', 'right', 'center', 'justify', 'inherit'].includes(
    typeof v.alignment === 'string' ? v.alignment : '',
  );
export function layout(raw: unknown): ILayout {
  return isLayout(raw) ? { direction: raw.direction, alignment: raw.alignment } : INHERITED_LAYOUT;
}
export function resolve(...chain: ILayout[]) {
  let dir: TDirection = 'rtl';
  let align: Exclude<TAlign, 'inherit'> = 'right';
  for (const layer of chain) {
    if (layer.direction === 'ltr' || layer.direction === 'rtl') dir = layer.direction;
    if (layer.alignment !== 'inherit') align = layer.alignment;
  }
  return { dir, align };
}

/**
 * Exports
 * __________________________________________________________________________________________________________________________
 */
export { DEFAULT_LAYOUT as defaults, INHERITED_LAYOUT as inherited } from './layout.constants.ts';
