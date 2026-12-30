// فرمان‌های قالب‌بندی، جهت و درج را روی انتخاب فعلی اجرا می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useState, useContext } from 'react';
import { messagesContext } from '../../i18n/messages';
import { SCOPES, STYLES, ALIGNMENTS, DEFAULT_COLOR, DEFAULT_FONT, DEFAULT_SIZE } from './Toolbar.constants';
import { CHOICE_LABELINGS, CHOICE_LAYOUTS, QUESTION_TYPES } from '../../models/choices.constants';
import type { IToolbarProps, TToolbarScope } from './Toolbar.types';
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  RemoveFormatting,
  List,
  ListOrdered,
  ArrowLeft,
  ArrowRight,
  Languages,
  Sigma,
  Table,
  TableProperties,
  FlaskConical,
  CircuitBoard,
  Image,
} from 'lucide';
import { createAction, menu } from '../controls/controls';
import { getEngine } from '../../editor/units/engine';
import { FONT_FAMILIES, FONT_SIZES } from '../../editor/direction/layout.constants';
import { layout } from '../../editor/direction/layout';
import type { ILayout } from '../../models/document.types';
import { closeHistory } from '@tiptap/pm/history';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function Toolbar({
  editor: e,
  formula,
  questionType,
  choiceLayout,
  choiceLabeling,
  onQuestionType,
  onChoiceLayout,
  onChoiceLabeling,
}: IToolbarProps) {
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */
  const [scope, setScope] = useState<TToolbarScope>('paragraph');
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const action = createAction(messages);
  const { state, view } = e;
  const { selection: s, doc } = state;
  const { blocks, selection } = getEngine(state);
  const block = blocks[selection.index]!;
  const active = block.rows.find((r) => r.id === selection.activeId);
  const selected = blocks.flatMap((b) => b.rows.filter((r) => selection.selected.includes(r.id)));
  const hasMath = !s.empty && selected.some((r) => r.type === 'MathUnit');
  const canInsert =
    s.empty ||
    (selection.index === selection.anchorIndex &&
      (selected.every((r) => r.type === 'TextUnit') || (hasMath && selected.length === 1)));
  const local = scope === 'phrase';
  const attr = scope === 'page' ? 'page' : scope === 'content' ? 'contentLayout' : null;
  const current = attr ? layout(doc.attrs[attr]) : block.paragraph;
  const chain = () => e.chain().focus();
  const f = e.getAttributes('textStyle');
  const dir = local ? (active?.source === 'manual' ? active.dir : null) : current.direction;
  const usable =
    !local ||
    (!hasMath &&
      (!s.empty
        ? blocks.some((b) => b.rows.some((r) => r.type === 'TextUnit' && selection.selected.includes(r.id)))
        : active?.type === 'TextUnit'));
  const align = local ? block.align : attr ? current.alignment : block.align;
  const style = e.isActive('heading', { level: 2 })
    ? 'headingStyle'
    : e.isActive('heading')
      ? 'subtitleStyle'
      : 'text';
  /**
   * Methods
   * __________________________________________________________________________________________________________________________
   */
  function apply(change: Partial<ILayout>) {
    const tr = closeHistory(state.tr);
    if (local && change.direction) {
      const from = s.empty && active ? block.start + active.from : s.from;
      const to = s.empty && active ? block.start + active.to : s.to;
      const mark = state.schema.marks.localDirection!;
      tr.removeMark(from, to, mark);
      if (change.direction !== 'auto')
        doc.nodesBetween(from, to, (n, p) => {
          if (n.isText)
            tr.addMark(
              Math.max(from, p),
              Math.min(to, p + n.nodeSize),
              mark.create({ dir: change.direction }),
            );
        });
    } else if (attr) tr.setDocAttribute(attr, { ...current, ...change });
    else
      for (const b of blocks) {
        if (b.start <= s.to && b.start + b.node.content.size >= s.from)
          tr.setNodeMarkup(b.start - 1, undefined, { ...b.node.attrs, ...change });
      }
    view.dispatch(tr);
    view.dispatch(closeHistory(e.state.tr));
    e.commands.focus();
  }
  function pressed(mark: string): boolean | 'mixed' {
    if (e.isActive(mark)) return true;
    return !s.empty && doc.rangeHasMark(s.from, s.to, state.schema.marks[mark]!) ? 'mixed' : false;
  }
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <>
      <nav aria-label={messages.questionType}>
        <div>
          {menu(messages.questionType, QUESTION_TYPES, questionType, onQuestionType, (key) => messages[key])}
          {questionType === 'multipleChoice' && (
            <>
              {menu(messages.choiceLayout, CHOICE_LAYOUTS, choiceLayout, onChoiceLayout, (key) => messages[key])}
              {menu(
                messages.choiceLabeling,
                CHOICE_LABELINGS,
                choiceLabeling,
                onChoiceLabeling,
                (key) => messages[key],
              )}
            </>
          )}
        </div>
      </nav>
      <nav aria-label={messages.formatting}>
        <div>
          {action(messages.undo, Undo2, e.can().undo() ? () => chain().undo().run() : undefined)}
          {action(messages.redo, Redo2, e.can().redo() ? () => chain().redo().run() : undefined)}
        </div>
        <fieldset disabled={hasMath}>
          {menu(
            messages.style,
            STYLES,
            style,
            (v) =>
              v === 'text'
                ? chain().setParagraph().run()
                : chain()
                    .setHeading({ level: v === 'headingStyle' ? 2 : 3 })
                    .run(),
            (key) => messages[key],
          )}
          {menu(messages.font, FONT_FAMILIES, f.fontFamily ?? DEFAULT_FONT, (v) =>
            chain().setFontFamily(v).run(),
          )}
          {menu(
            messages.size,
            FONT_SIZES,
            f.fontSize?.replace('px', '') ?? DEFAULT_SIZE,
            (v) =>
              chain()
                .setFontSize(v + 'px')
                .run(),
            messages.number,
          )}
        </fieldset>
        <fieldset disabled={hasMath}>
          {action(messages.bold, Bold, () => chain().toggleBold().run(), false, pressed('bold'))}
          {action(messages.italic, Italic, () => chain().toggleItalic().run(), false, pressed('italic'))}
          {action(
            messages.underline,
            Underline,
            () => chain().toggleUnderline().run(),
            false,
            pressed('underline'),
          )}
          {action(
            messages.strike,
            Strikethrough,
            () => chain().toggleStrike().run(),
            false,
            pressed('strike'),
          )}
          {action(
            messages.subscript,
            Subscript,
            () => chain().unsetSuperscript().toggleSubscript().run(),
            false,
            pressed('subscript'),
          )}
          {action(
            messages.superscript,
            Superscript,
            () => chain().unsetSubscript().toggleSuperscript().run(),
            false,
            pressed('superscript'),
          )}
          <input
            aria-label={messages.color}
            title={messages.color}
            type="color"
            value={f.color?.startsWith('#') ? f.color : DEFAULT_COLOR}
            onChange={(ev) => chain().setColor(ev.target.value).run()}
          />
          {action(messages.clear, RemoveFormatting, () =>
            chain()
              .unsetBold()
              .unsetItalic()
              .unsetUnderline()
              .unsetStrike()
              .unsetSubscript()
              .unsetSuperscript()
              .unsetMark('textStyle')
              .run(),
          )}
        </fieldset>
        <div>
          {ALIGNMENTS.map(([alignment, img]) =>
            action(
              messages[alignment],
              img,
              () => apply({ alignment }),
              false,
              align === alignment,
              '',
              alignment,
            ),
          )}
          {action(
            messages.bullet,
            List,
            () => chain().toggleBulletList().run(),
            false,
            e.isActive('bulletList'),
          )}
          {action(
            messages.ordered,
            ListOrdered,
            () => chain().toggleOrderedList().run(),
            false,
            e.isActive('orderedList'),
          )}
        </div>
      </nav>
      <nav aria-label={messages.insert}>
        <div>
          {menu(messages.scope, SCOPES, scope, setScope, (key) => messages[key])}
          {action(
            messages.rtl,
            ArrowLeft,
            usable ? () => apply({ direction: 'rtl' }) : undefined,
            true,
            dir === 'rtl',
          )}
          {action(
            messages.ltr,
            ArrowRight,
            usable ? () => apply({ direction: 'ltr' }) : undefined,
            true,
            dir === 'ltr',
          )}
          {action(
            messages.auto,
            Languages,
            usable ? () => apply(local ? { direction: 'auto' } : { direction: 'inherit' }) : undefined,
            true,
            local ? active?.source === 'auto' : current.direction === 'inherit',
          )}
        </div>
        <div>
          {action(messages.formula, Sigma, canInsert ? formula : undefined, true)}
          {action(messages.table, Table, undefined, true)}
          {action(messages.editTable, TableProperties, undefined, true)}
          {action(messages.chemistry, FlaskConical, undefined, true)}
          {action(messages.circuit, CircuitBoard, undefined, true)}
          {action(messages.image, Image, undefined, true)}
        </div>
      </nav>
    </>
  );
}
