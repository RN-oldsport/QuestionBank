// ورودی سطح تألیف مشترک صورت سؤال و گزینه

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Editor, JSONContent } from '@tiptap/core';
import type { IAuthoringDocument } from '../../models/document.types';
import type { IFormulaRequest } from '../../units/MathUnit/MathUnit.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IAuthoringEditorProps {
  content: JSONContent;
  placeholder: string;
  ariaLabel: string;
  className?: string;
  onChange?: (document: IAuthoringDocument) => void;
  onReady?: (editor: Editor | null) => void;
  onFocus?: (editor: Editor) => void;
  onFormula: (request: IFormulaRequest, editor: Editor) => void;
  handleKeyDown?: (event: KeyboardEvent, editor: Editor) => boolean;
  onTransaction?: (editor: Editor) => void;
}
