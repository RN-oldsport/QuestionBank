// فرمول خالی، پیوند و فرمان‌های غیرمجاز را رد می‌کند.

import { MAX_FORMULA_LENGTH } from './MathUnit.constants.ts';
export const validFormula = (v: unknown): v is string =>
  typeof v === 'string' &&
  !!v.trim() &&
  v.length <= MAX_FORMULA_LENGTH &&
  !/\\(?:href|url|html\w*|class|style|include\w*|css\w*|def|newcommand|require|unicode|placeholder)\b/i.test(
    v,
  );
