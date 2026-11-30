import { Router } from 'express';
import { z } from 'zod';
import { db, transaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { parseBody } from '../errors.js';
import { spellingInfo, STARTER_WORDS } from '../feedback/spelling.js';

/**
 * Spelling practice built from the mistakes found in the user's own writing.
 * Mastery uses successive relearning: a word must be recalled correctly in MASTERY_SESSIONS
 * separate sessions on different days (day 1, day 3, day 7). Each correct recall schedules the
 * next one; only a recall on or after the due day counts. A wrong answer moves the word back a step
 * and makes it due again. Misspelling it in new writing starts it over.
 */
const router = Router();
router.use('/practice', requireAuth);

export const MASTERY_SESSIONS = 3;
// days until the next review after the 1st and 2nd spaced success (day 1 → day 3 → day 7)
const GAP_DAYS = [2, 4];
const DAY = 864e5;

/** Start of the UTC day `days` after `iso`: any time on that day counts as on time. */
function dayStart(iso, days) {
  const d = new Date(Date.parse(iso) + days * DAY);
  return `${d.toISOString().slice(0, 10)}T00:00:00.000Z`;
}

/**
 * A word's practice state as it stands now. `row` is its spelling_practice row (or undefined),
 * `lastSeen` when it was last misspelled in writing (or null for starter words).
 */
export function wordState(row, lastSeen, now) {
  const fresh = !row || (lastSeen && (!row.last_correct_at || row.last_correct_at < lastSeen));
  const stage = fresh ? 0 : row.stage;
  const dueAt = fresh ? null : row.due_at;
  return {
    stage,
    dueAt,
    mastered: stage >= MASTERY_SESSIONS,
    due: stage < MASTERY_SESSIONS && (!dueAt || dueAt <= now),
  };
}

/** The new state after one answer. */
export function nextState(state, correct, now) {
  if (!correct) return { stage: Math.max(0, state.stage - 1), dueAt: now, counted: false };
  if (!state.due) return { stage: state.stage, dueAt: state.dueAt, counted: false }; // extra practice, not due yet
  const stage = state.stage + 1;
  return { stage, dueAt: stage >= MASTERY_SESSIONS ? null : dayStart(now, GAP_DAYS.at(stage - 1)), counted: true };
}

const nowIso = () => db.prepare("SELECT strftime('%Y-%m-%dT%H:%M:%fZ', 'now') AS now").get().now;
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
  const now = nowIso();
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
  const stateOf = (e) => wordState(results.get(e.word), e.lastSeen ?? null, now);
  const isMastered = (e) => stateOf(e).mastered;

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
      stage: stateOf(e).stage,
      dueAt: stateOf(e).dueAt,
    };
  };

  // No mistakes of their own yet: start with common learner misspellings.
  const starter = own.length === 0;
  const pool = (starter ? STARTER_WORDS.map((w) => ({ word: w })) : own)
    .filter((e) => !isMastered(e))
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || ((b.lastSeen ?? '') > (a.lastSeen ?? '') ? 1 : -1))
    .map((e) => ({ card: toCard(e, !starter), due: stateOf(e).due }))
    // a card needs a sentence to blank out
    .filter((x) => x.card.sentence);

  return {
    words: pool.filter((x) => x.due).map((x) => x.card), // due today: this is the practice round
    later: pool
      .filter((x) => !x.due)
      .map((x) => x.card)
      .sort((a, b) => (a.dueAt < b.dueAt ? -1 : 1)),
    starter,
    totalMistakes: own.length,
    mastered: own.filter(isMastered).map((e) => e.word),
    masterySessions: MASTERY_SESSIONS,
  };
}

router.get('/practice', (req, res) => res.json(practiceState(req.user.id)));

const ResultsSchema = z.object({
  results: z
    .array(z.object({ word: z.string().trim().toLowerCase().min(1).max(60), correct: z.boolean() }))
    .min(1)
    .max(200),
});

/** When each word was last misspelled in this user's writing. */
function lastSeenByWord(userId) {
  const seen = {};
  for (const s of db.prepare('SELECT feedback_json, created_at FROM writing_sessions WHERE user_id = ? ORDER BY created_at, id').all(userId)) {
    for (const m of JSON.parse(s.feedback_json).mistakes || []) {
      const w = String(m.word || '').toLowerCase().trim();
      if (w) seen[w] = s.created_at;
    }
  }
  return seen;
}

router.post('/practice/results', (req, res) => {
  const { results } = parseBody(ResultsSchema, req.body);
  // Timestamps come from SQLite, the same clock that stamps writing sessions, so they compare exactly.
  const now = nowIso();
  const seen = lastSeenByWord(req.user.id);
  transaction(() => {
    const get = db.prepare('SELECT * FROM spelling_practice WHERE user_id = ? AND word = ?');
    const upsert = db.prepare(`
      INSERT INTO spelling_practice (user_id, word, stage, due_at, streak, attempts, last_correct_at, last_practiced_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
      ON CONFLICT(user_id, word) DO UPDATE SET
        stage = excluded.stage,
        due_at = excluded.due_at,
        streak = excluded.streak,
        attempts = attempts + 1,
        last_correct_at = COALESCE(excluded.last_correct_at, last_correct_at),
        last_practiced_at = excluded.last_practiced_at`);
    for (const r of results) {
      const row = get.get(req.user.id, r.word);
      const next = nextState(wordState(row, seen[r.word] ?? null, now), r.correct, now);
      const streak = r.correct ? (row?.streak ?? 0) + 1 : 0;
      upsert.run(req.user.id, r.word, next.stage, next.dueAt, streak, next.counted ? now : null, now);
    }
  });
  res.json(practiceState(req.user.id));
});

export default router;
