// انتخاب واقعی را به موقعیت منطقی واحدها نگاشت می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Selection } from '@tiptap/pm/state';
import type { IBlock } from '../units/engine.types.ts';
import type { IUnitSelection } from './locate.types';
export function locate(blocks: IBlock[], s: Selection): IUnitSelection {
  const indexAt = (pos: number) =>
    Math.max(
      0,
      blocks.findIndex((b) => pos >= b.start && pos <= b.start + b.node.content.size),
    );
  const index = indexAt(s.head);
  const block = blocks[index]!;
  const head = s.head - block.start;
  const anchorIndex = indexAt(s.anchor);
  const anchor = s.anchor - blocks[anchorIndex]!.start;
  const left = block.rows.find((r) => r.to === head);
  const right = block.rows.find((r) => r.from === head);
  const boundary = !!(s.empty && left && right);
  const selected = s.empty
    ? []
    : blocks.flatMap((b) =>
        b.rows.filter((r) => b.start + r.from < s.to && b.start + r.to > s.from).map((r) => r.id),
      );
  const row = boundary
    ? undefined
    : !s.empty
      ? block.rows.find((r) => selected.length === 1 && selected[0] === r.id)
      : (block.rows.find((r) => r.from < head && r.to > head) ?? right ?? left);
  const i = row ? block.rows.indexOf(row) : -1;
  const state = !s.empty
    ? 'Range'
    : boundary
      ? 'Boundary'
      : row?.pending
        ? 'Pending'
        : row
          ? 'Editing'
          : 'Empty';
  return {
    enteredFrom: null,
    index,
    anchorIndex,
    anchor,
    head,
    state,
    selected,
    activeId: row?.id ?? null,
    targetId: state === 'Editing' && row?.type === 'TextUnit' ? row.id : null,
    previousId: (boundary ? left : block.rows[i - 1])?.id ?? null,
    nextId: (boundary ? right : i >= 0 ? block.rows[i + 1] : null)?.id ?? null,
    local: row ? head - row.from : null,
  };
}
