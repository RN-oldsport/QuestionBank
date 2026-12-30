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
export interface IQuestionGeneratorProps {
  locale?: TLocale;
  onLocaleChange?: (locale: TLocale) => void;
  initialValue?: IAuthoringDocument;
  onChange?: (doc: IAuthoringDocument) => void;
  inspect?: boolean;
  onNew?: () => void;
}
