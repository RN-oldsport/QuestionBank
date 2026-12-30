// سطح تایپ پیوسته را به ویرایشگر همین نشست وصل می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { EditorContent } from '@tiptap/react';
import type { IEditorSurfaceProps } from './EditorSurface.types';
/**
 * Props
 * __________________________________________________________________________________________________________________________
 */
export function EditorSurface({ editor }: IEditorSurfaceProps) {
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return <EditorContent editor={editor} className={editor.isEmpty ? 'empty' : ''} />;
}
