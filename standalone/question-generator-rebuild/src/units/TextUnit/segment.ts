// بازه‌های منطقی متن را مستقل از ترتیب دیداری محاسبه می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { TDirection, TSetting } from '../../models/document.types.ts';

import { LATIN_LETTER, DECIMAL_DIGIT, RTL_LETTER, ARABIC_LETTER } from './segment.constants.ts';
import type { ITextPiece } from './segment.types';
function strong(char: string) {
  if (DECIMAL_DIGIT.test(char) || LATIN_LETTER.test(char)) return 'ltr';
  // Shared Arabic-script letters count as RTL; Persian and Arabic stay one script run.
  if (RTL_LETTER.test(char) && /\p{L}/u.test(char)) return 'rtl';
  return null;
}
export function segment(text: string, parent: TDirection, manual: TSetting = 'auto'): ITextPiece[] {
  const parts: ITextPiece[] = [];
  const push = (from: number, to: number, dir: TDirection) => {
    if (from >= to) return;
    const s = text.slice(from, to);
    const lang = LATIN_LETTER.test(s)
      ? 'en'
      : /\p{L}/u.test(s)
        ? ARABIC_LETTER.test(s)
          ? 'ar'
          : 'fa'
        : 'und';
    parts.push({
      text: s,
      from,
      to,
      dir,
      lang,
      pending: lang === 'und' && !DECIMAL_DIGIT.test(s) && /[-+−./(]$/u.test(s),
    });
  };
  if (manual !== 'auto') {
    push(0, text.length, manual === 'inherit' ? parent : manual);
    return parts;
  }
  let dir: TDirection | null = null;
  let start = 0,
    end = 0,
    i = 0;
  for (const char of text) {
    const next = strong(char);
    if (next && dir && next !== dir) {
      const gap = text.slice(end, i);
      // Keep signs and opening brackets with the following expression.
      const boundary =
        next === 'ltr'
          ? i - (gap.match(/[+\-−([{]*$/u)?.[0].length ?? 0)
          : end + (gap.match(/^[)\]}%°٪]*/u)?.[0].length ?? 0);
      push(start, boundary, dir);
      start = boundary;
    }
    i += char.length;
    if (next) {
      dir = next;
      end = i;
    } else if (/[\p{M}\u200c\u200d]/u.test(char)) end = i;
  }
  if (dir === 'ltr' && parent === 'rtl' && end < text.length) {
    const tail = text.slice(end);
    const keep = tail.match(/^[)\]}%°٪]*/u)?.[0].length ?? 0;
    if (/[.?!،؛؟]$/u.test(tail) || /\s$/u.test(tail)) {
      push(start, end + keep, 'ltr');
      start = end + keep;
      dir = parent;
    }
  }
  if (dir === 'rtl' && end < text.length && /[+\-−]$/.test(text)) {
    push(start, text.length - 1, dir);
    start = text.length - 1;
  }
  push(start, text.length, dir ?? parent);
  return parts;
}
