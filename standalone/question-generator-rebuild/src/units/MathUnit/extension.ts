// گره فرمول درون سطر با امکان بازگشت به همان عبارت.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { Node } from '@tiptap/core';
import { renderFormula } from './field';
import { validFormula } from './validate';
import { FORMULA_OPEN_EVENT } from './MathUnit.constants';
export function formula() {
  return Node.create({
    name: 'formula',
    inline: true,
    group: 'inline',
    atom: true,
    addAttributes: () => ({ latex: { default: '' } }),
    parseHTML: () => [
      {
        tag: 'span[data-qg-formula]',
        getAttrs: (el) => (validFormula(el.dataset.qgFormula) ? { latex: el.dataset.qgFormula } : false),
      },
    ],
    renderHTML: ({ node }) => ['span', { 'data-qg-formula': node.attrs.latex }, node.attrs.latex],
    renderText: ({ node }) => String(node.attrs.latex),
    addNodeView:
      () =>
      ({ node, editor, getPos }) => {
        const dom = document.createElement('span');
        const latex = String(node.attrs.latex);
        dom.className = 'qg-expression';
        renderFormula(dom, latex);
        dom.addEventListener(
          'pointerdown',
          (event) => {
            if (event.button !== 0 || !editor.isEditable) return;
            event.preventDefault();
            event.stopPropagation();
            const from = getPos();
            if (from !== undefined)
              dom.dispatchEvent(
                new CustomEvent(FORMULA_OPEN_EVENT, {
                  bubbles: true,
                  detail: { from, to: from + 1, latex },
                }),
              );
          },
          true,
        );
        return {
          dom,
          ignoreMutation: () => true,
          stopEvent: (e) => e.type === 'mousedown' || e.type === 'click',
        };
      },
  });
}
