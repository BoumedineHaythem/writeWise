import { Router } from 'express';
import { z } from 'zod';
import { db, transaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { parseBody, asyncRoute } from '../errors.js';
import { knownClue, cluesFor } from '../feedback/clues.js';
import { spellingInfo, STARTER_WORDS, SPELLING_PATTERNS, patternFor } from '../feedback/spelling.js';
import { getGrammarRule } from '../../src/data/grammarRules.js';
import { getWord, maskWord } from '../../src/data/learningData.js';
import { locateCorrections, sentenceAround } from '../../src/utils/corrections.js';

/** A grammar point becomes practice once the learner has made that mistake in this many pieces. */
export const GRAMMAR_MIN_PIECES = 2;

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

/** Per session, the corrections the learner flagged as wrong (original text, lowercase). */
function challengedBySession(userId) {
  const map = new Map();
  for (const r of db.prepare('SELECT session_id, original FROM correction_challenges WHERE user_id = ?').all(userId)) {
    if (!map.has(r.session_id)) map.set(r.session_id, new Set());
    map.get(r.session_id).add(String(r.original).toLowerCase());
  }
  return map;
}

export function practiceState(userId) {
  const now = nowIso();
  const challenged = challengedBySession(userId);
  const isChallenged = (sessionId, original) => Boolean(challenged.get(sessionId)?.has(String(original).toLowerCase()));
  const sessions = db
    .prepare('SELECT id, text, feedback_json, created_at FROM writing_sessions WHERE user_id = ? ORDER BY created_at, id')
    .all(userId);

  // Collect each misspelled word across all writing, newest occurrence wins for the example sentence.
  const byWord = new Map();
  for (const s of sessions) {
    const mistakes = JSON.parse(s.feedback_json).mistakes || [];
    for (const m of mistakes) {
      const word = String(m.word || '').toLowerCase().trim();
      const mistake = String(m.mistake || '').trim();
      if (!word || !mistake || word === mistake.toLowerCase() || isChallenged(s.id, mistake)) continue;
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
    const mistake = e.mistake ?? info?.misspellings[0] ?? null;
    const clue = knownClue(e.word);
    const pattern = mistake ? patternFor(mistake, e.word) : null;
    return {
      id: e.word,
      word: e.word,
      mistake,
      count: e.count ?? 0,
      lastSeen: e.lastSeen ?? null,
      // what the word is, so practice tests spelling rather than memory
      meaning: clue?.meaning ?? null,
      pos: clue?.pos ?? null,
      wordKind: clue?.kind ?? null,
      // the spelling rule behind this learner's own mistake, used as a hint
      tip: pattern ? { title: pattern.title, rule: pattern.rule } : null,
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

  // Grammar: the same grammar point mistaken in 2+ pieces → correct a sentence from your own writing.
  const byRule = new Map();
  for (const s of sessions) {
    const fb = JSON.parse(s.feedback_json);
    for (const c of fb.corrections || []) {
      if (c.type !== 'grammar' || !getGrammarRule(c.rule) || isChallenged(s.id, c.original)) continue;
      const range = locateCorrections(s.text, [c])[0];
      if (!range) continue;
      const parts = sentenceAround(s.text, range);
      const g = byRule.get(c.rule) || { rule: c.rule, pieces: new Set(), count: 0 };
      g.pieces.add(s.id);
      g.count += 1;
      g.lastSeen = s.created_at;
      g.example = {
        sentence: (parts.before + parts.mistake + parts.after).trim(),
        expected: (parts.before + c.suggestion + parts.after).trim(),
        original: c.original,
        suggestion: c.suggestion,
      };
      byRule.set(c.rule, g);
    }
  }
  const grammarPool = [...byRule.values()]
    .filter((g) => g.pieces.size >= GRAMMAR_MIN_PIECES)
    .map((g) => {
      const key = `grammar:${g.rule}`;
      const st = wordState(results.get(key), g.lastSeen, now);
      const info = getGrammarRule(g.rule);
      return {
        st,
        card: {
          id: key,
          kind: 'grammar',
          rule: g.rule,
          label: info.label,
          ruleText: info.rule,
          modelWrong: info.wrong,
          modelRight: info.right,
          pieces: g.pieces.size,
          count: g.count,
          ...g.example,
          stage: st.stage,
          dueAt: st.dueAt,
        },
      };
    });

  // Spelling patterns shared by 2+ of the learner's own misspellings → a mini-lesson.
  const byPattern = new Map();
  for (const e of own) {
    const p = e.mistake && patternFor(e.mistake, e.word);
    if (!p) continue;
    const list = byPattern.get(p.id) || [];
    list.push({ word: e.word, mistake: e.mistake, mastered: isMastered(e) });
    byPattern.set(p.id, list);
  }
  const patterns = SPELLING_PATTERNS.filter((p) => (byPattern.get(p.id) || []).length >= 2).map((p) => ({
    id: p.id,
    title: p.title,
    rule: p.rule,
    family: p.family,
    yourWords: byPattern.get(p.id),
  }));

  // Saved flashcards: recalled from their meaning, on the same spaced schedule.
  const cardRows = db.prepare('SELECT word_id FROM flashcards WHERE user_id = ? ORDER BY created_at, rowid').all(userId);
  const cardPool = cardRows
    .map((r) => getWord(r.word_id))
    .filter(Boolean)
    .map((w) => {
      const key = `card:${w.id}`;
      const st = wordState(results.get(key), null, now);
      return {
        st,
        card: {
          id: key,
          wordId: w.id,
          word: w.word,
          pos: w.pos,
          level: w.level,
          definition: w.definition,
          example: w.example,
          sentence: maskWord(w.example, w.word),
          stage: st.stage,
          dueAt: st.dueAt,
        },
      };
    });

  return {
    cards: {
      due: cardPool.filter((x) => x.st.due).map((x) => x.card),
      later: cardPool.filter((x) => !x.st.due && !x.st.mastered).map((x) => x.card),
      mastered: cardPool.filter((x) => x.st.mastered).map((x) => x.card),
    },
    patterns,
    grammar: grammarPool.filter((x) => x.st.due).map((x) => x.card),
    grammarLater: grammarPool.filter((x) => !x.st.due && !x.st.mastered).map((x) => x.card),
    grammarMastered: grammarPool.filter((x) => x.st.mastered).map((x) => x.card.label),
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

const CluesSchema = z.object({
  words: z.array(z.string().trim().toLowerCase().min(1).max(60)).min(1).max(30),
});

/** Clues for practice words that came without one (the AI writes them once; they are saved for everyone). */
router.post(
  '/practice/clues',
  asyncRoute(async (req, res) => {
    const { words } = parseBody(CluesSchema, req.body);
    res.json({ clues: await cluesFor(words, req.user.id) });
  })
);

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
    const fb = JSON.parse(s.feedback_json);
    for (const m of fb.mistakes || []) {
      const w = String(m.word || '').toLowerCase().trim();
      if (w) seen[w] = s.created_at;
    }
    for (const c of fb.corrections || []) if (c.type === 'grammar' && c.rule) seen[`grammar:${c.rule}`] = s.created_at;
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
