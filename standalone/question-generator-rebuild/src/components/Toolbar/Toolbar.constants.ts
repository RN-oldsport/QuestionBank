// شناسه‌های مستقل از زبان برای انتخاب و تراز

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { AlignRight, AlignCenter, AlignLeft, AlignJustify } from 'lucide';

/**
 * Module Constants
 * __________________________________________________________________________________________________________________________
 */
export const SCOPES = ['page', 'content', 'paragraph', 'phrase'] as const;
export const STYLES = ['text', 'headingStyle', 'subtitleStyle'] as const;
export const ALIGNMENTS = [
  ['right', AlignRight],
  ['center', AlignCenter],
  ['left', AlignLeft],
  ['justify', AlignJustify],
] as const;
export const DEFAULT_COLOR = '#192d46';
export const DEFAULT_FONT = 'Vazirmatn';
export const DEFAULT_SIZE = '18';
