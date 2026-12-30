// محتوای بند را به واحدهای منطقی و قالب‌های درونی تبدیل می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Node } from '@tiptap/pm/model';
import { segment } from '../../units/TextUnit/segment.ts';
import type { IParagraph, TSetting, ITextValue, TDirection } from '../../models/document.types.ts';
import { formatOf } from '../../models/bridge.ts';
import { layout } from '../direction/layout.ts';
import type { IRow } from './readBlock.types';
export function readBlock(node: Node, style: IParagraph['style'], dir: TDirection) {
  const units: IParagraph['units'][number][] = [];
  const rows: IRow[] = [];
  let buffer = '',
    start = 0,
    setting: TSetting = 'auto';
  function flush() {
    for (const s of segment(buffer, dir, setting)) {
      const from = start + s.from,
        to = start + s.to;
      const runs: ITextValue['runs'][number][] = [];
      node.nodesBetween(from, to, (n, pos) => {
        if (n.isText)
          runs.push({
            text: (n.text ?? '').slice(Math.max(0, from - pos), to - pos),
            format: formatOf(n.marks),
          });
      });
      const source = setting === 'auto' ? 'auto' : setting === 'inherit' ? 'inherited' : 'manual';
      units.push({ type: 'TextUnit', value: { language: s.lang, direction: setting, runs } });
      rows.push({ ...s, from, to, type: 'TextUnit', source, key: 'text-' + s.dir + '-' + source });
    }
    buffer = '';
  }
  node.forEach((child, offset) => {
    if (child.isText) {
      const attr = child.marks.find((m) => m.type.name === 'localDirection')?.attrs.dir ?? 'auto';
      if (attr !== setting) flush();
      if (!buffer) start = offset;
      setting = attr;
      buffer += child.text;
    } else {
      flush();
      const math = child.type.name === 'formula';
      const type = math ? 'MathUnit' : 'softBreak';
      const text = math ? String(child.attrs.latex) : '↵';
      units.push(math ? { type: 'MathUnit', value: { latex: text } } : { type: 'softBreak' });
      rows.push({
        type,
        key: type,
        text,
        from: offset,
        to: offset + 1,
        source: 'type',
        lang: null,
        dir: math ? 'ltr' : dir,
        pending: false,
      });
    }
  });
  flush();
  return { rows, paragraph: { ...layout(node.attrs), style, units } satisfies IParagraph };
}
