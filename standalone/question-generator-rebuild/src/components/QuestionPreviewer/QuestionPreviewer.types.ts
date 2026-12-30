// ورودی‌های عمومی جزء و زبان رابط میزبان

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { IAuthoringDocument } from '../../models/document.types';
import type { TLocale } from '../../i18n/i18n.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IQuestionPreviewerProps {
  locale?: TLocale;
  value: IAuthoringDocument;
}
