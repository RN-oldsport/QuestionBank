// مشاهدهٔ نشست و رویدادها بدون تغییر محتوای سند یا مکان‌نما.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { useState, useContext } from 'react';
import { messagesContext } from '../../i18n/messages';
import type { IStructureViewerProps } from './StructureViewer.types';

/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function StructureViewer({ engine, close }: IStructureViewerProps) {
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */
  const [tab, setTab] = useState(0);
  const [watch, setWatch] = useState<string | null>(null);
  /**
   * Custom Hooks
   * __________________________________________________________________________________________________________________________
   */
  const messages = useContext(messagesContext);
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const tabs = [messages.structureTab, messages.propertiesTab, messages.eventsTab];
  const { blocks, selection: s, events } = engine;
  const b = blocks[s.index]!;
  const active = b.rows.find((r) => r.id === s.activeId);
  const watched = b.rows.find((row) => row.id === watch);
  // Forget a removed row even if undo later restores its ID.
  if (watch !== null && !watched) setWatch(null);
  const inspected = watched ?? active;
  const unit = inspected && b.paragraph.units[b.rows.indexOf(inspected)];
  const last = events.at(-1);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <section
      className="inspect"
      aria-label={messages.structure}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      <div className="flex items-center flex-wrap gap-2">
        <strong>{messages.structure}</strong>
        <bdi dir="ltr">
          {messages.page} → {messages.content} → {b.id} · {b.dir.toUpperCase()} · {b.align} ·{' '}
          {messages.units(b.rows.length)}
        </bdi>
        {tabs.map((t, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={tab === i}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setTab(i)}
          >
            {t}
          </button>
        ))}
        <button type="button" className="ms-auto" onClick={close}>
          {messages.close}
        </button>
      </div>
      <div dir="ltr" className="inspect-body">
        {tab === 0 ? (
          <table>
            <thead>
              <tr>
                {messages.columns.map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r) => (
                <tr
                  key={r.id}
                  data-id={r.id}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setWatch(r.id);
                    setTab(1);
                  }}
                >
                  <td>
                    <button type="button" aria-label={r.id}>
                      {r.id === s.activeId ? '▶ ' : ''}
                      {r.id}
                    </button>
                  </td>
                  <td>
                    [{r.from},{r.to})
                  </td>
                  <td>{r.type}</td>
                  <td>{r.lang ?? '—'}</td>
                  <td>{r.dir.toUpperCase()}</td>
                  <td>{r.source}</td>
                  <td>
                    <bdi dir={r.dir}>{JSON.stringify(r.text)}</bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : tab === 1 ? (
          <pre>
            {JSON.stringify(
              {
                activeId: s.activeId,
                inspectedId: inspected?.id ?? null,
                inspectedProperties: inspected && {
                  id: inspected.id,
                  parentId: b.id,
                  createdBy: inspected.createdBy,
                  state: active === inspected ? s.state : 'Idle',
                  source: inspected.source,
                  direction: inspected.dir,
                  value: unit && 'value' in unit ? unit.value : unit,
                },
                page: engine.document.page,
                content: {
                  direction: engine.document.content.direction,
                  alignment: engine.document.content.alignment,
                },
                paragraph: { direction: b.paragraph.direction, alignment: b.paragraph.alignment },
                selection: s,
                lastEvent: last,
              },
              null,
              2,
            )}
          </pre>
        ) : (
          <table>
            <thead>
              <tr>
                {messages.eventColumns.map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map((v) => (
                <tr key={v.seq}>
                  <td>{v.seq}</td>
                  <td>{v.action}</td>
                  <td>{v.before.join(',')}</td>
                  <td>{v.after.join(',')}</td>
                  <td>{v.head}</td>
                  <td>{v.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="selection">
        {messages.active(s.activeId ?? '—')} · <bdi dir="ltr">{s.state}</bdi> · {messages.cursor(s.head)} ·{' '}
        {messages.local(s.local)}{' '}
        {active?.type === 'TextUnit' && s.local != null && (
          <bdi dir={active.dir}>
            {active.text.slice(0, s.local)}|{active.text.slice(s.local)}
          </bdi>
        )}{' '}
        {s.enteredFrom && <>· {messages.enteredFrom(s.enteredFrom)}</>} ·{' '}
        {messages.previous(s.previousId ?? '—')} · {messages.next(s.nextId ?? '—')} ·{' '}
        {messages.target(s.targetId ?? (s.state === 'Range' ? '—' : messages.waiting))}
        {s.state === 'Range' && (
          <div>
            {messages.anchor(blocks[s.anchorIndex]?.id ?? '—', s.anchor)} → {messages.head(b.id, s.head)} ·{' '}
            {s.selected.join(', ')}
          </div>
        )}
      </div>
      <div dir="ltr" className="latest">
        {last && (
          <>
            {last.action} {last.after.join(',')} · {last.reason}
          </>
        )}
      </div>
    </section>
  );
}
