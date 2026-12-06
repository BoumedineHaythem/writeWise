import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patternFor } from './feedback/spelling.js';

const ruleFor = (mistake, word) => patternFor(mistake, word)?.id ?? null;

test('plurals ending in -o take the -es rule, not the silent e', () => {
  assert.equal(ruleFor('tomatos', 'tomatoes'), 'plural-es');
  assert.equal(ruleFor('potatos', 'potatoes'), 'plural-es');
  assert.equal(ruleFor('boxs', 'boxes'), 'plural-es');
});

test('a missing e in the middle of a word is a letter you do not hear', () => {
  assert.equal(ruleFor('vegtables', 'vegetables'), 'unheard-letters');
  assert.equal(ruleFor('goverment', 'government'), 'unheard-letters');
});

test('the silent e rule still covers an e before an ending', () => {
  assert.equal(ruleFor('arguement', 'argument'), 'silent-e');
  assert.equal(ruleFor('truely', 'truly'), 'silent-e');
  assert.equal(ruleFor('noticable', 'noticeable'), 'silent-e');
  assert.equal(ruleFor('writeing', 'writing'), 'silent-e');
});

test('the other rules are unchanged', () => {
  assert.equal(ruleFor('recieve', 'receive'), 'ie-ei');
  assert.equal(ruleFor('accomodate', 'accommodate'), 'double-letters');
  assert.equal(ruleFor('definately', 'definitely'), 'unclear-vowels');
  assert.equal(ruleFor('becuase', 'because'), 'swapped-letters');
});
