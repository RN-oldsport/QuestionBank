// سند تألیف را اعتبارسنجی و برای ورود به ویرایشگر تبدیل می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { JSONContent } from '@tiptap/core';
import type { Mark } from '@tiptap/pm/model';
import type { IFormat, IAuthoringDocument, IParagraph } from './document.types.ts';
import { FONT_FAMILIES, FONT_SIZES } from '../editor/direction/layout.constants.ts';
import { isLayout, layout } from '../editor/direction/layout.ts';
import { validFormula } from '../units/MathUnit/validate.ts';
export function formatOf(marks: readonly Mark[]): IFormat {
  const format: IFormat = {};
  for (const m of marks) {
    const name = m.type.name;
    if (name === 'bold' || name === 'italic' || name === 'underline' || name === 'strike')
      format[name] = true;
    if (name === 'subscript') format.script = 'sub';
    if (name === 'superscript') format.script = 'super';
    if (name === 'textStyle') {
      if (m.attrs.fontFamily) format.font = m.attrs.fontFamily;
      if (m.attrs.fontSize) format.size = parseInt(m.attrs.fontSize);
      if (m.attrs.color) format.color = m.attrs.color;
    }
  }
  return format;
}
export function validDocument(value: unknown): value is IAuthoringDocument {
  try {
    const doc = value as IAuthoringDocument;
    return (
      isLayout(doc.page) &&
      isLayout(doc.content) &&
      Array.isArray(doc.content.paragraphs) &&
      doc.content.paragraphs.length > 0 &&
      doc.content.paragraphs.every(
        (p: IParagraph) =>
          isLayout(p) &&
          ['paragraph', 'heading', 'subtitle', 'bullet', 'ordered'].includes(p.style) &&
          Array.isArray(p.units) &&
          p.units.every((u: IParagraph['units'][number]) => {
            if (u.type === 'softBreak') return true;
            if (u.type === 'MathUnit') return validFormula(u.value.latex);
            return (
              u.type === 'TextUnit' &&
              ['fa', 'ar', 'en', 'und'].includes(u.value.language) &&
              ['auto', 'rtl', 'ltr', 'inherit'].includes(u.value.direction) &&
              Array.isArray(u.value.runs) &&
              u.value.runs.length > 0 &&
              u.value.runs.every(
                ({ text, format: f }) =>
                  typeof text === 'string' &&
                  text.length > 0 &&
                  !!f &&
                  typeof f === 'object' &&
                  [f.bold, f.italic, f.strike, f.underline].every(
                    (v) => v === undefined || typeof v === 'boolean',
                  ) &&
                  (f.script === undefined || f.script === 'super' || f.script === 'sub') &&
                  (f.font === undefined || FONT_FAMILIES.includes(f.font)) &&
                  (f.size === undefined || FONT_SIZES.includes(f.size)) &&
                  (f.color === undefined ||
                    (typeof f.color === 'string' && /^(#[0-9a-f]{6}|rgb\([\d, ]+\))$/i.test(f.color))),
              )
            );
          }),
      )
    );
  } catch {
    return false;
  }
}
export function toDoc(doc: IAuthoringDocument): JSONContent {
  const body: JSONContent[] = [];
  for (const p of doc.content.paragraphs) {
    const heading = p.style === 'heading' || p.style === 'subtitle';
    const block: JSONContent = {
      type: heading ? 'heading' : 'paragraph',
      attrs: { ...layout(p), level: p.style === 'subtitle' ? 3 : 2 },
      content: [],
    };
    for (const unit of p.units) {
      if (unit.type === 'softBreak') {
        block.content?.push({ type: 'hardBreak' });
        continue;
      }
      if (unit.type === 'MathUnit') {
        block.content?.push({ type: 'formula', attrs: { latex: unit.value.latex } });
        continue;
      }
      for (const { text, format: f } of unit.value.runs) {
        const marks: NonNullable<JSONContent['marks']> = [];
        for (const type of ['bold', 'italic', 'underline', 'strike'] as const)
          if (f[type]) marks.push({ type });
        if (f.script) marks.push({ type: f.script === 'super' ? 'superscript' : 'subscript' });
        if (f.size || f.font || f.color)
          marks.push({
            type: 'textStyle',
            attrs: {
              fontSize: f.size ? f.size + 'px' : null,
              fontFamily: f.font ?? null,
              color: f.color ?? null,
            },
          });
        if (unit.value.direction !== 'auto')
          marks.push({ type: 'localDirection', attrs: { dir: unit.value.direction } });
        block.content?.push({ type: 'text', text, marks });
      }
    }
    if (p.style === 'bullet' || p.style === 'ordered') {
      const type = p.style + 'List';
      const item = { type: 'listItem', content: [block] };
      const last = body.at(-1);
      if (last?.type === type) last.content?.push(item);
      else body.push({ type, content: [item] });
    } else body.push(block);
  }
  return {
    type: 'doc',
    attrs: { page: layout(doc.page), contentLayout: layout(doc.content) },
    content: body,
  };
}
