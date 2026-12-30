// انتظار مستقل از سند نمونه و محدوده‌های واقعی
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { segment } from '../src/units/TextUnit/segment.ts';
import { identify } from '../src/editor/units/identify.ts';
const parts = (s) => segment(s, 'rtl').map(({ text, dir }) => [text, dir]);
test('script, signs, numbers and combining marks stay together', () => {
  for (const word of ['ABC', '120 km/h', '-12.5°C', 'A=(-2,4)', 'f(-2)', 'Windows 11', 'A-12', '12/5']) {
    assert.deepEqual(parts('اگر ' + word + ' باشد.'), [
      ['اگر ', 'rtl'],
      [word, 'ltr'],
      [' باشد.', 'rtl'],
    ]);
  }
  assert.equal(parts('می‌رود احسُب القيمة').length, 1);
  assert.equal(parts('ABCبABC').length, 3);
  assert.deepEqual(parts(''), []);
  assert.equal(segment('-', 'rtl')[0].pending, true);
});
test('identity survives re-entry, split and merge', () => {
  let next = 0;
  const make = (str, prev = []) =>
    identify(
      segment(str, 'rtl').map((x) => ({ ...x, type: 'TextUnit', key: x.dir })),
      prev,
      () => String(++next),
    );
  const a = make('اگر ABC باشد');
  const b = make('اگر AبBC باشد', a);
  assert.deepEqual(
    b.map((x) => x.id),
    ['1', '2', '4', '5', '3'],
  );
  const c = make('اگر ABC باشد', b);
  assert.deepEqual(
    c.map((x) => x.id),
    ['1', '2', '3'],
  );
});
test('text preserved exactly', () => {
  for (const str of [
    'a (ABC) ب',
    '  ',
    'به A.',
    '-',
    '(الف)',
    '۱.۵ km/h',
    'نیم‌فاصله، ABC!',
    '۱۲:۳۰',
    'x₂🙂',
  ])
    assert.equal(
      parts(str)
        .map((x) => x[0])
        .join(''),
      str,
    );
});
