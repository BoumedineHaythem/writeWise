import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

if (config.dbPath !== ':memory:') {
  fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
}

export const db = new DatabaseSync(config.dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    weekly_goal   INTEGER NOT NULL DEFAULT 3,
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS auth_tokens (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS writing_sessions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prompt      TEXT NOT NULL,
    text        TEXT NOT NULL,
    blocks_json TEXT,
    word_count  INTEGER NOT NULL,
    focus_area  TEXT NOT NULL,
    scores_json TEXT NOT NULL,
    feedback_json TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON writing_sessions(user_id, created_at);

  CREATE TABLE IF NOT EXISTS flashcards (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    word_id    TEXT NOT NULL,
    known      INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, word_id)
  );

  CREATE TABLE IF NOT EXISTS practice_words (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    word_id    TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, word_id)
  );

  -- Spelling practice results, per correct word. streak = correct answers in a row.
  CREATE TABLE IF NOT EXISTS spelling_practice (
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    word            TEXT NOT NULL,
    streak          INTEGER NOT NULL DEFAULT 0,
    attempts        INTEGER NOT NULL DEFAULT 0,
    last_correct_at TEXT,
    last_practiced_at TEXT NOT NULL,
    PRIMARY KEY (user_id, word)
  );

  -- Corrections a learner flagged as wrong ("This seems wrong"), to track how often the AI is challenged.
  CREATE TABLE IF NOT EXISTS correction_challenges (
    user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id       INTEGER NOT NULL REFERENCES writing_sessions(id) ON DELETE CASCADE,
    correction_index INTEGER NOT NULL,
    original         TEXT NOT NULL,
    suggestion       TEXT NOT NULL,
    type             TEXT,
    source           TEXT,
    created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (session_id, correction_index)
  );

  -- A private read-only link to one piece, for a teacher or study partner, and their comments.
  CREATE TABLE IF NOT EXISTS session_shares (
    token      TEXT PRIMARY KEY,
    session_id INTEGER NOT NULL UNIQUE REFERENCES writing_sessions(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS share_comments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES writing_sessions(id) ON DELETE CASCADE,
    name       TEXT NOT NULL,
    text       TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS milestones (
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id    TEXT NOT NULL,
    milestone_id TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, course_id, milestone_id)
  );

  -- Spaced "Remember" reviews of a finished lesson. stage = reviews passed so far (0-3);
  -- due_at is NULL once every review is passed.
  CREATE TABLE IF NOT EXISTS lesson_reviews (
    user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id        TEXT NOT NULL,
    lesson_id        TEXT NOT NULL,
    stage            INTEGER NOT NULL DEFAULT 0,
    due_at           TEXT,
    last_reviewed_at TEXT,
    created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, course_id, lesson_id)
  );

  -- Spaced review of each recall question of a finished lesson (replaces lesson_reviews, which is kept
  -- only to carry old schedules over). stage = correct answers counted so far, each on a different day;
  -- due_at is NULL once the question is learned.
  CREATE TABLE IF NOT EXISTS lesson_question_reviews (
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id       TEXT NOT NULL,
    lesson_id       TEXT NOT NULL,
    question_index  INTEGER NOT NULL,
    stage           INTEGER NOT NULL DEFAULT 0,
    due_at          TEXT,
    last_counted_at TEXT,
    created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, course_id, lesson_id, question_index)
  );

  -- AI calls per learner per day, for the daily caps in ai/budget.js.
  CREATE TABLE IF NOT EXISTS ai_usage (
    day     TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    kind    TEXT NOT NULL,
    count   INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, user_id, kind)
  );

  -- "What it is" clues for practice words that are in no built-in list, written once by the AI
  -- and shared by everyone (they describe the word, not the learner).
  CREATE TABLE IF NOT EXISTS word_clues (
    word       TEXT PRIMARY KEY,
    pos        TEXT,
    kind       TEXT,
    meaning    TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
`);

// Spaced practice (successive relearning): how many spaced sessions a word has been right in,
// and when it is next due. Added after the first release, so older databases get the columns here.
const practiceCols = db.prepare('PRAGMA table_info(spelling_practice)').all().map((c) => c.name);
if (!practiceCols.includes('stage')) db.exec('ALTER TABLE spelling_practice ADD COLUMN stage INTEGER NOT NULL DEFAULT 0');
if (!practiceCols.includes('due_at')) db.exec('ALTER TABLE spelling_practice ADD COLUMN due_at TEXT');

// Age group and consent, asked at sign-up (added with the privacy step).
const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
if (!userCols.includes('age_group')) db.exec('ALTER TABLE users ADD COLUMN age_group TEXT');
if (!userCols.includes('parent_email')) db.exec('ALTER TABLE users ADD COLUMN parent_email TEXT');
if (!userCols.includes('consented_at')) db.exec('ALTER TABLE users ADD COLUMN consented_at TEXT');

// Onboarding: the learner's level and goal, and when they finished (or skipped) the welcome screens.
// Accounts that existed before onboarding count as done, so they are not shown it.
if (!userCols.includes('level')) db.exec('ALTER TABLE users ADD COLUMN level TEXT');
if (!userCols.includes('goal')) db.exec('ALTER TABLE users ADD COLUMN goal TEXT');
if (!userCols.includes('onboarded_at')) {
  db.exec('ALTER TABLE users ADD COLUMN onboarded_at TEXT');
  db.exec('UPDATE users SET onboarded_at = created_at');
}

// The learner's own revision of a marked piece (added with the revise step).
const sessionCols = db.prepare('PRAGMA table_info(writing_sessions)').all().map((c) => c.name);
if (!sessionCols.includes('revision_json')) db.exec('ALTER TABLE writing_sessions ADD COLUMN revision_json TEXT');
// The learner's short plan, written before the piece (added with the planning step).
if (!sessionCols.includes('plan_json')) db.exec('ALTER TABLE writing_sessions ADD COLUMN plan_json TEXT');
// The course lesson a piece was written for, if any (added with the lesson model).
if (!sessionCols.includes('course_id')) db.exec('ALTER TABLE writing_sessions ADD COLUMN course_id TEXT');
if (!sessionCols.includes('lesson_id')) db.exec('ALTER TABLE writing_sessions ADD COLUMN lesson_id TEXT');

/** Run fn inside a transaction; rolls back if it throws. */
export function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
