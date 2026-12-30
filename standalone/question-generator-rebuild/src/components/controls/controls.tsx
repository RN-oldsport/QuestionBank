// کنترل‌های مشترک نوارها هنگام اجرای فرمان انتخاب متن را حفظ می‌کنند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { createElement } from 'react';
import type { TControlIcon } from './controls.types';
import type { TMessages } from '../../i18n/i18n.types';
function icon([, , children]: TControlIcon) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children?.map(([tag, props], i) => createElement(tag, { ...props, key: i }))}
    </svg>
  );
}
export function createAction(messages: TMessages) {
  return function action(
    title: string,
    image: TControlIcon,
    run?: () => unknown,
    label = false,
    pressed?: boolean | 'mixed',
    css = '',
    key?: string,
  ) {
    return (
      <button
        key={key}
        type="button"
        className={css}
        title={run ? title : messages.disabled(title)}
        aria-label={title}
        aria-pressed={pressed}
        disabled={!run}
        onMouseDown={(e) => e.preventDefault()}
        onClick={run}
      >
        {icon(image)}
        {label && title}
      </button>
    );
  };
}
export function menu<TValue extends string | number>(
  title: string,
  values: readonly TValue[],
  value: string,
  run: (v: TValue) => void,
  label: (v: TValue) => string = String,
) {
  return (
    <select
      title={title}
      aria-label={title}
      value={value}
      onChange={(e) => {
        const item = values[e.target.selectedIndex];
        if (item !== undefined) run(item);
      }}
    >
      {values.map((v) => (
        <option key={v} value={v}>
          {label(v)}
        </option>
      ))}
    </select>
  );
}
