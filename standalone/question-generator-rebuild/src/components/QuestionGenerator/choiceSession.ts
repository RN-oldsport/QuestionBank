// افزودن و حذف گزینه بدون وابستگی به نمایش فهرست

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import type { Editor } from '@tiptap/core';
import type { IChoice } from '../../models/document.types';
import { canAddChoice, createChoice } from '../../models/choices';

export function insertChoice(items: readonly IChoice[], afterId?: string): IChoice[] | null {
  if (!canAddChoice(items.length)) return null;
  const created = createChoice(items);
  const index = afterId ? items.findIndex((item) => item.id === afterId) + 1 : items.length;
  return [...items.slice(0, index), created, ...items.slice(index)];
}
export function removeChoice(items: readonly IChoice[], id: string): IChoice[] {
  return items.filter((item) => item.id !== id);
}
export function findFocusedEditor(
  stem: Editor | null,
  choices: Record<string, Editor>,
  fallback: Editor | null,
): Editor | null {
  const active = document.activeElement;
  if (stem && active && (stem.view.dom === active || stem.view.dom.contains(active))) return stem;
  for (const editor of Object.values(choices)) {
    if (!editor.isDestroyed && active && (editor.view.dom === active || editor.view.dom.contains(active)))
      return editor;
  }
  return fallback;
}
