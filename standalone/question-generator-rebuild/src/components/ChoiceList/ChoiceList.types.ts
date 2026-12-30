// ورودی فهرست گزینه‌ها و فرمان صفحه‌کلید هر ردیف

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Editor, JSONContent } from '@tiptap/core';
import type { IAuthoringDocument, IChoice, TChoiceLabeling, TChoiceLayout } from '../../models/document.types';
import type { IFormulaRequest } from '../../units/MathUnit/MathUnit.types';

/**
 * Types and Interfaces
 * __________________________________________________________________________________________________________________________
 */
export interface IChoiceListProps {
  items: readonly IChoice[];
  contents: Readonly<Record<string, JSONContent>>;
  layout: TChoiceLayout;
  labeling: TChoiceLabeling;
  canAdd: boolean;
  onChoiceChange: (id: string, document: IAuthoringDocument) => void;
  onReady: (id: string, editor: Editor | null) => void;
  onFocus: (id: string, editor: Editor) => void;
  onTransaction: (editor: Editor) => void;
  onFormula: (request: IFormulaRequest, editor: Editor) => void;
  onAdd: () => void;
  onEnterOrTab: (id: string, editor: Editor) => void;
  onShiftTab: (id: string) => void;
  onBackspaceEmpty: (id: string, editor: Editor) => boolean;
}
export interface IChoiceItemProps {
  id: string;
  label: string;
  content: JSONContent;
  ariaLabel: string;
  placeholder: string;
  onChoiceChange: (id: string, document: IAuthoringDocument) => void;
  onReady: (id: string, editor: Editor | null) => void;
  onFocus: (id: string, editor: Editor) => void;
  onTransaction: (editor: Editor) => void;
  onFormula: (request: IFormulaRequest, editor: Editor) => void;
  onEnterOrTab: (id: string, editor: Editor) => void;
  onShiftTab: (id: string) => void;
  onBackspaceEmpty: (id: string, editor: Editor) => boolean;
}
