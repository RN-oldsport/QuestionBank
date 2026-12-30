// یک نشست Tiptap با همان فرمان‌های متن، فرمول و چسباندن را می‌سازد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useContext, useEffect, useMemo, useRef } from 'react';
import { useEditor } from '@tiptap/react';
import { closeHistory } from '@tiptap/pm/history';
import type { IAuthoringEditorProps } from './AuthoringEditor.types';
import { getEngine } from '../../editor/units/engine';
import { extensions } from '../../editor/extensions';
import { messagesContext } from '../../i18n/messages';
import { createFormulaLabels } from '../../units/MathUnit/formulaLabels';
import { FORMULA_OPEN_EVENT } from '../../units/MathUnit/MathUnit.constants';
import type { IFormulaRequest } from '../../units/MathUnit/MathUnit.types';
import { EditorSurface } from '../EditorSurface/EditorSurface';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function AuthoringEditor({
  content,
  placeholder,
  ariaLabel,
  className,
  onChange,
  onReady,
  onFocus,
  onFormula,
  handleKeyDown,
  onTransaction,
}: IAuthoringEditorProps) {
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  const decorations = useMemo(() => createFormulaLabels(messages), [messages]);
  const plugins = useMemo(() => extensions(), []);
  const host = useRef<HTMLDivElement>(null);
  const readyRef = useRef(onReady);
  const editor = useEditor({
    extensions: plugins,
    content,
    shouldRerenderOnTransaction: true,
    immediatelyRender: false,
    enableInputRules: false,
    enablePasteRules: false,
    editorProps: {
      decorations,
      attributes: {
        'data-placeholder': placeholder,
        class: 'qg-paper',
        'aria-label': ariaLabel,
        role: 'textbox',
        'aria-multiline': 'true',
        spellcheck: 'false',
      },
      handleDrop: () => true,
      handlePaste(view, event) {
        const data = event.clipboardData;
        if (!data || data.files.length) return true;
        if (
          data.getData('text/html').includes('data-pm-slice') &&
          data.getData('text/html').includes('data-qg-formula')
        )
          return false;
        const text = data.getData('text/plain');
        if (text) {
          const lines = text.split(/\r\n?|\n/);
          const tr = closeHistory(view.state.tr).deleteSelection();
          lines.forEach((line, i) => {
            if (i) tr.split(tr.selection.from);
            if (line) tr.insertText(line);
          });
          view.dispatch(tr.setMeta('paste', true).scrollIntoView());
          view.dispatch(closeHistory(view.state.tr));
        }
        return true;
      },
    },
    onUpdate: ({ editor: current }) => onChange?.(getEngine(current.state).document),
    onFocus: ({ editor: current }) => onFocus?.(current),
    onTransaction: ({ editor: current }) => onTransaction?.(current),
  });
  /**
   * Effects
   * __________________________________________________________________________________________________________________________
   */
  useEffect(() => {
    const node = host.current;
    if (!node || !editor) return;
    const open = (event: Event) => {
      const detail = (event as CustomEvent<IFormulaRequest>).detail;
      onFormula(detail, editor);
    };
    const keys = (event: KeyboardEvent) => {
      if (handleKeyDown?.(event, editor)) event.preventDefault();
    };
    node.addEventListener(FORMULA_OPEN_EVENT, open);
    node.addEventListener('keydown', keys, true);
    return () => {
      node.removeEventListener(FORMULA_OPEN_EVENT, open);
      node.removeEventListener('keydown', keys, true);
    };
  }, [editor, onFormula, handleKeyDown]);
  useEffect(() => {
    readyRef.current = onReady;
  });
  useEffect(() => {
    readyRef.current?.(editor ?? null);
    return () => readyRef.current?.(null);
  }, [editor]);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  if (!editor) return null;
  return (
    <div
      className={className}
      ref={host}
      onPointerDownCapture={() => {
        onFocus?.(editor);
      }}
      onFocusCapture={() => {
        onFocus?.(editor);
      }}
    >
      <EditorSurface editor={editor} />
    </div>
  );
}
