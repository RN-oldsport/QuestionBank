// نشست تألیف، انتخاب، پنجرهٔ فرمول و پیش‌نمایش یک سؤال را مدیریت می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useEditor } from '@tiptap/react';
import { TextSelection } from '@tiptap/pm/state';
import { validFormula } from '../../units/MathUnit/validate';
import { closeHistory } from '@tiptap/pm/history';
import { FilePlus, Eye, FolderOpen, Printer, Save, Network } from 'lucide';
import { DISABLED_SHORTCUTS, WORD_PATTERN } from './QuestionGenerator.constants';
import type { IQuestionGeneratorProps } from './QuestionGenerator.types';
import { validDocument, toDoc } from '../../models/bridge';
import { getEngine } from '../../editor/units/engine';
import { extensions } from '../../editor/extensions';
import { math } from '../../units';
import type { IFormulaRequest } from '../../units/MathUnit/MathUnit.types';
import { Toolbar } from '../Toolbar/Toolbar';
import { createAction } from '../controls/controls';
import { DEFAULT_LOCALE, LOCALES } from '../../i18n/i18n.constants';
import { messagesContext as MessagesContext } from '../../i18n/messages';
import { createFormulaLabels } from '../../units/MathUnit/formulaLabels';
import { QuestionPreviewer } from '../QuestionPreviewer/QuestionPreviewer';
import { EditorSurface } from '../EditorSurface/EditorSurface';
import { StructureViewer } from '../StructureViewer/StructureViewer';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function QuestionGenerator({
  initialValue,
  onChange,
  inspect = false,
  onNew,
  locale = DEFAULT_LOCALE,
  onLocaleChange,
}: IQuestionGeneratorProps) {
  /**
   * Consts
   * __________________________________________________________________________________________________________________________
   */
  const { dir, messages } = LOCALES[locale];
  const action = createAction(messages);
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */
  const [request, open] = useState<IFormulaRequest | null>(null);
  const [panel, toggle] = useState(false);
  const [invalid] = useState(() => initialValue !== undefined && !validDocument(initialValue));
  const [showPreview, show] = useState(false);
  // Initial content is captured once so a later parent echo cannot reload the document.
  const [content] = useState(() =>
    initialValue && validDocument(initialValue)
      ? toDoc(initialValue)
      : { type: 'doc', content: [{ type: 'paragraph' }] },
  );
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const preview = useRef<HTMLDialogElement>(null);
  const plugins = useMemo(() => extensions(open), []);
  const decorations = useMemo(() => createFormulaLabels(messages), [messages]);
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
        'data-placeholder': messages.placeholder,
        class: 'qg-paper',
        'aria-label': messages.paper,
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
    onUpdate: ({ editor: e }) => onChange?.(getEngine(e.state).document),
  });
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const engine = editor ? getEngine(editor.state) : null;
  const rows = engine?.blocks.flatMap((b) => b.rows) ?? [];
  const formulas = rows.filter((row) => row.type === 'MathUnit').length;
  const words = rows.reduce(
    (sum, r) => sum + (r.type === 'TextUnit' ? (r.text.match(WORD_PATTERN)?.length ?? 0) : 0),
    0,
  );
  /**
   * Methods
   * __________________________________________________________________________________________________________________________
   */
  function finish() {
    open(null);
    requestAnimationFrame(() => {
      if (!editor?.isDestroyed) editor?.commands.focus();
    });
  }
  function insert() {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    const n = editor.state.doc.nodeAt(from);
    const text = editor.state.doc.textBetween(from, to);
    open({
      from,
      to,
      latex: n?.type.name === 'formula' && to === from + 1 ? n.attrs.latex : validFormula(text) ? text : '',
    });
  }
  /**
   * Effects
   * __________________________________________________________________________________________________________________________
   */
  useEffect(() => {
    if (showPreview) preview.current?.showModal();
  }, [showPreview]);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  if (invalid)
    return (
      <p role="alert" lang={locale} dir={dir}>
        {messages.invalid}
      </p>
    );
  if (!editor || !engine) return null;
  return (
    <MessagesContext.Provider value={messages}>
      <div
        className="qg"
        lang={locale}
        dir={dir}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && DISABLED_SHORTCUTS.includes(e.key.toLowerCase()))
            e.preventDefault();
        }}
      >
        <header>
          <div>
            <h1>{messages.heading}</h1>
            <small>{messages.subtitle}</small>
          </div>
          <div className="flex flex-wrap gap-1">
            {onLocaleChange && (
              <select
                aria-label={messages.locale}
                title={messages.locale}
                value={locale}
                onChange={(event) => {
                  const next = event.target.value;
                  if (next === 'fa' || next === 'en') onLocaleChange(next);
                }}
              >
                <option value="fa" lang="fa">
                  {messages.fa}
                </option>
                <option value="en" lang="en">
                  {messages.en}
                </option>
              </select>
            )}
            {onNew &&
              action(
                messages.newQuestion,
                FilePlus,
                () => {
                  if (editor.isEmpty || window.confirm(messages.confirmNew)) onNew();
                },
                true,
              )}
            {action(messages.open, FolderOpen, undefined, true)}
            {action(messages.save, Save, undefined, true)}
            {action(messages.print, Printer, undefined, true)}
            {action(messages.preview, Eye, () => show(true), true, undefined, 'primary')}
          </div>
        </header>
        <article>
          <Toolbar editor={editor} formula={insert} />
          <EditorSurface editor={editor} />
          <footer>
            <span>{messages.counts(words, formulas)}</span>
            {inspect && action(messages.structure, Network, () => toggle(!panel), true, panel)}
          </footer>
          {panel && (
            <StructureViewer
              engine={engine}
              close={() => {
                toggle(false);
                editor.commands.focus();
              }}
            />
          )}
        </article>
        <dialog
          className="qg-modal preview"
          ref={preview}
          aria-label={messages.previewTitle}
          onClose={() => {
            show(false);
            editor.commands.focus();
          }}
        >
          <header>
            <h3>{messages.previewTitle}</h3>
            <button type="button" onClick={() => preview.current?.close()}>
              {messages.close}
            </button>
          </header>
          {showPreview && <QuestionPreviewer locale={locale} value={engine.document} />}
        </dialog>
        {request &&
          math.edit(
            { latex: request.latex },
            ({ latex }) => {
              const { state, view } = editor;
              const tr = closeHistory(state.tr)
                .replaceWith(request.from, request.to, state.schema.nodes.formula!.create({ latex }))
                .setMeta('unitCommand', 'toolbar');
              view.dispatch(tr.setSelection(TextSelection.create(tr.doc, request.from + 1)).scrollIntoView());
              view.dispatch(closeHistory(editor.state.tr));
              finish();
            },
            finish,
          )}
      </div>
    </MessagesContext.Provider>
  );
}
