// سند معتبر را مستقل از نشست تألیف نمایش می‌دهد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { Fragment, type ReactNode } from 'react';
import type { IQuestionPreviewerProps } from './QuestionPreviewer.types';
import { resolve } from '../../editor/direction/layout';
import { units } from '../../units';
import { validDocument } from '../../models/bridge';
import { messagesContext as MessagesContext } from '../../i18n/messages';
import { DEFAULT_LOCALE, LOCALES } from '../../i18n/i18n.constants';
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
  const result: ReactNode[] = [];
  let items: ReactNode[] = [];
  value.content.paragraphs.forEach((p, i) => {
    const { dir, align } = resolve(value.page, value.content, p);
    const Tag = p.style === 'heading' ? 'h2' : p.style === 'subtitle' ? 'h3' : 'p';
    const line = (
      <Tag key={i} dir={dir} style={{ textAlign: align }}>
        {p.units.length ? (
          p.units.map((u, j) =>
            u.type === 'softBreak' ? (
              <br key={j} />
            ) : (
              <Fragment key={j}>{units.get(u.type, u.value).preview(u.value)}</Fragment>
            ),
          )
        ) : (
          <br />
        )}
      </Tag>
    );
    if (p.style === 'bullet' || p.style === 'ordered') {
      const List = p.style === 'bullet' ? 'ul' : 'ol';
      items.push(
        <li key={i} dir={dir}>
          {line}
        </li>,
      );
      if (value.content.paragraphs[i + 1]?.style !== p.style) {
        result.push(<List key={i}>{items}</List>);
        items = [];
      }
    } else result.push(line);
  });
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <MessagesContext.Provider value={messages}>
      <div lang={locale} dir={resolve(value.page, value.content).dir} className="qg-paper qg-preview">
        {result}
      </div>
    </MessagesContext.Provider>
  );
}
