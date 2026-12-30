// یک گزینه با برچسب نمایشی و سطح تألیف مستقل

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useState } from 'react';
import type { IChoiceItemProps } from './ChoiceItem.types';
import { AuthoringEditor } from '../../../AuthoringEditor/AuthoringEditor';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function ChoiceItem({
  id,
  label,
  content,
  ariaLabel,
  placeholder,
  onChoiceChange,
  onReady,
  onFocus,
  onTransaction,
  onFormula,
  onEnterOrTab,
  onShiftTab,
  onBackspaceEmpty,
}: IChoiceItemProps) {
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */
  const [initial] = useState(content);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <div className="qg-choice" data-choice-id={id}>
      <span className="qg-choice-label">{label}</span>
      <AuthoringEditor
        content={initial}
        placeholder={placeholder}
        ariaLabel={ariaLabel}
        onChange={(document) => onChoiceChange(id, document)}
        onReady={(editor) => onReady(id, editor)}
        onFocus={(editor) => onFocus(id, editor)}
        onTransaction={onTransaction}
        onFormula={onFormula}
        handleKeyDown={(event, editor) => {
          if (event.isComposing) return false;
          if (event.key === 'Enter' && event.shiftKey) return false;
          if (event.key === 'Tab' && event.shiftKey) {
            event.preventDefault();
            onShiftTab(id);
            return true;
          }
          if (event.key === 'Enter' || event.key === 'Tab') {
            event.preventDefault();
            onEnterOrTab(id, editor);
            return true;
          }
          if (event.key === 'Backspace' && editor.isEmpty) return onBackspaceEmpty(id, editor);
          return false;
        }}
      />
    </div>
  );
}
