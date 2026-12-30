// پیش‌فرض‌های محلی و فهرست مجاز قالب‌بندی

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { ILayout } from '../../models/document.types';

/**
 * Module Constants
 * __________________________________________________________________________________________________________________________
 */
export const INHERITED_LAYOUT: ILayout = { direction: 'inherit', alignment: 'inherit' };
export const DEFAULT_LAYOUT: ILayout = { direction: 'rtl', alignment: 'right' };
export const FONT_FAMILIES: readonly string[] = [
  'Vazirmatn',
  'Tahoma',
  'Arial',
  'Times New Roman',
  'B Nazanin',
  'Shabnam',
];
export const FONT_SIZES: readonly number[] = [12, 14, 16, 18, 20, 24, 28, 32, 40];
