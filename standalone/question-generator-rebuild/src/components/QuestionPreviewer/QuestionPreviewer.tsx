// سند معتبر را مستقل از نشست تألیف نمایش می‌دهد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { IQuestionPreviewerProps } from './QuestionPreviewer.types';
import { resolve } from '../../editor/direction/layout';
import { validDocument } from '../../models/bridge';
import { messagesContext as MessagesContext } from '../../i18n/messages';
import { DEFAULT_LOCALE, LOCALES } from '../../i18n/i18n.constants';
import { previewContent } from './previewContent';
import { choiceLabel } from '../../models/choices';
import '../ChoiceList/ChoiceList.styles.css';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function QuestionPreviewer({ value, locale = DEFAULT_LOCALE }: IQuestionPreviewerProps) {
  /**
   * Consts
   * __________________________________________________________________________________________________________________________
   */
  const { dir, messages } = LOCALES[locale];
  if (!validDocument(value))
    return (
      <p lang={locale} dir={dir} role="alert">
        {messages.invalid}
      </p>
    );
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const showChoices = value.questionType === 'multipleChoice' && value.choices;
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <MessagesContext.Provider value={messages}>
      <div lang={locale} dir={resolve(value.page, value.content).dir} className="qg-paper qg-preview">
        {previewContent(value.page, value.content)}
        {showChoices && value.choices && (
          <section
            className={'qg-preview-choices ' + value.choices.layout}
            aria-label={messages.choices}
          >
            {value.choices.items.map((item, index) => (
              <div key={item.id} className="qg-preview-choice" data-choice-id={item.id}>
                <span className="qg-choice-label">{choiceLabel(value.choices!.labeling, index)}</span>
                <div>{previewContent(value.page, item.content)}</div>
              </div>
            ))}
          </section>
        )}
      </div>
    </MessagesContext.Provider>
  );
}
