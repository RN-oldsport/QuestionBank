// قالب‌های درونی متن را با حفظ مرز منطقی نمایش می‌دهد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { ITextUnitProps } from './TextUnit.types';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function TextUnit({ value }: ITextUnitProps) {
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const dir =
    value.direction === 'auto'
      ? value.language === 'en' ||
        (value.language === 'und' && value.runs.some((r) => /\p{Nd}/u.test(r.text)))
        ? 'ltr'
        : value.language === 'und'
          ? 'inherit'
          : 'rtl'
      : value.direction;
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <span className="qg-run" dir={dir === 'inherit' ? undefined : dir}>
      {value.runs.map(({ text, format: f }, i) => (
        <span
          key={i}
          style={{
            fontWeight: f.bold ? 700 : undefined,
            fontStyle: f.italic ? 'italic' : undefined,
            fontFamily: f.font,
            fontSize: f.size ?? (f.script ? '0.8em' : undefined),
            color: f.color,
            verticalAlign: f.script ?? 'baseline',
            textDecoration: [f.underline ? 'underline' : '', f.strike ? 'line-through' : ''].join(' '),
          }}
        >
          {text}
        </span>
      ))}
    </span>
  );
}
