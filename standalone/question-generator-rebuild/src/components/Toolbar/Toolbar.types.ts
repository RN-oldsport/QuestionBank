// قرارداد فرمان‌های نوار و دامنهٔ اثر آن‌ها

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Editor } from '@tiptap/core';
import type { SCOPES } from './Toolbar.constants';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IToolbarProps {
  editor: Editor;
  formula: () => void;
}
export type TToolbarScope = (typeof SCOPES)[number];
