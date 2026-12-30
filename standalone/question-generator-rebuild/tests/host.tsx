// دو نشست در یک فرم و نمایش سند پس از خروج از ادیتور
/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { QuestionGenerator, QuestionPreviewer, type IAuthoringDocument } from '../src';
import type { PreviewProps } from '../src';
import { FA } from '../src/i18n/fa';
document.title = FA.hostTitle;
function Host() {
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */

  const [value, setValue] = useState<IAuthoringDocument>();
  const [editing, set] = useState(true);
  /**
   * Derived Values and Memos
   * __________________________________________________________________________________________________________________________
   */
  const preview: PreviewProps | undefined = value ? { value, locale: 'en' } : undefined;
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {editing && <QuestionGenerator {...(value ? { initialValue: value } : {})} onChange={setValue} />}
      <QuestionGenerator locale="en" />
      <button type="button" onClick={() => set(!editing)}>
        {FA.hostToggle}
      </button>
      {preview && <QuestionPreviewer {...preview} />}
    </form>
  );
}
createRoot(document.getElementById('host')!).render(<Host />);
