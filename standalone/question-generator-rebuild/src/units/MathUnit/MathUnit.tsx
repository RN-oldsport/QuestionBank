// نمایش مستقل مقدار فرمول بدون دسترسی به نشست تایپ
/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useContext, useRef, useEffect } from 'react';
import { messagesContext } from '../../i18n/messages';
import { renderFormula } from './field';
import type { TMathUnitProps } from './MathUnit.types';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function MathUnit({ latex }: TMathUnitProps) {
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  const ref = useRef<HTMLSpanElement>(null);
  /**
   * Effects
   * __________________________________________________________________________________________________________________________
   */
  useEffect(() => {
    if (ref.current) renderFormula(ref.current, latex);
  }, [latex]);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return <span className="qg-expression" ref={ref} aria-label={messages.formulaLabel(latex)} />;
}
