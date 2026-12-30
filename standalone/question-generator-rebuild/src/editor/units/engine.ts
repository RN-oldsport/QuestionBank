// هویت، مرزها، نمایش و رویدادهای موقت هر نشست را نگه می‌دارد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Node } from '@tiptap/pm/model';
import { Plugin, PluginKey, type Transaction, type EditorState } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { closeHistory, isHistoryTransaction } from '@tiptap/pm/history';
import { Extension } from '@tiptap/core';
import { layout, resolve } from '../direction/layout.ts';
import { locate } from '../selection/locate.ts';
import { identify } from './identify.ts';
import { readBlock } from './readBlock.ts';

import type { IUnitRow, IBlock, ISnapshot, IUnitEvent, IEngine } from './engine.types';

import { HISTORY_LIMIT, EVENT_LIMIT } from './engine.constants';
export const engineKey = new PluginKey<IEngine>('questionUnits');
export const getEngine = (state: EditorState) => engineKey.getState(state)!;
const idList = (rows: IUnitRow[]) => rows.map((r) => r.id);
function describe(old: IUnitRow[], rows: IUnitRow[], input: string) {
  let first = 0,
    a = old.length,
    b = rows.length;
  function same(i: number, j: number) {
    return old[i]?.id === rows[j]?.id && old[i]?.text === rows[j]?.text;
  }
  while (first < a && first < b && same(first, first)) first++;
  while (a > first && b > first && same(a - 1, b - 1)) {
    a--;
    b--;
  }
  const prev = old.slice(first, a),
    curr = rows.slice(first, b);
  const before = idList(prev),
    after = idList(curr);
  let action = 'Edited',
    reason = input;
  if (input === 'Undo' || input === 'Redo') {
    action = input;
    reason =
      before.length === after.length
        ? 'History'
        : after.length > before.length
          ? 'RestoreSplit'
          : 'RestoreAfterMerge';
  } else if (!before.length && !after.length) {
    action = 'Formatted';
    reason = 'StyleOrLayout';
  } else if (curr.some((r) => r.pending)) {
    action = 'Pending';
    reason = 'AmbiguousCharacter';
  } else if (prev.some((r) => r.pending) && curr.length) {
    action = 'Resolved';
    reason = 'FollowingCharacter';
  } else if (!before.length) {
    action = 'Created';
  } else if (!after.length) {
    action = 'Deleted';
  } else if (after.length > before.length) {
    action = 'Split';
    reason = input === 'typing' ? 'ScriptChangedInsideText' : input;
  } else if (after.length < before.length) {
    action = 'Merged';
    reason = 'CompatibleNeighbors';
  }
  return { before, after, action, reason };
}
function decorate(blocks: IBlock[], doc: Node) {
  const decorations: Decoration[] = [];
  for (const b of blocks) {
    decorations.push(
      Decoration.node(b.start - 1, b.start + b.node.nodeSize - 1, {
        dir: b.dir,
        style: 'text-align:' + b.align,
      }),
    );
    for (const row of b.rows) {
      if (row.type !== 'TextUnit') continue;
      decorations.push(
        Decoration.inline(b.start + row.from, b.start + row.to, {
          dir: row.dir,
          class: 'qg-run',
          'data-unit': row.id,
        }),
      );
    }
  }
  return DecorationSet.create(doc, decorations);
}
export function createEngine() {
  // Session identifiers are allocated per editor instance and restored on undo.
  let uid = 0,
    pid = 0;
  const next = () => 'U' + String(++uid).padStart(2, '0');
  const past: ISnapshot[] = [],
    future: ISnapshot[] = [];
  function build(doc: Node, previous?: IEngine, tr?: Transaction): ISnapshot {
    const blocks: IBlock[] = [],
      page = layout(doc.attrs.page),
      content = layout(doc.attrs.contentLayout);
    const map = new Map<number, IBlock>();
    for (const b of previous?.blocks ?? []) {
      const pos = tr ? tr.mapping.map(b.start, -1) : b.start;
      if (!map.has(pos)) map.set(pos, b);
    }
    doc.descendants((node, pos) => {
      if (!node.isTextblock) return true;
      const start = pos + 1;
      const $p = doc.resolve(start);
      const list = $p.depth >= 3 ? $p.node(-2).type.name : '';
      const style =
        list === 'bulletList'
          ? 'bullet'
          : list === 'orderedList'
            ? 'ordered'
            : node.type.name === 'heading'
              ? node.attrs.level === 2
                ? 'heading'
                : 'subtitle'
              : 'paragraph';
      const { dir, align } = resolve(page, content, layout(node.attrs));
      const old = map.get(start);
      if (old?.node === node && old.dir === dir && old.paragraph.style === style) {
        blocks.push({ ...old, start, align });
        return false;
      }
      const result = readBlock(node, style, dir);
      const rows = identify(result.rows, old?.rows ?? [], next).map((row) => {
        const existing = old?.rows.find((r) => r.id === row.id);
        return {
          ...row,
          createdBy:
            existing?.createdBy ??
            (tr?.getMeta('paste')
              ? 'paste'
              : row.type === 'MathUnit'
                ? 'toolbar'
                : tr
                  ? 'typing'
                  : 'initial'),
        };
      });
      blocks.push({
        node,
        start,
        rows,
        paragraph: result.paragraph,
        dir,
        align,
        id: old?.id ?? 'P' + String(++pid).padStart(2, '0'),
      });
      return false;
    });
    return {
      doc,
      blocks,
      document: { page, content: { ...content, paragraphs: blocks.map((b) => b.paragraph) } },
    };
  }
  function advance(state: EditorState, previous?: IEngine, tr?: Transaction): IEngine {
    let snap: ISnapshot | undefined;
    let input = tr?.getMeta('unitCommand') ?? (tr?.getMeta('paste') ? 'paste' : 'typing');
    if (previous && tr?.docChanged) {
      if (isHistoryTransaction(tr)) {
        const redo = state.plugins.some((p) => tr.getMeta(p)?.redo === true);
        const stack = redo ? future : past;
        const index = stack.findLastIndex((s) => s.doc.eq(state.doc));
        if (index >= 0) {
          snap = stack[index];
          stack.splice(index);
        }
        input = redo ? 'Redo' : 'Undo';
        if (!redo) future.push({ doc: previous.doc, blocks: previous.blocks, document: previous.document });
      } else future.length = 0;
      if (input !== 'Undo') {
        past.push({ doc: previous.doc, blocks: previous.blocks, document: previous.document });
        if (past.length > HISTORY_LIMIT) past.shift();
      }
    }
    const changed = !previous || !!tr?.docChanged;
    snap ??= changed ? build(state.doc, previous, tr) : previous;
    const selection = locate(snap.blocks, state.selection);
    let events = previous?.events ?? [];
    const last = previous?.selection;
    if (selection.state === 'Boundary' && last)
      selection.enteredFrom =
        last.head === selection.head ? last.enteredFrom : last.head < selection.head ? 'start' : 'end';
    let event: Omit<IUnitEvent, 'seq' | 'head'> | undefined;
    if (changed && previous) {
      event = describe(
        previous.blocks.flatMap((b) => b.rows),
        snap.blocks.flatMap((b) => b.rows),
        input,
      );
    } else if (last && selection.activeId !== last.activeId) {
      const active = selection.activeId;
      event = {
        before: last.activeId ? [last.activeId] : [],
        after: active ? [active] : [],
        action: active ? 'Reopened' : 'Closed',
        reason: active ? 'CursorEnteredExistingUnit' : selection.state,
      };
    }
    if (event)
      events = [
        ...events.slice(1 - EVENT_LIMIT),
        { ...event, seq: (events.at(-1)?.seq ?? 0) + 1, head: selection.head },
      ];
    return {
      ...snap,
      selection,
      events,
      decorations: changed ? decorate(snap.blocks, state.doc) : previous.decorations,
    };
  }
  return new Plugin<IEngine>({
    key: engineKey,
    state: {
      init: (_, state) => advance(state),
      apply: (tr, prev, _, state) => (tr.docChanged || tr.selectionSet ? advance(state, prev, tr) : prev),
    },
    props: { decorations: (state) => getEngine(state).decorations },
    appendTransaction(transactions, _, state) {
      if (!transactions.some((t) => t.docChanged && !isHistoryTransaction(t))) return null;
      if (['Split', 'Merged'].includes(getEngine(state).events.at(-1)?.action ?? ''))
        return closeHistory(state.tr);
      return null;
    },
  });
}
export const unitEngine = Extension.create({
  name: 'unitEngine',
  addProseMirrorPlugins: () => [createEngine()],
});
