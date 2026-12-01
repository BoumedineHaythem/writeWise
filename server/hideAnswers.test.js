import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hideAnswers, isIndirect } from '../src/utils/corrections.js';

const corrections = [
  { original: 'recieve', suggestion: 'receive', type: 'spelling' },
  { original: 'freind', suggestion: 'friend', type: 'spelling' },
  { original: 'i', suggestion: 'I', type: 'grammar' },
];
const hidden = (c) => isIndirect(c);

test('hides spelling answers in a score note that names the mistake', () => {
  const note = 'Check your spelling: “recieve” → “receive”, “freind” → “friend”. The pronoun “I” is always written with a capital letter.';
  assert.equal(
    hideAnswers(note, corrections, hidden),
    'Check your spelling: “recieve” → “?”, “freind” → “?”. The pronoun “I” is always written with a capital letter.'
  );
});

test('leaves the fix alone when the note does not mention the mistake', () => {
  const note = 'Write to a friend about your weekend.';
  assert.equal(hideAnswers(note, corrections, hidden), note);
});

test('only replaces whole words', () => {
  const note = 'You wrote recieve; receiver and receives are different words.';
  assert.equal(hideAnswers(note, corrections, hidden), note);
});

test('shows everything once answers are revealed', () => {
  const note = '“recieve” → “receive”';
  assert.equal(hideAnswers(note, corrections, () => false), note);
});
