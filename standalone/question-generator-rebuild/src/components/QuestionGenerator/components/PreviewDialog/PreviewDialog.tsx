// پیش‌نمایش سند جاری را در پنجرهٔ جدا از نشست تألیف نشان می‌دهد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useContext, useEffect, useRef } from 'react';
import type { IPreviewDialogProps } from './PreviewDialog.types';
import { messagesContext } from '../../../../i18n/messages';
import { QuestionPreviewer } from '../../../QuestionPreviewer/QuestionPreviewer';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function PreviewDialog({ open, value, locale, onClose }: IPreviewDialogProps) {
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  const preview = useRef<HTMLDialogElement>(null);
  /**
   * Effects
   * __________________________________________________________________________________________________________________________
   */
  useEffect(() => {
    if (open) preview.current?.showModal();
  }, [open]);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <dialog className="qg-modal preview" ref={preview} aria-label={messages.previewTitle} onClose={onClose}>
      <header>
        <h3>{messages.previewTitle}</h3>
        <button type="button" onClick={() => preview.current?.close()}>
          {messages.close}
        </button>
      </header>
      {open && value && <QuestionPreviewer locale={locale} value={value} />}
    </dialog>
  );
}
