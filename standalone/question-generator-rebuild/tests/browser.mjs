// آزمون مرورگر روی ساخت نهایی و بدون اینترنت
import { chromium } from 'playwright-core';
import { preview, createServer } from 'vite';
import { runChoiceFlow } from './choice-flow.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 4187 } });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 840 } });
page.setDefaultTimeout(3500);
const errors = [];
page.on('pageerror', (err) => {
  errors.push(err.message);
  console.error(err.message);
});
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 120));
});
await page.route('**/*', (r) =>
  new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort(),
);
const paper = page.locator('.tiptap');
const press = (k) => page.keyboard.press(k);
const type = (t) => page.keyboard.insertText(t);
const click = (name) => page.getByRole('button', { name, exact: true }).click();
const shot = (name) => page.screenshot({ path: join(tmpdir(), 'qgr-' + name + '.png'), fullPage: true });
const rows = () =>
  page
    .locator('[data-id]')
    .evaluateAll((rs) => rs.map((r) => [r.dataset.id, r.cells[1].innerText, r.cells[6].textContent]));
const field = page.locator('dialog[open] math-field');
async function setFormula(v) {
  await field.evaluate((el, v) => {
    el.value = v;
  }, v);
  await click('ثبت عبارت');
  await page.waitForTimeout(120);
}
async function select(part, start, end = start) {
  await paper.evaluate(
    (el, [part, start, end]) => {
      const text = [...el.querySelectorAll('.qg-run')].find((t) => t.textContent.includes(part)).firstChild;
      el.focus();
      window.getSelection().setBaseAndExtent(text, start, text, end);
    },
    [part, start, end],
  );
  await page.waitForTimeout(110);
}
try {
  await page.goto(server.resolvedUrls.local[0]);
  await paper.waitFor();
  await shot('initial');
  await paper.click();
  for (const char of 'اگر ABC و ') await type(char);
  await click('فرمول');
  await setFormula('f(-2)');
  for (const char of ' باشد.') await type(char);
  await click('ساختار بند');
  await select('ABC', 1);
  assert.ok(await page.getByRole('button', { name: 'مدار', exact: true }).isDisabled());
  const snap = async (i) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await shot('mobile' + i);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360));
    await page.setViewportSize({ width: 1280, height: 840 });
    await shot('desktop' + i);
  };
  await snap(1);
  const base = await rows();
  console.log(base, await page.locator('.selection').textContent());
  assert.deepEqual(base, [
    ['U01', '[0,4)', '"اگر "'],
    ['U02', '[4,7)', '"ABC"'],
    ['U03', '[7,10)', '" و "'],
    ['U04', '[10,11)', '"f(-2)"'],
    ['U05', '[11,17)', '" باشد."'],
  ]);
  assert.match(await page.locator('.latest').textContent(), /Reopened U02/);
  await type('ب');
  await page.waitForTimeout(100);
  const split = await rows();
  await snap(2);
  assert.match(await page.locator('.latest').textContent(), /Split.*ScriptChangedInsideText/);
  assert.match(await page.locator('.selection').textContent(), /مکان‌نما ۶/);
  assert.deepEqual(
    split.map((r) => r[0]),
    ['U01', 'U02', 'U06', 'U07', 'U03', 'U04', 'U05'],
  );
  await press('Backspace');
  await page.waitForTimeout(100);
  assert.deepEqual(await rows(), base);
  await snap(3);
  assert.match(await page.locator('.latest').textContent(), /Merged.*CompatibleNeighbors/);
  await press('Control+z');
  await page.waitForTimeout(100);
  assert.deepEqual(await rows(), split);
  await snap(4);
  assert.match(await page.locator('.latest').textContent(), /Undo/);
  await press('Control+y');
  await page.waitForTimeout(100);
  assert.deepEqual(await rows(), base);
  await snap(5);
  assert.match(await page.locator('.latest').textContent(), /Redo/);
  const wait = () => page.waitForTimeout(110);
  await select('ABC', 1);
  await click('U04');
  assert.match(await page.locator('.inspect pre').textContent(), /"activeId": "U02"/);
  await click('ساختار');
  await select('ABC', 3);
  assert.match(await page.locator('.selection').textContent(), /Boundary/);
  await type('D');
  await wait();
  assert.equal((await rows())[1][2], '"ABCD"');
  await press('Backspace');
  await wait();
  await select('ABC', 3);
  await type('ب');
  await wait();
  assert.equal((await rows())[2][2], '"ب و "');
  await press('Backspace');
  await wait();
  const eq = paper.locator('.qg-expression');
  await eq.click();
  await field.waitFor();
  await press('Escape');
  await wait();
  assert.equal(await field.count(), 0);
  await eq.click();
  await setFormula('f(-3)');
  assert.deepEqual((await rows())[3], ['U04', '[10,11)', '"f(-3)"']);
  assert.match(await page.locator('.selection').textContent(), /مکان‌نما ۱۱/);
  await press('Control+z');
  await wait();
  assert.deepEqual(await rows(), base);
  await paper.evaluate((el) => {
    const p = el.firstChild;
    window.getSelection().setBaseAndExtent(p.children[1].firstChild, 1, p, 4);
  });
  await wait();
  assert.match(await page.locator('.selection').textContent(), /Range/);
  assert.ok(await page.getByRole('button', { name: 'فرمول', exact: true }).isDisabled());
  await press('Backspace');
  await wait();
  assert.equal(await eq.count(), 0);
  await press('Control+z');
  await wait();
  assert.deepEqual(await rows(), base);
  await click('ویژگی‌ها');
  const restored = JSON.parse(await page.locator('.inspect pre').innerText());
  assert.equal(restored.inspectedId, restored.activeId);
  assert.notEqual(restored.inspectedId, 'U04');
  await click('ساختار');
  await click('پیش‌نمایش');
  await page.locator('.qg-preview math-field').waitFor();
  await shot('preview');
  await press('Escape');
  await wait();
  assert.equal(await page.locator('dialog[open]').count(), 0);
  assert.ok(await paper.evaluate((element) => element === document.activeElement));
  console.log('Boundary, range, formula, preview PASS');
  await page.reload();
  await paper.click();
  await click('وسط');
  await click('فرمول');
  await setFormula('\\frac{1}{2}');
  assert.equal(await eq.count(), 1);
  await paper.evaluate((el) => window.getSelection().setBaseAndExtent(el.firstChild, 1, el.firstChild, 2));
  await wait();
  await paper.evaluate((el) => {
    window.testData = new DataTransfer();
    el.dispatchEvent(
      new ClipboardEvent('copy', { clipboardData: window.testData, bubbles: true, cancelable: true }),
    );
  });
  assert.ok(await page.evaluate(() => window.testData.getData('text/html').includes('data-qg-formula')));
  await paper.evaluate((el) => window.getSelection().collapse(el.firstChild, 2));
  await wait();
  await paper.evaluate((el) =>
    el.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: window.testData, bubbles: true, cancelable: true }),
    ),
  );
  await wait();

  assert.equal(await eq.count(), 2);
  await eq.last().click();
  await setFormula('\\frac{1}{3}');
  assert.equal(await eq.first().getAttribute('aria-label'), 'فرمول \\frac{1}{2}');
  await type(' ادامه');
  assert.match(await paper.innerText(), /ادامه/);
  await press('Enter');
  await type('متن');
  await press('Shift+Enter');
  await type('سطر');
  assert.equal(await paper.locator('p').count(), 2);
  await page.reload();
  await paper.click();
  await type('سرعت 120 km/h است');
  await click('ساختار بند');
  await select('120 km/h', 4, 6);
  await click('پررنگ');
  await wait();
  assert.equal(await paper.locator('strong').innerText(), 'km');
  assert.equal((await rows()).length, 3);
  const scope = page.getByLabel('محدوده');
  await scope.selectOption({ label: 'عبارت' });
  await click('فارسی');
  await wait();
  assert.equal(await paper.locator('[data-local-dir]').innerText(), 'km');
  await click('خودکار');
  await wait();
  assert.equal((await rows()).length, 3);
  await scope.selectOption({ label: 'بند' });
  await click('وسط');
  await scope.selectOption({ label: 'صفحه' });
  await click('English');
  await wait();
  assert.equal(await paper.locator('p').getAttribute('dir'), 'ltr');
  assert.equal(await paper.locator('p').evaluate((p) => p.style.textAlign), 'center');
  console.log('Copy, formatting and inheritance PASS');
  await page.reload();
  await paper.click();
  const sample = 'اگر نقطهٔ A=(-2,4) روی نمودار باشد، مقدار f(-2) را بیابید';
  await paper.evaluate((el, text) => {
    const d = new DataTransfer();
    d.setData('text/plain', text);
    d.setData('text/html', '<table><tr><td>ignored</td></tr></table>');
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true }));
  }, sample);
  await wait();
  assert.equal(await paper.textContent(), sample);
  assert.equal(await eq.count(), 0);
  await click('ساختار بند');
  assert.equal((await rows())[1][2], '"A=(-2,4)"');
  await page.reload();
  await paper.click();
  for (const c of sample) await type(c);
  await wait();
  assert.equal(await paper.textContent(), sample);
  await click('ساختار بند');
  assert.equal((await rows())[1][2], '"A=(-2,4)"');
  await press('Control+End');
  await press('Enter');
  await press('Backspace');
  await wait();
  assert.equal(await paper.locator('p').count(), 1);
  await click('فرمول');
  await field.waitFor();
  await wait();
  await page.keyboard.type('x+2', { delay: 50 });
  assert.equal(await field.evaluate((el) => el.value), 'x+2');
  await shot('math');
  await click('ثبت عبارت');
  await wait();
  assert.equal(await eq.count(), 1);
  await press('Control+z');
  await wait();
  assert.equal(await eq.count(), 0);
  await page.reload();
  await paper.waitFor();
  const locale = page.locator('header select');
  const root = page.locator('html');
  assert.equal(await root.getAttribute('lang'), 'fa');
  assert.equal(await root.getAttribute('dir'), 'rtl');
  assert.equal(await page.title(), 'بانک سؤال | کارگاه طراحی سؤال');
  await locale.focus();
  await press('ArrowDown');
  await press('Enter');
  await page.getByRole('textbox', { name: 'Question text' }).waitFor();
  assert.equal(await root.getAttribute('lang'), 'en');
  assert.equal(await root.getAttribute('dir'), 'ltr');
  assert.equal(await page.title(), 'Question bank | Question editor');
  assert.equal(
    await paper.evaluate((el) => getComputedStyle(el, '::before').content),
    '"Write your question here…"',
  );
  assert.equal(
    await page.getByRole('button', { name: 'Save question' }).getAttribute('title'),
    'Save question (disabled)',
  );
  await click('Formula');
  await field.waitFor();
  assert.equal(await field.getAttribute('aria-label'), 'Math expression');
  await click('Apply expression');
  assert.equal(await page.getByRole('alert').innerText(), 'Complete the formula.');
  await press('Escape');
  await wait();
  await paper.click();
  await type('اگر ABC و ');
  await click('Formula');
  await field.evaluate((el) => {
    el.value = 'f(-2)';
  });
  await click('Apply expression');
  await wait();
  await type(' باشد.');
  await click('Paragraph structure');
  await page.getByLabel('Scope').selectOption({ label: 'Phrase' });
  await select('ABC', 1);
  const original = await rows();
  assert.equal(original.length, 5);
  assert.match(await page.locator('.selection').innerText(), /Cursor 5/);
  assert.equal(await eq.getAttribute('title'), 'Edit formula');
  assert.equal(await paper.locator('p').getAttribute('dir'), 'rtl');
  await shot('english');
  await page.setViewportSize({ width: 360, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360));
  await shot('english-mobile');
  await page.setViewportSize({ width: 1280, height: 840 });
  await locale.selectOption('fa');
  await page.getByRole('textbox', { name: 'صورت سؤال' }).waitFor();
  assert.equal(await scope.inputValue(), 'phrase');
  assert.equal(await scope.locator('option:checked').innerText(), 'عبارت');
  assert.equal(await eq.getAttribute('title'), 'ویرایش فرمول');
  assert.equal(await eq.getAttribute('aria-label'), 'فرمول f(-2)');
  assert.match(await page.locator('.selection').innerText(), /مکان‌نما ۵/);
  assert.deepEqual(await rows(), original);
  await click('بستن');
  await wait();
  await type('ب');
  await locale.selectOption('en');
  await click('Undo');
  await wait();
  await click('Paragraph structure');
  assert.deepEqual(await rows(), original);
  await click('Redo');
  await wait();
  assert.equal((await rows()).length, 7);
  await click('Preview');
  await page.locator('.qg-preview math-field').waitFor();
  assert.equal(await page.locator('.qg-preview .qg-expression').getAttribute('aria-label'), 'Formula f(-2)');
  await page.getByRole('dialog', { name: 'Question preview' }).getByRole('button', { name: 'Close' }).click();
  console.log('Keyboard locale switch, selection, formula labels, history and preview PASS');
  await runChoiceFlow({ page, paper, press, type, click, wait, shot, field });
  const dev = await createServer({ server: { host: '127.0.0.1', port: 4191, hmr: false } });
  try {
    await dev.listen();
    await page.goto(dev.resolvedUrls.local[0] + 'tests/host.html');
    await paper.first().click({ timeout: 15000 });
    assert.equal(await paper.first().getAttribute('aria-label'), 'صورت سؤال');
    assert.equal(await paper.last().getAttribute('aria-label'), 'Question text');
    await type('متن ABC');
    await page.getByRole('button', { name: 'فرمول', exact: true }).first().click();
    await setFormula('x+2');
    assert.equal(await paper.last().textContent(), '');
    await paper.last().click();
    await type('دوم');
    await click('تغییر وضعیت');
    assert.equal(await paper.count(), 1);
    assert.equal(await paper.textContent(), 'دوم');
    await page.locator('.qg-preview math-field').waitFor();
    assert.equal(await page.locator('.qg-preview .qg-expression').getAttribute('aria-label'), 'Formula x+2');
    await click('تغییر وضعیت');
    await paper.first().locator('math-field').waitFor();
    assert.match(await paper.first().textContent(), /متن ABC/);
    console.log('Paste, two editors, detached preview and reopen PASS');
  } finally {
    await dev.close();
  }
  assert.deepEqual(errors, []);
  console.log('Chrome', browser.version(), 'PASS');
} finally {
  await browser.close();
  await server.close();
}
