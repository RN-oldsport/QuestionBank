// برچسب‌های نمایشی با تغییر زبان به‌روز می‌شوند و وارد تاریخچهٔ سند نمی‌شوند.
/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { EditorState } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { TMessages } from '../../i18n/i18n.types';
import type { Node } from '@tiptap/pm/model';

// Tiptap may request decorations before session plugins have initialized.
export function createFormulaLabels(messages: TMessages) {
  const cache = new WeakMap<Node, DecorationSet>();
  return (state: EditorState): DecorationSet => {
    const cached = cache.get(state.doc);
    if (cached) return cached;
    const labels: Decoration[] = [];
    state.doc.descendants((node, pos) => {
      if (node.type.name !== 'formula') return;
      labels.push(
        Decoration.node(pos, pos + node.nodeSize, {
          title: messages.editFormula,
          'aria-label': messages.formulaLabel(String(node.attrs.latex)),
        }),
      );
    });
    const result = DecorationSet.create(state.doc, labels);
    cache.set(state.doc, result);
    return result;
  };
}
