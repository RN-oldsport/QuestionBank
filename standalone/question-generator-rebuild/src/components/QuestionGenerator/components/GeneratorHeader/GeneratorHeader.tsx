// عنوان، زبان رابط و فرمان‌های فایل و پیش‌نمایش را نشان می‌دهد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useContext } from 'react';
import { FilePlus, Eye, FolderOpen, Printer, Save } from 'lucide';
import type { IGeneratorHeaderProps } from './GeneratorHeader.types';
import { createAction } from '../../../controls/controls';
import { messagesContext } from '../../../../i18n/messages';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function GeneratorHeader({ locale, onLocaleChange, onNew, onPreview }: IGeneratorHeaderProps) {
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const action = createAction(messages);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <header>
      <div>
        <h1>{messages.heading}</h1>
        <small>{messages.subtitle}</small>
      </div>
      <div className="flex flex-wrap gap-1">
        {onLocaleChange && (
          <select
            aria-label={messages.locale}
            title={messages.locale}
            value={locale}
            onChange={(event) => {
              const next = event.target.value;
              if (next === 'fa' || next === 'en') onLocaleChange(next);
            }}
          >
            <option value="fa" lang="fa">
              {messages.fa}
            </option>
            <option value="en" lang="en">
              {messages.en}
            </option>
          </select>
        )}
        {onNew && action(messages.newQuestion, FilePlus, onNew, true)}
        {action(messages.open, FolderOpen, undefined, true)}
        {action(messages.save, Save, undefined, true)}
        {action(messages.print, Printer, undefined, true)}
        {action(messages.preview, Eye, onPreview, true, undefined, 'primary')}
      </div>
    </header>
  );
}
