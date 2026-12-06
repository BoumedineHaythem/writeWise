import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_PATH = ':memory:';
process.env.GEMINI_API_KEY = '';
const { db } = await import('./db.js');
const { knownClue, cluesFor, safeMeaning } = await import('./feedback/clues.js');

test('a meaning that contains the word is dropped, so it never shows the spelling', () => {
  assert.equal(safeMeaning('A friendly person', 'friend'), null);
  assert.equal(safeMeaning('A person you know well and like', 'friend'), 'A person you know well and like');
});

test('common misspelled words come with word type, kind and meaning', () => {
  assert.deepEqual(knownClue('Friend'), { pos: 'noun', kind: 'a person', meaning: 'a person you know well and like' });
  const c = knownClue('definitely');
  assert.equal(c.pos, 'adverb');
  assert.equal(c.kind, null);
  assert.ok(c.meaning);
});

test('clues written before by the AI are reused from the database', () => {
  db.prepare('INSERT INTO word_clues (word, pos, kind, meaning) VALUES (?, ?, ?, ?)').run('banana', 'noun', 'a fruit', 'a long yellow fruit');
  assert.deepEqual(knownClue('banana'), { pos: 'noun', kind: 'a fruit', meaning: 'a long yellow fruit' });
});

test('without AI, unknown words get no clue instead of an error', async () => {
  const out = await cluesFor(['friend', 'zxqwv']);
  assert.equal(out.friend.kind, 'a person');
  assert.equal(out.zxqwv, null);
});

test('a clue already saved is kept: the first one wins', () => {
  db.prepare('INSERT OR IGNORE INTO word_clues (word, pos, kind, meaning) VALUES (?, ?, ?, ?)').run('mango', 'noun', 'a fruit', 'a sweet tropical fruit');
  db.prepare('INSERT OR IGNORE INTO word_clues (word, pos, kind, meaning) VALUES (?, ?, ?, ?)').run('mango', 'noun', 'a fruit', 'a different meaning');
  assert.equal(knownClue('mango').meaning, 'a sweet tropical fruit');
});
