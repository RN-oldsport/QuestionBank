// پیام‌های هر نمونه از طریق درخت همان جزء به فرزندان می‌رسند.
/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { createContext } from 'react';
import { DEFAULT_LOCALE, LOCALES } from './i18n.constants';
import type { TMessages } from './i18n.types';

export const messagesContext = createContext<TMessages>(LOCALES[DEFAULT_LOCALE].messages);
