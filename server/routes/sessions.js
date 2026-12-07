import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { config } from '../config.js';
import { requireAuth } from '../auth.js';
import { HttpError, asyncRoute, parseBody } from '../errors.js';
import { withinBurst, spendDaily } from '../ai/budget.js';
import { analyzeWriting, countWords, areaLabel, FOCUS_AREAS } from '../feedback/analyze.js';
import { analyzeWithClaude } from '../feedback/claude.js';
import { analyzeWithGemini } from '../feedback/gemini.js';
import { TYPES_FOR_AREA, TOP_COUNT, isCorrectFix, applyAttempts } from '../../src/utils/corrections.js';
import { practiceState } from './practice.js';
import { shareInfo } from './share.js';
import { COURSES, getCourse, getLesson, lessonForIssue, finishedLessons } from '../../src/data/learningData.js';
import { ISSUE_IDS, detectIssues, repeatedIssues } from '../../src/data/writingIssues.js';
import { learningState } from './learning.js';

/** Writing sessions: submit a piece of writing, get feedback, list history, see progress. */
const router = Router();
router.use(['/sessions', '/progress'], requireAuth);

/**
 * Pick the corrections to show first: a mistake the learner has made before, then a kind of mistake
 * they make often, then one tied to their weakest area in this piece. Returns up to TOP_COUNT indices.
 */
