// زبان پیش‌فرض و منابع محلی هر زبان

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { FA } from './fa.ts';
import { EN } from './en.ts';
import type { TLocale, TMessages } from './i18n.types';

/**
 * Module Constants
 * __________________________________________________________________________________________________________________________
 */
export const DEFAULT_LOCALE: TLocale = 'fa';
export const LOCALES = {
  fa: { dir: 'rtl', messages: FA },
  en: { dir: 'ltr', messages: EN },
} as const satisfies Record<TLocale, { dir: 'rtl' | 'ltr'; messages: TMessages }>;
