// افزونه‌های مجاز تألیف، جهت و فرمول را برای یک نشست می‌سازد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { Extension, Mark } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { TextStyleKit } from '@tiptap/extension-text-style';
import { DEFAULT_LAYOUT, INHERITED_LAYOUT } from './direction/layout.constants';
import type { IFormulaRequest } from '../units/MathUnit/MathUnit.types';
import { formula } from '../units/MathUnit/extension';
import { unitEngine } from './units/engine';
const layout = Extension.create({
  name: 'layout',
  addGlobalAttributes() {
    return [
      {
        types: ['doc'],
        attributes: {
          page: { default: DEFAULT_LAYOUT, rendered: false },
          contentLayout: { default: INHERITED_LAYOUT, rendered: false },
        },
      },
      {
        types: ['paragraph', 'heading'],
        attributes: {
          direction: { default: 'inherit', rendered: false },
          alignment: { default: 'inherit', rendered: false },
        },
      },
    ];
  },
});
const direction = Mark.create({
  name: 'localDirection',
  inclusive: false,
  addAttributes: () => ({ dir: { default: 'auto' } }),
  parseHTML: () => [
    {
      tag: 'span[data-local-dir]',
      getAttrs: (el) =>
        ['rtl', 'ltr'].includes(el.dataset.localDir ?? '') ? { dir: el.dataset.localDir } : false,
    },
  ],
  renderHTML: ({ mark }) => ['span', { 'data-local-dir': mark.attrs.dir }, 0],
});
export function extensions(open: (r: IFormulaRequest) => void) {
  return [
    StarterKit.configure({
      blockquote: false,
      code: false,
      codeBlock: false,
      link: false,
      horizontalRule: false,
      heading: { levels: [2, 3] },
      trailingNode: false,
    }),
    Subscript,
    Superscript,
    TextStyleKit,
    layout,
    direction,
    formula(open),
    unitEngine,
  ];
}
