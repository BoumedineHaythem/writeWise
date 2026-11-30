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

  CREATE TABLE IF NOT EXISTS milestones (
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id    TEXT NOT NULL,
    milestone_id TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, course_id, milestone_id)
  );
`);

// Spaced practice (successive relearning): how many spaced sessions a word has been right in,
// and when it is next due. Added after the first release, so older databases get the columns here.
const practiceCols = db.prepare('PRAGMA table_info(spelling_practice)').all().map((c) => c.name);
if (!practiceCols.includes('stage')) db.exec('ALTER TABLE spelling_practice ADD COLUMN stage INTEGER NOT NULL DEFAULT 0');
if (!practiceCols.includes('due_at')) db.exec('ALTER TABLE spelling_practice ADD COLUMN due_at TEXT');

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
