// برچسب نمایشی از ترتیب می‌آید و شناسه را عوض نمی‌کند
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choiceLabel, createChoice, nextChoiceId, canAddChoice } from '../src/models/choices.ts';
import { MAX_CHOICES } from '../src/models/choices.constants.ts';

test('labels follow order for every scheme', () => {
  assert.deepEqual(
    [0, 1, 2].map((i) => choiceLabel('persianDigits', i)),
    ['۱', '۲', '۳'],
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => choiceLabel('abjad', i)),
    ['الف', 'ب', 'ج'],
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => choiceLabel('latinLower', i)),
    ['a', 'b', 'c'],
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => choiceLabel('latinUpper', i)),
    ['A', 'B', 'C'],
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => choiceLabel('digits', i)),
    ['1', '2', '3'],
  );
});
test('choice ids stay independent of display order', () => {
  const first = createChoice();
  const second = createChoice([first]);
  assert.equal(first.id, 'C01');
  assert.equal(second.id, 'C02');
  assert.equal(nextChoiceId([second, first]), 'C03');
  assert.equal(canAddChoice(MAX_CHOICES), false);
  assert.equal(canAddChoice(MAX_CHOICES - 1), true);
});
