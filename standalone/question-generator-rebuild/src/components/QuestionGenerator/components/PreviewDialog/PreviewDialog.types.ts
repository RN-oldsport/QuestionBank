// ورودی پنجرهٔ پیش‌نمایش سند جاری

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { IAuthoringDocument } from '../../../../models/document.types';
import type { TLocale } from '../../../../i18n/i18n.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IPreviewDialogProps {
  open: boolean;
  value: IAuthoringDocument | null;
  locale: TLocale;
  onClose: () => void;
}
