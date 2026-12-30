// الگوهای تشخیص جهت و زبان متن

/**
 * Module Constants
 * __________________________________________________________________________________________________________________________
 */
export const LATIN_LETTER = /[A-Za-z\u00c0-\u024f\u0370-\u03ff]/;
export const DECIMAL_DIGIT = /\p{Nd}/u;
export const RTL_LETTER = /[\p{Script=Arabic}\p{Script=Hebrew}]/u;
export const ARABIC_LETTER = /[ةىؤإأئ]/u;
