// سناریوی نوع سؤال، صفحه‌کلید گزینه، چیدمان و پیش‌نمایش را روی صفحهٔ ساخت اجرا می‌کند
import assert from 'node:assert/strict';

export async function runChoiceFlow({ page, paper, press, type, click, wait, shot, field }) {
  await page.reload();
  await paper.waitFor();
  assert.ok((await paper.evaluate((el) => el.getBoundingClientRect().height)) >= 265);
  await page.locator('select[aria-label="نوع سؤال"]').selectOption('multipleChoice');
  const choice = page.locator('[data-choice-id] .tiptap');
  await choice.first().waitFor();
  assert.equal(await choice.count(), 1);
  const emptyLayout = await page.evaluate(() => {
    const stem = document.querySelector('.qg-stem .qg-paper');
    const row = document.querySelector('[data-choice-id]');
    const box = row.querySelector('.qg-paper');
    const placeholder = getComputedStyle(box, '::before');
    return {
      stemHeight: stem.getBoundingClientRect().height,
      rowWidth: row.getBoundingClientRect().width,
      boxWidth: box.getBoundingClientRect().width,
      boxHeight: box.getBoundingClientRect().height,
      placeholderHeight: Number.parseFloat(placeholder.height),
    };
  });
  assert.ok(emptyLayout.stemHeight < 100, 'stem reserved ' + emptyLayout.stemHeight);
  assert.ok(emptyLayout.boxWidth > emptyLayout.rowWidth * 0.7, 'choice box ' + emptyLayout.boxWidth);
  assert.ok(
    emptyLayout.placeholderHeight <= emptyLayout.boxHeight,
    'placeholder overflow ' + emptyLayout.placeholderHeight,
  );
  await page.getByLabel('چیدمان گزینه‌ها').selectOption('horizontal');
  const horizontalEmpty = await page.evaluate(() => {
    const row = document.querySelector('[data-choice-id]');
    const box = row.querySelector('.qg-paper');
    const add = document.querySelector('.qg-choice-add');
    return {
      rowWidth: row.getBoundingClientRect().width,
      boxWidth: box.getBoundingClientRect().width,
      addBelow: add.getBoundingClientRect().top >= row.getBoundingClientRect().bottom - 1,
    };
  });
  assert.ok(horizontalEmpty.boxWidth > horizontalEmpty.rowWidth * 0.7, 'horizontal box ' + horizontalEmpty.boxWidth);
  assert.ok(horizontalEmpty.addBelow, 'add button beside choice');
  await page.getByLabel('چیدمان گزینه‌ها').selectOption('vertical');
  await page.locator('.qg-stem .tiptap').click();
  await type('سطر یک');
  await press('Enter');
  await type('سطر دو');
  await press('Enter');
  await type('سطر سه');
  assert.ok(
    (await page.locator('.qg-stem .qg-paper').evaluate((el) => el.getBoundingClientRect().height)) >
      emptyLayout.stemHeight + 20,
  );
  await choice.first().click();
  await type('گزینه یک');
  await press('Tab');
  await wait();
  await choice.nth(1).waitFor();
  await type('گزینه دو');
  await press('Enter');
  await wait();
  await choice.nth(2).waitFor();
  await press('Backspace');
  await page.waitForTimeout(120);
  assert.equal(await choice.count(), 2);
  await press('Enter');
  await choice.nth(2).waitFor();
  await press('Shift+Enter');
  await type('سطر');
  assert.match(await choice.nth(2).innerText(), /سطر/);
  await press('Shift+Tab');
  await wait();
  await type('ب');
  assert.match(await choice.nth(1).innerText(), /ب/);
  assert.equal(await choice.count(), 3);
  assert.equal(await page.locator('[data-choice-id]').nth(0).locator('.qg-choice-label').innerText(), 'الف');
  const ids = await page.locator('[data-choice-id]').evaluateAll((nodes) => nodes.map((n) => n.dataset.choiceId));
  await page.getByLabel('چیدمان گزینه‌ها').selectOption('horizontal');
  await page.getByLabel('شیوه گزینه‌بندی').selectOption('latinUpper');
  assert.equal(await page.locator('[data-choice-id]').nth(0).locator('.qg-choice-label').innerText(), 'A');
  assert.deepEqual(
    await page.locator('[data-choice-id]').evaluateAll((nodes) => nodes.map((n) => n.dataset.choiceId)),
    ids,
  );
  assert.match(await choice.first().innerText(), /گزینه یک/);
  await click('فرمول');
  await field.waitFor();
  await field.evaluate((el) => {
    el.value = 'x+1';
  });
  await click('ثبت عبارت');
  await wait();
  assert.equal(await choice.nth(1).locator('.qg-expression').count(), 1);
  await page.locator('select[aria-label="نوع سؤال"]').selectOption('descriptive');
  assert.equal(await choice.count(), 0);
  await page.locator('select[aria-label="نوع سؤال"]').selectOption('multipleChoice');
  await choice.first().waitFor();
  assert.equal(await choice.count(), 3);
  assert.match(await choice.first().innerText(), /گزینه یک/);
  assert.equal(await choice.nth(1).locator('.qg-expression').count(), 1);
  await click('پیش‌نمایش');
  await page.locator('.qg-preview-choices.horizontal').waitFor();
  assert.equal(await page.locator('.qg-preview-choice').count(), 3);
  assert.equal(await page.locator('.qg-preview-choice .qg-choice-label').first().innerText(), 'A');
  assert.equal(await page.locator('.qg-preview-choice').nth(1).locator('.qg-expression').count(), 1);
  await page.setViewportSize({ width: 360, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360));
  await shot('choices-mobile');
  await page.setViewportSize({ width: 1280, height: 840 });
  await shot('choices-desktop');
  await press('Escape');
  assert.match(await choice.nth(2).innerText(), /سطر/);
  assert.match(await choice.nth(1).innerText(), /ب/);
  await choice.nth(2).click();
  await type('ک');
  assert.match(await choice.nth(2).innerText(), /ک/);
  console.log('Question type, choices, layout, labels and preview PASS');
}