export function rankCorrections(feedback, previousFeedback) {
  const corrections = feedback.corrections || [];
  const pastOriginals = new Set();
  const pastTypes = {};
  for (const fb of previousFeedback) {
    for (const c of fb.corrections || []) {
      pastOriginals.add(String(c.original).toLowerCase());
      pastTypes[c.type] = (pastTypes[c.type] || 0) + 1;
    }
  }
  const preferred = TYPES_FOR_AREA[feedback.focusArea] || [];
  return corrections
    .map((c, i) => ({
      i,
      score:
        (pastOriginals.has(String(c.original).toLowerCase()) ? 4 : 0) +
        ((pastTypes[c.type] || 0) >= 3 ? 2 : 0) +
        (preferred.includes(c.type) ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, TOP_COUNT)
    .map((x) => x.i);
}

/**
 * When a problem a lesson teaches shows up in this piece and in recent ones ("keeps making"), the lesson to
 * suggest under "Try this next time". `previous` is the feedback of earlier pieces, newest first.
 */
export function suggestLesson(issues, previous, userId) {
  const { completed } = learningState(userId);
  for (const rep of repeatedIssues(issues, previous.map((f) => f.issues || []))) {
    const lesson = lessonForIssue(rep.id, completed);
    if (lesson) return { issue: rep.id, issueLabel: rep.label, count: rep.count, of: rep.of, ...lesson };
  }
  return null;
}

/**
 * Courses on the Progress page: progress per course, finished lessons (newest first) and the
 * target-skill score of every piece written for a lesson, oldest first.
 */
export function lessonProgress(userId, rows) {
  const { completed } = learningState(userId);
  const finishedAt = Object.fromEntries(
    db
      .prepare('SELECT course_id, milestone_id, created_at FROM milestones WHERE user_id = ?')
      .all(userId)
      .map((m) => [`${m.course_id}/${m.milestone_id}`, m.created_at])
  );
  const courses = COURSES.filter((c) => !c.archived || (completed[c.id] || []).length).map((c) => ({
    id: c.id,
    title: c.title,
    archived: Boolean(c.archived),
    done: finishedLessons(c, completed).length,
    total: c.lessons.length,
  }));
  const finished = COURSES.flatMap((c) =>
    finishedLessons(c, completed).map((id) => ({
      courseId: c.id,
      courseTitle: c.title,
      lessonId: id,
      lessonTitle: getLesson(c.id, id).title,
      finishedAt: finishedAt[`${c.id}/${id}`],
    }))
  ).sort((a, b) => String(b.finishedAt).localeCompare(String(a.finishedAt)));

  const skills = new Map();
  for (const r of rows) {
    const lesson = r.course_id && getLesson(r.course_id, r.lesson_id);
    const score = lesson ? JSON.parse(r.feedback_json).targetSkill?.score : null;
    if (typeof score !== 'number') continue;
    const key = `${r.course_id}/${r.lesson_id}`;
    if (!skills.has(key)) {
      skills.set(key, {
        courseId: r.course_id,
        courseTitle: getCourse(r.course_id).title,
        lessonId: r.lesson_id,
        lessonTitle: lesson.title,
        skill: lesson.targetSkill.label,
        points: [],
      });
    }
    skills.get(key).points.push({ id: r.id, createdAt: r.created_at, score });
  }
  // most recently practised skills first
  const skillList = [...skills.values()].sort((a, b) => b.points.at(-1).createdAt.localeCompare(a.points.at(-1).createdAt));
  return { courses, finished, skills: skillList };
}

/** Store a plan only if the learner wrote something in it. */
function planWithContent(plan) {
  if (!plan) return null;
  const fields = Object.fromEntries(Object.entries(plan.fields).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  return Object.keys(fields).length ? JSON.stringify({ kind: plan.kind, fields }) : null;
}

const SubmitSchema = z.object({
  prompt: z.string().trim().min(1, 'A prompt is required.').max(500),
  text: z.string().max(60000),
  blocks: z.array(z.unknown()).max(2000).optional(),
  // optional plan written before the piece: { kind: 'email' | 'piece', fields: { name: text } }
  plan: z
    .object({
      kind: z.enum(['email', 'piece']),
      fields: z.record(z.string().max(40), z.string().max(400)),
    })
    .optional(),
  // the course lesson this piece answers: its target skill is looked up here, never taken from the browser
  lesson: z.object({ courseId: z.string().max(80), lessonId: z.string().max(80) }).optional(),
});

/** The lesson a piece was written for, as the client sees it (null when it was free writing). */
function lessonInfo(courseId, lessonId) {
  const lesson = courseId && lessonId ? getLesson(courseId, lessonId) : null;
  if (!lesson) return null;
  return { courseId, courseTitle: getCourse(courseId).title, lessonId, lessonTitle: lesson.title, targetSkill: lesson.targetSkill };
}

function toSession(row, { full = false } = {}) {
  const base = {
    id: row.id,
    prompt: row.prompt,
    wordCount: row.word_count,
    focusArea: row.focus_area,
    focusLabel: areaLabel(row.focus_area),
    scores: JSON.parse(row.scores_json),
    createdAt: row.created_at,
    feedbackSource: JSON.parse(row.feedback_json).source ?? null, // 'gemini' | 'claude' | 'rules'
    lesson: lessonInfo(row.course_id, row.lesson_id),
  };
  if (!full) return base;
  return {
    ...base,
    text: row.text,
    blocks: row.blocks_json ? JSON.parse(row.blocks_json) : null,
    feedback: JSON.parse(row.feedback_json),
    revision: row.revision_json ? JSON.parse(row.revision_json) : null,
    plan: row.plan_json ? JSON.parse(row.plan_json) : null,
    ...shareInfo(row.id),
    challenged: db
      .prepare('SELECT correction_index FROM correction_challenges WHERE session_id = ? ORDER BY correction_index')
      .all(row.id)
      .map((r) => r.correction_index),
  };
}

router.post(
  '/sessions',
  asyncRoute(async (req, res) => {
    const body = parseBody(SubmitSchema, req.body);
    const wordCount = countWords(body.text);
    if (wordCount < config.minWords) {
      throw new HttpError(400, `Please write at least ${config.minWords} words. You have ${wordCount} so far.`);
    }
    if (wordCount > config.maxWords) {
      throw new HttpError(400, `Please keep each piece under ${config.maxWords} words.`);
    }

    let lesson = null;
    if (body.lesson) {
      lesson = getLesson(body.lesson.courseId, body.lesson.lessonId);
      if (!lesson) throw new HttpError(404, 'Lesson not found.');
    }
    const targetSkill = lesson?.targetSkill ?? null;

    let feedback;
    let aiLimit = null; // 'mine' | 'total' when today's AI marking is used up
    const engines = { gemini: analyzeWithGemini, claude: analyzeWithClaude };
    const engine = engines[config.aiProvider];
    if (engine) {
      // AI cost controls: a few pieces per 10 minutes, and a daily cap (then the basic checker marks it)
      if (!withinBurst(req.user.id, 'mark')) {
        throw new HttpError(429, 'You have sent a lot of writing in the last few minutes. Please wait a little and try again.');
      }
      const spend = spendDaily(req.user.id, 'mark');
      if (spend.ok) {
        try {
          feedback = await engine(body.text, body.prompt, { targetSkill });
        } catch (err) {
          console.warn(`[feedback] ${config.aiProvider} feedback failed, using built-in analyzer:`, err.message);
        }
      } else {
        aiLimit = spend.reason;
      }
    }
    feedback ??= analyzeWriting(body.text, body.prompt, { targetSkill });
    if (aiLimit) feedback.aiLimit = aiLimit;

    const previous = db
      .prepare('SELECT feedback_json FROM writing_sessions WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 20')
      .all(req.user.id)
      .map((r) => JSON.parse(r.feedback_json));
    feedback.topCorrections = rankCorrections(feedback, previous);
    // problems a lesson teaches: the engine's, plus what the rules find (so it works without the AI)
    feedback.issues = [...new Set([...(feedback.issues || []), ...detectIssues(body.text)])].filter((id) => ISSUE_IDS.includes(id));
    const suggested = suggestLesson(feedback.issues, previous, req.user.id);
    if (suggested) feedback.suggestedLesson = suggested;

    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO writing_sessions (user_id, prompt, text, blocks_json, word_count, focus_area, scores_json, feedback_json, plan_json, course_id, lesson_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user.id,
        body.prompt,
        body.text,
        body.blocks ? JSON.stringify(body.blocks) : null,
        wordCount,
        feedback.focusArea,
        JSON.stringify(feedback.scores),
        JSON.stringify(feedback),
        planWithContent(body.plan),
        lesson ? body.lesson.courseId : null,
        lesson ? body.lesson.lessonId : null
      );
    const row = db.prepare('SELECT * FROM writing_sessions WHERE id = ?').get(lastInsertRowid);
    res.status(201).json({ session: toSession(row, { full: true }) });
  })
);

router.get('/sessions', (req, res) => {
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const offset = Math.max(0, Number(req.query.offset) || 0);
  const rows = db
    .prepare('SELECT * FROM writing_sessions WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?')
    .all(req.user.id, limit, offset);
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM writing_sessions WHERE user_id = ?').get(req.user.id);
  res.json({ sessions: rows.map((r) => toSession(r)), total });
});

router.get('/sessions/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM writing_sessions WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!row) throw new HttpError(404, 'Session not found.');
  res.json({ session: toSession(row, { full: true }) });
});

// ── "This seems wrong": the learner flags a correction they disagree with ──

function ownedSession(req) {
  const row = db.prepare('SELECT * FROM writing_sessions WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!row) throw new HttpError(404, 'Session not found.');
  return row;
}

router.put('/sessions/:id/corrections/:index/challenge', (req, res) => {
  const row = ownedSession(req);
  const fb = JSON.parse(row.feedback_json);
  const index = Number(req.params.index);
  const c = (fb.corrections || [])[index];
  if (!Number.isInteger(index) || !c) throw new HttpError(404, 'Correction not found.');
  db.prepare(
    `INSERT OR IGNORE INTO correction_challenges (user_id, session_id, correction_index, original, suggestion, type, source)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(req.user.id, row.id, index, c.original, c.suggestion, c.type ?? null, fb.source ?? null);
  res.json({ session: toSession(ownedSession(req), { full: true }) });
});

router.delete('/sessions/:id/corrections/:index/challenge', (req, res) => {
  const row = ownedSession(req);
  db.prepare('DELETE FROM correction_challenges WHERE session_id = ? AND correction_index = ?').run(row.id, Number(req.params.index));
  res.json({ session: toSession(ownedSession(req), { full: true }) });
});

// ── Revise step: the learner fixes marked mistakes themselves ──

const RevisionSchema = z.object({
  attempts: z
    .array(z.object({ index: z.number().int().min(0).max(99), text: z.string().max(300) }))
    .min(1)
    .max(30),
});

router.post('/sessions/:id/revision', (req, res) => {
  const { attempts } = parseBody(RevisionSchema, req.body);
  const row = db.prepare('SELECT * FROM writing_sessions WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!row) throw new HttpError(404, 'Session not found.');
  const { corrections = [] } = JSON.parse(row.feedback_json);
  const challenged = new Set(
    db.prepare('SELECT correction_index FROM correction_challenges WHERE session_id = ?').all(row.id).map((r) => r.correction_index)
  );
  const seen = new Set();
  const checked = attempts
    .filter((a) => !challenged.has(a.index))
    .filter((a) => a.index < corrections.length && !seen.has(a.index) && seen.add(a.index))
    .map((a) => ({ index: a.index, text: a.text.trim(), correct: isCorrectFix(a.text, corrections[a.index]) }));
  if (!checked.length) throw new HttpError(400, 'Those corrections are not part of this piece.');
  const revision = {
    attempts: checked,
    correct: checked.filter((a) => a.correct).length,
    total: checked.length,
    revisedText: applyAttempts(row.text, corrections, checked),
    createdAt: new Date().toISOString(),
  };
  db.prepare('UPDATE writing_sessions SET revision_json = ? WHERE id = ?').run(JSON.stringify(revision), row.id);
  const updated = db.prepare('SELECT * FROM writing_sessions WHERE id = ?').get(row.id);
  res.json({ session: toSession(updated, { full: true }) });
});

router.delete('/sessions/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM writing_sessions WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  if (!changes) throw new HttpError(404, 'Session not found.');
  res.status(204).end();
});

// ── Progress ──

const DAY = 86400000;

/** Local calendar day number for a timestamp, given the client's getTimezoneOffset() in minutes. */
const dayNumber = (iso, tzOffset) => Math.floor((Date.parse(iso) - tzOffset * 60000) / DAY);
/** Monday-based week start, as a day number. (Day 0 = Thu 1 Jan 1970, so +3 aligns to Monday.) */
const weekStart = (day) => day - ((day + 3) % 7);
const dayToDate = (day) => new Date(day * DAY);
const fmt = (day) => dayToDate(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Per-piece scores over time, mistake counts by kind, and the most frequent misspellings. */
function writingHistory(rows) {
  const timeline = [];
  const mistakeTypes = {};
  const misspellings = {};
  const levels = [];
  for (const r of rows) {
    const fb = JSON.parse(r.feedback_json);
    if (fb.level) levels.push(fb.level);
    timeline.push({ id: r.id, createdAt: r.created_at, wordCount: r.word_count, scores: JSON.parse(r.scores_json), level: fb.level ?? null });
    for (const c of fb.corrections || []) mistakeTypes[c.type] = (mistakeTypes[c.type] || 0) + 1;
    for (const m of fb.mistakes || []) {
      const key = String(m.word || '').toLowerCase();
      // skip capital-letter fixes ("sunday" → "Sunday"): not a spelling to practise
      if (!key || key === String(m.mistake || '').toLowerCase()) continue;
      misspellings[key] ??= { word: key, mistake: String(m.mistake || '').toLowerCase(), count: 0 };
      misspellings[key].count += 1;
    }
  }
  // One piece of ~80 words is too little to judge a level, so report the most common level
  // across the last five pieces, and only once there are at least three.
  const recentLevels = levels.slice(-5);
  const counts = {};
  for (const l of recentLevels) counts[l] = (counts[l] || 0) + 1;
  const typical =
    recentLevels.length >= 3
      ? Object.entries(counts).sort((a, b) => b[1] - a[1] || recentLevels.lastIndexOf(b[0]) - recentLevels.lastIndexOf(a[0]))[0][0]
      : null;

  return {
    timeline,
    level: { typical, recent: recentLevels, needed: Math.max(0, 3 - recentLevels.length) },
    mistakeTypes: Object.entries(mistakeTypes)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count),
    topMisspellings: Object.values(misspellings)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
  };
}

/**
 * Streaks count writing days in a row. A missed day is a "rest day" and keeps the streak going,
 * once per calendar week (Mon–Sun), so one busy day doesn't wipe out weeks of work.
 * `days` = sorted distinct day numbers with writing; `today` = today's day number.
 */
export function streaks(days, today) {
  const written = new Set(days);
  // Current streak: walk back from today (or yesterday, if nothing written yet today).
  const restDays = new Set();
  const usedWeeks = new Set();
  let currentStreak = 0;
  let d = written.has(today) ? today : today - 1;
  for (;;) {
    if (written.has(d)) {
      currentStreak++;
      d--;
    } else if (currentStreak > 0 && written.has(d - 1) && !usedWeeks.has(weekStart(d))) {
      usedWeeks.add(weekStart(d));
      restDays.add(d);
      d--;
    } else break;
  }
  // Longest streak: the same rule, scanning forward through history.
  let longestStreak = 0;
  let run = 0;
  const used = new Set();
  for (let x = days[0] ?? today; x <= (days.at(-1) ?? today - 1); x++) {
    if (written.has(x)) {
      run++;
    } else if (run > 0 && written.has(x + 1) && !used.has(weekStart(x))) {
      used.add(weekStart(x));
    } else {
      run = 0;
    }
    longestStreak = Math.max(longestStreak, run);
  }
  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak), restDays };
}

/** Everything the learner has mastered: their spelling words, flashcards and grammar points. */
function masteredCount(userId) {
  const p = practiceState(userId);
  return p.mastered.length + p.cards.mastered.length + p.grammarMastered.length;
}

router.get('/progress', (req, res) => {
  const tzOffset = Math.max(-840, Math.min(840, Number(req.query.tzOffset) || 0));
  const weeks = Math.min(26, Math.max(1, Number(req.query.weeks) || 6));
  const rows = db
    .prepare(
      'SELECT id, prompt, word_count, scores_json, feedback_json, course_id, lesson_id, created_at FROM writing_sessions WHERE user_id = ? ORDER BY created_at, id'
    )
    .all(req.user.id);

  const today = dayNumber(new Date().toISOString(), tzOffset);
  const thisWeek = weekStart(today);

  // Streaks over distinct writing days, with one rest day allowed per week.
  const days = [...new Set(rows.map((r) => dayNumber(r.created_at, tzOffset)))].sort((a, b) => a - b);
  const { currentStreak, longestStreak, restDays } = streaks(days, today);

  // Weekly buckets, oldest first.
  const weekly = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = thisWeek - i * 7;
    const inWeek = rows.filter((r) => weekStart(dayNumber(r.created_at, tzOffset)) === start);
    weekly.push({
      weekStart: dayToDate(start).toISOString().slice(0, 10),
      label: i === 0 ? 'This week' : `Week of ${fmt(start)}`,
      sessions: inWeek.length,
      words: inWeek.reduce((a, r) => a + r.word_count, 0),
    });
  }

  // Focus area progress: average of the last 5 scores in each area.
  const recent = rows.slice(-5).map((r) => JSON.parse(r.scores_json));
  const focusAreas = FOCUS_AREAS.map((a) => {
    const vals = recent.map((s) => s[a.id]).filter((v) => typeof v === 'number');
    const progress = vals.length ? Math.round(vals.reduce((x, y) => x + y, 0) / vals.length) : 0;
    // change since the first scored piece, so the dashboard can say "You're improving (+12)"
    const first = rows.map((r) => JSON.parse(r.scores_json)[a.id]).find((v) => typeof v === 'number');
    const change = vals.length && typeof first === 'number' && rows.length > 1 ? progress - first : null;
    return { id: a.id, label: a.label, progress, change };
  });

  // The last 7 days, oldest first, for a week strip.
  const countByDay = {};
  for (const r of rows) {
    const d = dayNumber(r.created_at, tzOffset);
    countByDay[d] = (countByDay[d] || 0) + 1;
  }
  const lastSevenDays = [];
  for (let d = today - 6; d <= today; d++) {
    lastSevenDays.push({
      date: dayToDate(d).toISOString().slice(0, 10),
      sessions: countByDay[d] || 0,
      today: d === today,
      rest: restDays.has(d),
    });
  }

  res.json({
    days: lastSevenDays,
    totals: {
      totalSessions: rows.length,
      totalWords: rows.reduce((a, r) => a + r.word_count, 0),
      currentStreak,
      longestStreak,
      restDayUsedThisWeek: [...restDays].some((d) => weekStart(d) === thisWeek),
      mastered: masteredCount(req.user.id),
    },
    weeklyGoal: req.user.weekly_goal,
    sessionsThisWeek: weekly[weekly.length - 1].sessions,
    weekly,
    focusAreas,
    ...writingHistory(rows),
    lessons: lessonProgress(req.user.id, rows),
  });
});

export default router;
