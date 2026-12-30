// بندهای صورت یا گزینه را با همان نمایش واحدها می‌سازد.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { Fragment, type ReactNode } from 'react';
import type { IChoiceContent, ILayout } from '../../models/document.types';
import { resolve } from '../../editor/direction/layout';
import { units } from '../../units';

export function previewContent(page: ILayout, content: IChoiceContent): ReactNode[] {
  const result: ReactNode[] = [];
  let items: ReactNode[] = [];
  content.paragraphs.forEach((p, i) => {
    const { dir, align } = resolve(page, content, p);
    const Tag = p.style === 'heading' ? 'h2' : p.style === 'subtitle' ? 'h3' : 'p';
    const line = (
      <Tag key={i} dir={dir} style={{ textAlign: align }}>
        {p.units.length ? (
          p.units.map((u, j) =>
            u.type === 'softBreak' ? (
              <br key={j} />
            ) : (
              <Fragment key={j}>{units.get(u.type, u.value).preview(u.value)}</Fragment>
            ),
          )
        ) : (
          <br />
        )}
      </Tag>
    );
    if (p.style === 'bullet' || p.style === 'ordered') {
      const List = p.style === 'bullet' ? 'ul' : 'ol';
      items.push(
        <li key={i} dir={dir}>
          {line}
        </li>,
      );
      if (content.paragraphs[i + 1]?.style !== p.style) {
        result.push(<List key={i}>{items}</List>);
        items = [];
      }
    } else result.push(line);
  });
  return result;
}
