import { Router } from 'express';
import { z } from 'zod';
import { db, transaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { parseBody } from '../errors.js';
import { spellingInfo, STARTER_WORDS } from '../feedback/spelling.js';

/**
 * Spelling practice built from the mistakes found in the user's own writing.
 * A word counts as mastered after MASTERY_STREAK correct answers in a row,
 * and comes back if it is misspelled again in a later piece of writing.
 */
const router = Router();
router.use('/practice', requireAuth);

export const MASTERY_STREAK = 2;
const BLANK = '____';

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The sentence from the user's writing that contains the mistake, with the mistake blanked out. */
function sentenceWithBlank(text, mistake) {
  const re = new RegExp(`\\b${escapeRe(mistake)}\\b`, 'i');
  const sentences = String(text).replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/);
  const found = sentences.find((s) => re.test(s));
  if (!found) return null;
  let words = found.trim().split(' ');
  if (words.length > 30) {
    // keep a window of words around the mistake so the sentence stays readable
    const at = words.findIndex((w) => re.test(w));
    const start = Math.max(0, at - 12);
    words = [start > 0 ? '…' : '', ...words.slice(start, at + 13), at + 13 < words.length ? '…' : ''].filter(Boolean);
  }
  return words.join(' ').replace(re, BLANK);
}

function exampleWithBlank(example, word) {
  return example.replace(new RegExp(`\\b${escapeRe(word)}\\b`, 'i'), BLANK);
}

export function practiceState(userId) {
  const sessions = db
    .prepare('SELECT text, feedback_json, created_at FROM writing_sessions WHERE user_id = ? ORDER BY created_at, id')
    .all(userId);

  // Collect each misspelled word across all writing, newest occurrence wins for the example sentence.
  const byWord = new Map();
  for (const s of sessions) {
    const mistakes = JSON.parse(s.feedback_json).mistakes || [];
    for (const m of mistakes) {
      const word = String(m.word || '').toLowerCase().trim();
      const mistake = String(m.mistake || '').trim();
      if (!word || !mistake || word === mistake.toLowerCase()) continue;
      const entry = byWord.get(word) || { word, count: 0 };
      entry.count += 1;
      entry.mistake = mistake.toLowerCase();
      entry.lastSeen = s.created_at;
      entry.sentence = sentenceWithBlank(s.text, mistake) || entry.sentence;
      byWord.set(word, entry);
    }
  }

  const results = new Map(
    db.prepare('SELECT * FROM spelling_practice WHERE user_id = ?').all(userId).map((r) => [r.word, r])
  );
  const isMastered = (e) => {
    const r = results.get(e.word);
    return Boolean(r && r.streak >= MASTERY_STREAK && r.last_correct_at && r.last_correct_at >= e.lastSeen);
  };

  const own = [...byWord.values()];
  const toCard = (e, fromYourWriting) => {
    const info = spellingInfo(e.word);
    return {
      id: e.word,
      word: e.word,
      mistake: e.mistake ?? info?.misspellings[0] ?? null,
      count: e.count ?? 0,
      lastSeen: e.lastSeen ?? null,
      meaning: info?.meaning ?? null,
      sentence: e.sentence ?? (info ? exampleWithBlank(info.example, info.word) : null),
      fromYourWriting,
      streak: results.get(e.word)?.streak ?? 0,
    };
  };

  const active = own
    .filter((e) => !isMastered(e))
    .sort((a, b) => b.count - a.count || (b.lastSeen > a.lastSeen ? 1 : -1))
    .map((e) => toCard(e, true))
    // a card needs a sentence to blank out
    .filter((c) => c.sentence);

  // No mistakes of their own yet: start with common learner misspellings.
  const starter = own.length === 0;
  const words = starter
    ? STARTER_WORDS.map((w) => toCard({ word: w }, false)).filter((c) => (results.get(c.word)?.streak ?? 0) < MASTERY_STREAK)
    : active;

  return {
    words,
    starter,
    totalMistakes: own.length,
    mastered: own.filter(isMastered).map((e) => e.word),
    masteryStreak: MASTERY_STREAK,
  };
}

router.get('/practice', (req, res) => res.json(practiceState(req.user.id)));

const ResultsSchema = z.object({
  results: z
    .array(z.object({ word: z.string().trim().toLowerCase().min(1).max(60), correct: z.boolean() }))
    .min(1)
    .max(200),
});

router.post('/practice/results', (req, res) => {
  const { results } = parseBody(ResultsSchema, req.body);
  // Timestamps come from SQLite, the same clock that stamps writing sessions, so they compare exactly.
  const { now } = db.prepare("SELECT strftime('%Y-%m-%dT%H:%M:%fZ', 'now') AS now").get();
  transaction(() => {
    const upsert = db.prepare(`
      INSERT INTO spelling_practice (user_id, word, streak, attempts, last_correct_at, last_practiced_at)
      VALUES (?, ?, ?, 1, ?, ?)
      ON CONFLICT(user_id, word) DO UPDATE SET
        streak = CASE WHEN excluded.streak = 1 THEN streak + 1 ELSE 0 END,
        attempts = attempts + 1,
        last_correct_at = COALESCE(excluded.last_correct_at, last_correct_at),
        last_practiced_at = excluded.last_practiced_at`);
    for (const r of results) upsert.run(req.user.id, r.word, r.correct ? 1 : 0, r.correct ? now : null, now);
  });
  res.json(practiceState(req.user.id));
});

export default router;
