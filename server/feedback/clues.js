import { db } from '../db.js';
import { spellingInfo } from './spelling.js';
import { WORDS } from '../../src/data/learningData.js';
import { generateJson, geminiEnabled } from '../ai/gemini.js';
import { withinBurst, spendDaily } from '../ai/budget.js';

/*
 * "What it is" clues for practice. Practice tests spelling, not memory, so the learner should
 * always know which word is meant: its word type, what kind of thing it is, and a simple meaning.
 * Sources, in order: the common-misspellings list, the Explore word bank, clues the AI wrote before
 * (saved in word_clues), and finally the AI itself for words nobody has needed yet.
 */

const clean = (s) => (typeof s === 'string' && s.trim() ? s.trim() : null);

/** A meaning must never spell the word out for the learner. */
export function safeMeaning(meaning, word) {
  const m = clean(meaning);
  if (!m || !word) return m;
  const w = word.trim().toLowerCase();
  if (w.length >= 3 && m.toLowerCase().includes(w)) return null;
  return m;
}

const shape = (word, c) => {
  if (!c) return null;
  const out = { pos: clean(c.pos), kind: clean(c.kind), meaning: safeMeaning(c.meaning, word) };
  return out.pos || out.kind || out.meaning ? out : null;
};

/** A clue from the built-in lists or the saved AI clues; null when none is known yet. */
export function knownClue(word) {
  const w = String(word || '').trim().toLowerCase();
  if (!w) return null;
  const listed = spellingInfo(w);
  if (listed) return shape(w, { pos: listed.pos, kind: listed.kind, meaning: listed.meaning });
  const bank = WORDS.find((x) => x.word.toLowerCase() === w);
  if (bank) return shape(w, { pos: bank.pos, kind: null, meaning: bank.definition });
  const saved = db.prepare('SELECT pos, kind, meaning FROM word_clues WHERE word = ?').get(w);
  return saved ? shape(w, saved) : null;
}

const CLUE_SCHEMA = {
  type: 'object',
  properties: {
    clues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          word: { type: 'string' },
          pos: { type: 'string', description: 'noun, verb, adjective, adverb, preposition, conjunction, pronoun or phrase' },
          kind: { type: 'string', description: 'for a noun only: a short everyday category, e.g. "a fruit", "a person", "a place", "a feeling". Empty for other word types.' },
          meaning: { type: 'string', description: 'a simple meaning, B1 English, under 12 words, that does NOT contain the word itself' },
        },
        required: ['word', 'pos', 'kind', 'meaning'],
      },
    },
  },
  required: ['clues'],
};

const SYSTEM = `You write short dictionary clues for English learners who are practising spelling.
The learner must know WHICH word is meant, but the clue must never show how it is spelled:
never write the word itself, its plural, or a word that contains it.
Use simple B1 English. Keep "meaning" under 12 words.`;

/**
 * Clues for several words. Known words answer at once; unknown ones are asked from the AI in one
 * request and saved for next time. Without AI, past the learner's AI limits, or if it fails,
 * unknown words get null (practice still offers the letter hints).
 */
export async function cluesFor(words, userId = null) {
  const list = [...new Set(words.map((w) => String(w || '').trim().toLowerCase()).filter(Boolean))];
  const out = {};
  const missing = [];
  for (const w of list) {
    out[w] = knownClue(w);
    if (!out[w]) missing.push(w);
  }
  if (missing.length === 0 || !geminiEnabled()) return out;
  if (userId != null && (!withinBurst(userId, 'clues') || !spendDaily(userId, 'clues').ok)) return out;

  try {
    const reply = await generateJson({
      system: SYSTEM,
      prompt: `Write a clue for each of these words: ${missing.join(', ')}`,
      schema: CLUE_SCHEMA,
      temperature: 0.2,
      timeoutMs: 20000,
    });
    // The first clue saved for a word wins, so two learners asking at the same moment see the same one.
    const save = db.prepare('INSERT OR IGNORE INTO word_clues (word, pos, kind, meaning) VALUES (?, ?, ?, ?)');
    for (const c of reply.clues || []) {
      const w = String(c.word || '').trim().toLowerCase();
      if (!missing.includes(w)) continue;
      const clue = shape(w, c);
      if (!clue) continue;
      save.run(w, clue.pos, clue.kind, clue.meaning);
      out[w] = knownClue(w);
    }
  } catch (err) {
    console.warn(`[clues] AI clues failed: ${err.message}`);
  }
  return out;
}
