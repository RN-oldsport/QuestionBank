// ورودی سربرگ نشست تألیف

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { TLocale } from '../../../../i18n/i18n.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IGeneratorHeaderProps {
  locale: TLocale;
  onLocaleChange?: (locale: TLocale) => void;
  onNew?: () => void;
  onPreview: () => void;
}
