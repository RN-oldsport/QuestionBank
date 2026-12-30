// گزینه‌ها را با چیدمان و برچسب جاری نشان می‌دهد و فرمان افزودن را می‌فرستد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useContext } from 'react';
import type { IChoiceListProps } from './ChoiceList.types';
import { ChoiceItem } from './components/ChoiceItem/ChoiceItem';
import { choiceLabel } from '../../models/choices';
import { messagesContext } from '../../i18n/messages';
import './ChoiceList.styles.css';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function ChoiceList({
  items,
  contents,
  layout,
  labeling,
  canAdd,
  onChoiceChange,
  onReady,
  onFocus,
  onTransaction,
  onFormula,
  onAdd,
  onEnterOrTab,
  onShiftTab,
  onBackspaceEmpty,
}: IChoiceListProps) {
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <section className={'qg-choices ' + layout} aria-label={messages.choices}>
      {items.map((item, index) => {
        const content = contents[item.id];
        if (!content) return null;
        return (
          <ChoiceItem
            key={item.id}
            id={item.id}
            label={choiceLabel(labeling, index)}
            content={content}
            ariaLabel={messages.choiceItem(choiceLabel(labeling, index))}
            placeholder={messages.choicePlaceholder}
            onChoiceChange={onChoiceChange}
            onReady={onReady}
            onFocus={onFocus}
            onTransaction={onTransaction}
            onFormula={onFormula}
            onEnterOrTab={onEnterOrTab}
            onShiftTab={onShiftTab}
            onBackspaceEmpty={onBackspaceEmpty}
          />
        );
      })}
      <button type="button" className="qg-choice-add" onClick={onAdd} disabled={!canAdd}>
        {messages.addChoice}
      </button>
    </section>
  );
}
