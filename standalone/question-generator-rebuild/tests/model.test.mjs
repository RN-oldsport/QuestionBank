// پذیرش نوع آزمایشی، سند و مرز وابستگی
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { registry } from '../src/editor/units/registry.ts';
import { validDocument, toDoc } from '../src/models/bridge.ts';
import { defaults, inherited } from '../src/editor/direction/layout.ts';
test('register and edit a synthetic type', () => {
  const units = registry();
  const fake = {
    type: 'Sample',
    creation: 'toolbar',
    commands: ['add'],
    validate: (x) => typeof x === 'number',
    edit: (v, save) => save(v + 1),
    preview: (v) => '#' + v,
  };
  units.register(fake);
  const list = [];
  const insert = (v) => list.push({ type: units.get('Sample', v).type, value: v });
  insert(8);
  const u = list[0];
  const module = units.get(u.type, u.value);
  module.edit(u.value, (v) => (u.value = v));
  assert.equal(module.preview(u.value), '#9');
  assert.throws(() => units.register(fake));
  assert.throws(() => units.get('Sample', {}));
  assert.throws(() => units.get('Unknown', 1));
});
test('validate and reopen text, marks, break and math', () => {
  const units = [
    {
      type: 'TextUnit',
      value: { language: 'fa', direction: 'auto', runs: [{ text: 'می‌رود', format: { bold: true } }] },
    },
    { type: 'softBreak' },
    { type: 'MathUnit', value: { latex: 'x' } },
  ];
  const doc = {
    page: defaults,
    content: { ...inherited, paragraphs: [{ ...inherited, style: 'paragraph', units }] },
  };
  assert.ok(validDocument(doc));
  const block = toDoc(doc).content[0];
  assert.deepEqual(
    block.content.map((x) => x.type),
    ['text', 'hardBreak', 'formula'],
  );
  assert.equal(block.content[0].marks[0].type, 'bold');
  units[2].value.latex = '\\href{a}{b}';
  assert.equal(validDocument(doc), false);
  units.push({ type: 'Other' });
  assert.equal(validDocument(doc), false);
  assert.equal(validDocument(null), false);
});
test('no legacy source or runtime dependency', () => {
  for (const file of readdirSync('src', { recursive: true }).filter((x) => /\.(tsx?|css)$/.test(x))) {
    assert.doesNotMatch(
      readFileSync('src/' + file, 'utf8'),
      /editor-demo|standalone\/|Downloads|https?:\/\//i,
    );
  }
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  assert.ok(!Object.values(lock.packages).some((p) => p.link || p.resolved?.startsWith('file:')));
});
