// بررسی ساختار سورس و مرز ترجمه‌ها در کنار آزمون رفتاری مرورگر
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname } from 'node:path';

const files = readdirSync('src', { recursive: true })
  .filter((name) => /\.(tsx?|css)$/.test(name))
  .map((name) => [name, readFileSync('src/' + name, 'utf8')]);

test('project declarations use prefixed names and owner files', () => {
  const issues = [];
  for (const [file, code] of files) {
    for (const [, kind, name] of code.matchAll(/^(?:export )?(interface|type|enum) (\w+)\b/gm)) {
      if (
        !file.endsWith('.types.ts') ||
        !name.startsWith(kind[0].toUpperCase()) ||
        !/[A-Z]/.test(name[1] ?? '')
      ) {
        issues.push([file, name]);
      }
    }
    if (
      !file.startsWith('i18n') &&
      !file.endsWith('.constants.ts') &&
      /^(?:export )?const \w+\s*(?:: [^=\n]+)?= (?:\[|\/[^/]|['"]|\d)/m.test(code)
    )
      issues.push([file, 'fixed module value']);
    if (file.endsWith('.constants.ts')) {
      for (const [, name] of code.matchAll(/^(?:export )?const (\w+)/gm)) {
        if (!/^[A-Z][A-Z_0-9]*$/.test(name)) issues.push([file, name]);
      }
    }
    if (file.endsWith('.tsx')) {
      for (const [, name] of code.matchAll(/^(?:export )?function ([A-Z]\w*)\(/gm)) {
        if (basename(file) !== name + '.tsx' || basename(dirname(file)) !== name) issues.push([file, name]);
      }
      if (/function [A-Z]\w*\(\s*(?:\{[^}]*\}|\w+)\s*:\s*\{/.test(code)) issues.push([file, 'inline props']);
    }
  }
  assert.deepEqual(issues, []);
});

test('visible phrases belong to the locale catalogs', () => {
  for (const [file, code] of [...files, ['index.html', readFileSync('index.html', 'utf8')]]) {
    if (file.startsWith('i18n')) continue;
    const source = code.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(
      source,
      /['"\x60][^'"\x60\n]*[\u0600-\u06ff]|(?:aria-label|title|placeholder)="[A-Za-z]|<title>[^<]+/u,
      file,
    );
    if (file.endsWith('.tsx')) assert.doesNotMatch(source, /(?<!=)>\s*[\p{L}][^<{\n]*</u, file);
  }
});

test('catalog keys, localized counts and dynamic labels agree', async () => {
  const { LOCALES, DEFAULT_LOCALE } = await import('../src/i18n/i18n.constants.ts');
  const { fa, en } = LOCALES;
  assert.equal(DEFAULT_LOCALE, 'fa');
  assert.deepEqual(Object.keys(fa.messages).sort(), Object.keys(en.messages).sort());
  assert.equal(fa.messages.counts(12, 1), '۱۲ واژه · ۱ فرمول');
  assert.equal(en.messages.counts(1, 2), '1 word · 2 formulas');
  assert.equal(en.messages.formulaLabel('f(-2)'), 'Formula f(-2)');
  assert.equal(fa.messages.formulaLabel('f(-2)'), 'فرمول f(-2)');
});

test('component, type and constant sections have standard labels and order', () => {
  const order = [
    'Imports',
    'Module Constants',
    'Props',
    'Consts',
    'States',
    'Custom Hooks',
    'Data Providers',
    'Derived Values and Memos',
    'Methods',
    'Effects',
    'Template',
    'Exports',
  ];
  for (const [file, code] of files) {
    const component = file.endsWith('.tsx') && /function [A-Z]\w*\(/.test(code);
    const types = file.endsWith('.types.ts');
    if (!component && !types && !file.endsWith('.constants.ts')) continue;
    const sections = [...code.matchAll(/^([ ]*)\/\*\*\r?\n\1 \* (.+)\r?\n\1 \* _{122}\r?\n\1 \*\/$/gm)].map(
      (match) => match[2].trim(),
    );
    const labels = types ? ['Imports', 'Types and Interfaces', 'Exports'] : order;
    assert.ok(
      sections.includes(types ? 'Types and Interfaces' : component ? 'Template' : 'Module Constants'),
      file,
    );
    if (/^import /m.test(code)) assert.ok(sections.includes('Imports'), file);
    if (component && /function \w+\(\s*\{/.test(code)) assert.ok(sections.includes('Props'), file);
    assert.deepEqual(
      sections,
      labels.filter((label) => sections.includes(label)),
      file,
    );
  }
});
