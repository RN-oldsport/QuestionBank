// صفحهٔ مستقل، زبان رابط و شروع نشست جدید را مدیریت می‌کند.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { DEFAULT_LOCALE, LOCALES } from '../i18n/i18n.constants';
import type { TLocale } from '../i18n/i18n.types';
import { useLayoutEffect, useState } from 'react';
import { QuestionGenerator } from '../index';
export function App() {
  /**
   * States
   * __________________________________________________________________________________________________________________________
   */
  const [session, reset] = useState(0);
  const [locale, setLocale] = useState<TLocale>(DEFAULT_LOCALE);
  /**
   * Effects
   * __________________________________________________________________________________________________________________________
   */
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = LOCALES[locale].dir;
    document.title = LOCALES[locale].messages.title;
  }, [locale]);
  /**
   * Template
   * __________________________________________________________________________________________________________________________
   */
  return (
    <main>
      <QuestionGenerator
        key={session}
        locale={locale}
        onLocaleChange={setLocale}
        inspect
        onNew={() => reset((x) => x + 1)}
      />
    </main>
  );
}
