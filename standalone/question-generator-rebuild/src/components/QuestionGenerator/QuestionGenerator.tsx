// نشست تألیف، انتخاب، پنجرهٔ فرمول و پیش‌نمایش یک سؤال را مدیریت می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Editor } from '@tiptap/core';
import { TextSelection } from '@tiptap/pm/state';
import { validFormula } from '../../units/MathUnit/validate';
import { closeHistory } from '@tiptap/pm/history';
import { Network } from 'lucide';
import { DISABLED_SHORTCUTS, WORD_PATTERN } from './QuestionGenerator.constants';
import type { IQuestionGeneratorProps } from './QuestionGenerator.types';
import { validDocument, toDoc, toChoiceDoc } from '../../models/bridge';
import { getEngine } from '../../editor/units/engine';
import { math } from '../../units';
import type { IFormulaRequest } from '../../units/MathUnit/MathUnit.types';
import { Toolbar } from '../Toolbar/Toolbar';
import { createAction } from '../controls/controls';
import { DEFAULT_LOCALE, LOCALES } from '../../i18n/i18n.constants';
import { messagesContext as MessagesContext } from '../../i18n/messages';
import { StructureViewer } from '../StructureViewer/StructureViewer';
import { AuthoringEditor } from '../AuthoringEditor/AuthoringEditor';
import { ChoiceList } from '../ChoiceList/ChoiceList';
import { GeneratorHeader } from './components/GeneratorHeader/GeneratorHeader';
import { PreviewDialog } from './components/PreviewDialog/PreviewDialog';
import { canAddChoice, defaultChoiceGroup } from '../../models/choices';
import { findFocusedEditor, insertChoice, removeChoice } from './choiceSession';
import { DEFAULT_CHOICE_LABELING, DEFAULT_CHOICE_LAYOUT, DEFAULT_QUESTION_TYPE } from '../../models/choices.constants';
import type { IAuthoringDocument, IChoice, TChoiceLabeling, TChoiceLayout, TQuestionType } from '../../models/document.types';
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
  const startPage = useMemo(
    () => initialValue?.page ?? { direction: 'rtl' as const, alignment: 'right' as const },
    [initialValue],
  );
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */
  const [request, open] = useState<(IFormulaRequest & { editor: Editor }) | null>(null);
  const [panel, toggle] = useState(false);
  const [invalid] = useState(() => initialValue !== undefined && !validDocument(initialValue));
  const [showPreview, show] = useState(false);
  const [, setTick] = useState(0);
  const [stemEditor, setStemEditor] = useState<Editor | null>(null);
  const [activeEditor, setActiveEditor] = useState<Editor | null>(null);
  const [questionType, setQuestionType] = useState<TQuestionType>(
    () => initialValue?.questionType ?? DEFAULT_QUESTION_TYPE,
  );
  const [choiceLayout, setChoiceLayout] = useState<TChoiceLayout>(
    () => initialValue?.choices?.layout ?? DEFAULT_CHOICE_LAYOUT,
  );
  const [choiceLabeling, setChoiceLabeling] = useState<TChoiceLabeling>(
    () => initialValue?.choices?.labeling ?? DEFAULT_CHOICE_LABELING,
  );
  const [choices, setChoices] = useState<IChoice[]>(() =>
    initialValue?.choices?.items.length ? [...initialValue.choices.items] : [],
  );
  const [content] = useState(() =>
    initialValue && validDocument(initialValue)
      ? toDoc(initialValue)
      : { type: 'doc', content: [{ type: 'paragraph' }] },
  );
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const stemDoc = useRef<IAuthoringDocument | null>(
    initialValue && validDocument(initialValue) ? initialValue : null,
  );
  const choiceEditors = useRef<Record<string, Editor>>({});
  const pendingFocus = useRef<string | null>(null);
  const focusedEditor = useRef<Editor | null>(null);
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const engine = stemEditor ? getEngine(stemEditor.state) : null;
  const rows = engine?.blocks.flatMap((b) => b.rows) ?? [];
  const formulas = rows.filter((row) => row.type === 'MathUnit').length;
  const words = rows.reduce(
    (sum, r) => sum + (r.type === 'TextUnit' ? (r.text.match(WORD_PATTERN)?.length ?? 0) : 0),
    0,
  );
  const toolbarEditor = activeEditor ?? stemEditor;
  const choiceJson = useMemo(() => {
    const next: Record<string, ReturnType<typeof toChoiceDoc>> = {};
    for (const item of choices) next[item.id] = toChoiceDoc(item.content, startPage);
    return next;
  }, [choices, startPage]);
  const previewValue: IAuthoringDocument | null = engine
    ? {
        page: engine.document.page,
        content: engine.document.content,
        questionType,
        ...(choices.length
          ? { choices: { layout: choiceLayout, labeling: choiceLabeling, items: choices } }
          : {}),
      }
    : null;
  /**
   * Methods
   * __________________________________________________________________________________________________________________________
   */
  function emit(next?: {
    type?: TQuestionType;
    layout?: TChoiceLayout;
    labeling?: TChoiceLabeling;
    items?: IChoice[];
    stem?: IAuthoringDocument;
  }) {
    const stem = next?.stem ?? stemDoc.current ?? engine?.document;
    if (!stem) return;
    const items = next?.items ?? choices;
    onChange?.({
      page: stem.page,
      content: stem.content,
      questionType: next?.type ?? questionType,
      ...(items.length
        ? {
            choices: {
              layout: next?.layout ?? choiceLayout,
              labeling: next?.labeling ?? choiceLabeling,
              items,
            },
          }
        : {}),
    });
  }
  function finish() {
    const editor = request?.editor;
    open(null);
    requestAnimationFrame(() => {
      if (editor && !editor.isDestroyed) editor.commands.focus();
    });
  }
  function remember(editor: Editor) {
    focusedEditor.current = editor;
    setActiveEditor(editor);
  }
  function insert() {
    const editor = findFocusedEditor(stemEditor, choiceEditors.current, focusedEditor.current ?? toolbarEditor);
    if (!editor) return;
    const { from, to } = editor.state.selection;
    const n = editor.state.doc.nodeAt(from);
    const text = editor.state.doc.textBetween(from, to);
    open({
      editor,
      from,
      to,
      latex: n?.type.name === 'formula' && to === from + 1 ? n.attrs.latex : validFormula(text) ? text : '',
    });
  }
  function focusChoice(id: string) {
    pendingFocus.current = id;
    const editor = choiceEditors.current[id];
    if (editor && !editor.isDestroyed) {
      editor.commands.focus('end');
      pendingFocus.current = null;
    }
  }
  function addChoice(afterId?: string, current = choices) {
    const items = insertChoice(current, afterId);
    if (!items) return current;
    const created = items.find((item) => !current.some((prev) => prev.id === item.id));
    if (!created) return current;
    setChoices(items);
    pendingFocus.current = created.id;
    emit({ items });
    return items;
  }
  /**
   * Effects
   * __________________________________________________________________________________________________________________________
   */
  useEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    const editor = choiceEditors.current[id];
    if (editor && !editor.isDestroyed) {
      editor.commands.focus('end');
      pendingFocus.current = null;
    }
  }, [choices, choiceJson]);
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
        {stemEditor && engine && toolbarEditor && (
          <GeneratorHeader
            locale={locale}
            {...(onLocaleChange ? { onLocaleChange } : {})}
            {...(onNew
              ? {
                  onNew: () => {
                    if ((stemEditor.isEmpty && !choices.length) || window.confirm(messages.confirmNew))
                      onNew();
                  },
                }
              : {})}
            onPreview={() => show(true)}
          />
        )}
        <article>
          {toolbarEditor && (
            <Toolbar
              editor={toolbarEditor}
              formula={insert}
              questionType={questionType}
              choiceLayout={choiceLayout}
              choiceLabeling={choiceLabeling}
              onQuestionType={(value) => {
                setQuestionType(value);
                if (value === 'multipleChoice') {
                  const items = choices.length ? choices : addChoice(undefined, []);
                  if (!choices.length) {
                    const group = defaultChoiceGroup();
                    setChoiceLayout(group.layout);
                    setChoiceLabeling(group.labeling);
                  }
                  emit({ type: value, items });
                  pendingFocus.current = items[0]?.id ?? null;
                } else {
                  emit({ type: value });
                  if (stemEditor) remember(stemEditor);
                  stemEditor?.commands.focus();
                }
              }}
              onChoiceLayout={(value) => {
                setChoiceLayout(value);
                emit({ layout: value });
              }}
              onChoiceLabeling={(value) => {
                setChoiceLabeling(value);
                emit({ labeling: value });
              }}
            />
          )}
          <AuthoringEditor
            content={content}
            placeholder={messages.placeholder}
            ariaLabel={messages.paper}
            {...(questionType === 'multipleChoice' ? { className: 'qg-stem' } : {})}
            onReady={(editor) => {
              setStemEditor(editor);
              if (editor) {
                setActiveEditor((current) => current ?? editor);
                focusedEditor.current ??= editor;
              }
            }}
            onFocus={remember}
            onTransaction={() => setTick((tick) => tick + 1)}
            onFormula={(next, editor) => open({ ...next, editor })}
            onChange={(document) => {
              stemDoc.current = document;
              emit({ stem: document });
            }}
          />
          {questionType === 'multipleChoice' && stemEditor && (
            <ChoiceList
              items={choices}
              contents={choiceJson}
              layout={choiceLayout}
              labeling={choiceLabeling}
              canAdd={canAddChoice(choices.length)}
              onChoiceChange={(id, document) => {
                setChoices((current) => {
                  const items = current.map((item) =>
                    item.id === id ? { ...item, content: document.content } : item,
                  );
                  emit({ items });
                  return items;
                });
              }}
              onReady={(id, editor) => {
                if (editor) {
                  choiceEditors.current[id] = editor;
                  if (pendingFocus.current === id) {
                    editor.commands.focus('end');
                    pendingFocus.current = null;
                  }
                } else delete choiceEditors.current[id];
              }}
              onFocus={(_id, editor) => remember(editor)}
              onTransaction={() => setTick((tick) => tick + 1)}
              onFormula={(next, editor) => open({ ...next, editor })}
              onAdd={() => addChoice()}
              onEnterOrTab={(id, editor) => {
                if (editor.isEmpty) {
                  stemEditor.commands.focus('end');
                  remember(stemEditor);
                  return;
                }
                const following = choices[choices.findIndex((item) => item.id === id) + 1];
                if (following) focusChoice(following.id);
                else addChoice(id);
              }}
              onShiftTab={(id) => {
                const previous = choices[choices.findIndex((item) => item.id === id) - 1];
                if (previous) focusChoice(previous.id);
                else {
                  stemEditor.commands.focus('end');
                  remember(stemEditor);
                }
              }}
              onBackspaceEmpty={(id, editor) => {
                if (!editor.isEmpty || choices.length < 2) return true;
                const index = choices.findIndex((item) => item.id === id);
                const previous = choices[index - 1] ?? choices[index + 1];
                const items = removeChoice(choices, id);
                setChoices(items);
                emit({ items });
                if (previous) focusChoice(previous.id);
                return true;
              }}
            />
          )}
          {stemEditor && engine && (
            <footer>
              <span>{messages.counts(words, formulas)}</span>
              {inspect && action(messages.structure, Network, () => toggle(!panel), true, panel)}
            </footer>
          )}
          {panel && engine && stemEditor && (
            <StructureViewer
              engine={engine}
              close={() => {
                toggle(false);
                stemEditor.commands.focus();
              }}
            />
          )}
        </article>
        {stemEditor && toolbarEditor && (
          <PreviewDialog
            open={showPreview}
            value={previewValue}
            locale={locale}
            onClose={() => {
              show(false);
              toolbarEditor.commands.focus();
            }}
          />
        )}
        {request &&
          math.edit(
            { latex: request.latex },
            ({ latex }) => {
              const { state, view } = request.editor;
              const tr = closeHistory(state.tr)
                .replaceWith(request.from, request.to, state.schema.nodes.formula!.create({ latex }))
                .setMeta('unitCommand', 'toolbar');
              view.dispatch(tr.setSelection(TextSelection.create(tr.doc, request.from + 1)).scrollIntoView());
              view.dispatch(closeHistory(request.editor.state.tr));
              finish();
            },
            finish,
          )}
      </div>
    </MessagesContext.Provider>
  );
}
