import { db } from '../db.js';
import { config } from '../config.js';

/*
 * AI cost controls. Two kinds of limit:
 *  - burst: a few calls per 10 minutes per learner, against rapid repeats (kept in memory);
 *  - daily: calls per learner per day for each kind, plus one total for all learners together,
 *    so one key can't be run up overnight (kept in the database, reset at midnight UTC).
 * Kinds: 'mark' (marking a piece), 'clues' (practice clues), 'assist' (coach, prompts, plan, checks).
 */

const TEN_MIN = 10 * 60000;
const today = () => new Date().toISOString().slice(0, 10);

const perDay = (kind) =>
  ({ mark: config.aiLimits.marksPerDay, clues: config.aiLimits.cluesPerDay, assist: config.aiLimits.assistPerDay })[kind] ??
  config.aiLimits.assistPerDay;

const per10Min = (kind) => ({ mark: config.aiLimits.marksPer10Min, clues: config.aiLimits.cluesPer10Min })[kind] ?? null;

// ── burst limit (in memory) ──
const recent = new Map(); // `${userId}:${kind}` -> timestamps

/** True if the learner may make another `kind` call now; records the call when it is allowed. */
export function withinBurst(userId, kind, now = Date.now()) {
  const max = per10Min(kind);
  if (!max) return true;
  const key = `${userId}:${kind}`;
  const times = (recent.get(key) || []).filter((t) => now - t < TEN_MIN);
  if (times.length >= max) {
    recent.set(key, times);
    return false;
  }
  times.push(now);
  recent.set(key, times);
  return true;
}

// ── daily caps (in the database) ──
const getMine = db.prepare('SELECT count FROM ai_usage WHERE day = ? AND user_id = ? AND kind = ?');
const getTotal = db.prepare('SELECT COALESCE(SUM(count), 0) AS n FROM ai_usage WHERE day = ?');
const bump = db.prepare(
  `INSERT INTO ai_usage (day, user_id, kind, count) VALUES (?, ?, ?, 1)
   ON CONFLICT(day, user_id, kind) DO UPDATE SET count = count + 1`
);

/**
 * Use one AI call of `kind` from today's budget.
 * Returns { ok: true } and counts it, or { ok: false, reason: 'mine' | 'total' } without counting.
 */
export function spendDaily(userId, kind) {
  const day = today();
  if (getTotal.get(day).n >= config.aiLimits.totalPerDay) return { ok: false, reason: 'total' };
  if ((getMine.get(day, userId, kind)?.count ?? 0) >= perDay(kind)) return { ok: false, reason: 'mine' };
  bump.run(day, userId, kind);
  return { ok: true };
}

/** How many `kind` calls the learner has left today (for messages). */
export function leftToday(userId, kind) {
  return Math.max(0, perDay(kind) - (getMine.get(today(), userId, kind)?.count ?? 0));
}

export const dailyLimit = perDay;

/** Old rows are not needed once the day is over; keep a week for a look back. */
export function purgeOldUsage() {
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  db.prepare('DELETE FROM ai_usage WHERE day < ?').run(weekAgo);
}
