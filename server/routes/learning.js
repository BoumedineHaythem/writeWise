import { Router } from 'express';
import { z } from 'zod';
import { db, transaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError, parseBody } from '../errors.js';
import { getWord, getCourse, getLesson } from '../../src/data/learningData.js';
import { reviewDueAt, REVIEWS_TO_LEARN } from '../../src/data/lessonModel.js';

/**
 * Per-user learning state: flashcards, known cards, practice words, finished course lessons
 * and the spaced "Remember" reviews of their recall questions (one schedule per question).
 * (Finished lessons are stored in the `milestones` table and served under /learning/milestones,
 * the names from the first lesson format, so saved progress keeps working.)
 */
const router = Router();
router.use('/learning', requireAuth);

function checkWord(id) {
  if (!getWord(id)) throw new HttpError(404, `Unknown word "${id}".`);
}

export function learningState(userId) {
  const cards = db.prepare('SELECT word_id, known FROM flashcards WHERE user_id = ? ORDER BY created_at, rowid').all(userId);
  const practice = db.prepare('SELECT word_id FROM practice_words WHERE user_id = ? ORDER BY created_at, rowid').all(userId);
  const done = db.prepare('SELECT course_id, milestone_id FROM milestones WHERE user_id = ? ORDER BY created_at, rowid').all(userId);
  const completed = {};
  for (const m of done) (completed[m.course_id] ??= []).push(m.milestone_id);
  return {
    flashcardIds: cards.map((c) => c.word_id),
    knownIds: cards.filter((c) => c.known).map((c) => c.word_id),
    practiceIds: practice.map((p) => p.word_id),
    completed,
  };
}

router.get('/learning', (req, res) => res.json(learningState(req.user.id)));

/** Replace the whole state in one go: used to import what was saved in the browser before logging in. */
const ImportSchema = z.object({
  flashcardIds: z.array(z.string()).max(1000).default([]),
  knownIds: z.array(z.string()).max(1000).default([]),
  practiceIds: z.array(z.string()).max(1000).default([]),
  completed: z.record(z.string(), z.array(z.string()).max(100)).default({}),
});

router.post('/learning/import', (req, res) => {
  const body = parseBody(ImportSchema, req.body);
  const uid = req.user.id;
  transaction(() => {
    const addCard = db.prepare('INSERT OR IGNORE INTO flashcards (user_id, word_id) VALUES (?, ?)');
    const markKnown = db.prepare('UPDATE flashcards SET known = 1 WHERE user_id = ? AND word_id = ?');
    const addPractice = db.prepare('INSERT OR IGNORE INTO practice_words (user_id, word_id) VALUES (?, ?)');
    const addMilestone = db.prepare('INSERT OR IGNORE INTO milestones (user_id, course_id, milestone_id) VALUES (?, ?, ?)');
    for (const id of body.flashcardIds) if (getWord(id)) addCard.run(uid, id);
    for (const id of body.knownIds) markKnown.run(uid, id);
    for (const id of body.practiceIds) if (getWord(id)) addPractice.run(uid, id);
    for (const [courseId, ids] of Object.entries(body.completed)) {
      const course = getCourse(courseId);
      if (!course) continue;
      for (const mid of ids) {
        if (!course.lessons.some((l) => l.id === mid)) continue;
        addMilestone.run(uid, courseId, mid);
        scheduleQuestions(uid, courseId, mid);
      }
    }
  });
  res.json(learningState(uid));
});

// ── Flashcards ──
router.put('/learning/flashcards/:wordId', (req, res) => {
  checkWord(req.params.wordId);
  // re-adding a card starts it fresh
  db.prepare(
    'INSERT INTO flashcards (user_id, word_id) VALUES (?, ?) ON CONFLICT(user_id, word_id) DO UPDATE SET known = 0'
  ).run(req.user.id, req.params.wordId);
  res.json(learningState(req.user.id));
});

router.delete('/learning/flashcards/:wordId', (req, res) => {
  db.prepare('DELETE FROM flashcards WHERE user_id = ? AND word_id = ?').run(req.user.id, req.params.wordId);
  res.json(learningState(req.user.id));
});

router.put('/learning/flashcards/:wordId/known', (req, res) => {
  const { known } = parseBody(z.object({ known: z.boolean() }), req.body);
  const { changes } = db
    .prepare('UPDATE flashcards SET known = ? WHERE user_id = ? AND word_id = ?')
    .run(known ? 1 : 0, req.user.id, req.params.wordId);
  if (!changes) throw new HttpError(404, 'That word is not in your flashcards.');
  res.json(learningState(req.user.id));
});

// ── Practice list ──
router.put('/learning/practice/:wordId', (req, res) => {
  checkWord(req.params.wordId);
  db.prepare('INSERT OR IGNORE INTO practice_words (user_id, word_id) VALUES (?, ?)').run(req.user.id, req.params.wordId);
  res.json(learningState(req.user.id));
});

router.post('/learning/practice', (req, res) => {
  const { wordIds } = parseBody(z.object({ wordIds: z.array(z.string()).min(1).max(500) }), req.body);
  wordIds.forEach(checkWord);
  transaction(() => {
    const add = db.prepare('INSERT OR IGNORE INTO practice_words (user_id, word_id) VALUES (?, ?)');
    for (const id of wordIds) add.run(req.user.id, id);
  });
  res.json(learningState(req.user.id));
});

router.delete('/learning/practice/:wordId', (req, res) => {
  db.prepare('DELETE FROM practice_words WHERE user_id = ? AND word_id = ?').run(req.user.id, req.params.wordId);
  res.json(learningState(req.user.id));
});

// ── Finished lessons ──
function checkMilestone(courseId, milestoneId) {
  const course = getCourse(courseId);
  if (!course) throw new HttpError(404, 'Course not found.');
  if (!course.lessons.some((l) => l.id === milestoneId)) throw new HttpError(404, 'Lesson not found.');
}

/** Each recall question of a finished lesson comes back 1, then 3, then 7 days later (see lessonModel.js). */
function scheduleQuestions(userId, courseId, lessonId, now = new Date()) {
  const add = db.prepare(
    'INSERT OR IGNORE INTO lesson_question_reviews (user_id, course_id, lesson_id, question_index, stage, due_at) VALUES (?, ?, ?, ?, 0, ?)'
  );
  (getLesson(courseId, lessonId)?.remember || []).forEach((_, i) => add.run(userId, courseId, lessonId, i, reviewDueAt(0, now)));
}

/**
 * Lessons were first reviewed as a whole (lesson_reviews). Give each of their questions the lesson's
 * step and due date. INSERT OR IGNORE makes this safe to run on every start.
 */
export function carryOverLessonReviews() {
  const rows = db.prepare('SELECT user_id, course_id, lesson_id, stage, due_at, last_reviewed_at FROM lesson_reviews').all();
  if (!rows.length) return;
  const add = db.prepare(
    `INSERT OR IGNORE INTO lesson_question_reviews (user_id, course_id, lesson_id, question_index, stage, due_at, last_counted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  transaction(() => {
    for (const r of rows) {
      const questions = getLesson(r.course_id, r.lesson_id)?.remember || [];
      const stage = Math.min(r.stage, REVIEWS_TO_LEARN);
      questions.forEach((_, i) =>
        add.run(r.user_id, r.course_id, r.lesson_id, i, stage, stage >= REVIEWS_TO_LEARN ? null : r.due_at, r.last_reviewed_at)
      );
    }
  });
}
carryOverLessonReviews();

router.put('/learning/milestones/:courseId/:milestoneId', (req, res) => {
  const { courseId, milestoneId } = req.params;
  checkMilestone(courseId, milestoneId);
  transaction(() => {
    db.prepare('INSERT OR IGNORE INTO milestones (user_id, course_id, milestone_id) VALUES (?, ?, ?)').run(req.user.id, courseId, milestoneId);
    scheduleQuestions(req.user.id, courseId, milestoneId);
  });
  res.json(learningState(req.user.id));
});

router.delete('/learning/milestones/:courseId/:milestoneId', (req, res) => {
  const { courseId, milestoneId } = req.params;
  transaction(() => {
    db.prepare('DELETE FROM milestones WHERE user_id = ? AND course_id = ? AND milestone_id = ?').run(req.user.id, courseId, milestoneId);
    for (const table of ['lesson_question_reviews', 'lesson_reviews']) {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ? AND course_id = ? AND lesson_id = ?`).run(req.user.id, courseId, milestoneId);
    }
  });
  res.json(learningState(req.user.id));
});

// ── Spaced "Remember" reviews: one schedule per recall question ──

/**
 * The questions due now, from every finished lesson (oldest due first), what comes next,
 * and how many are learned.
 */
export function reviewState(userId, now = new Date()) {
  const rows = db
    .prepare(
      `SELECT course_id, lesson_id, question_index, stage, due_at FROM lesson_question_reviews
       WHERE user_id = ? ORDER BY due_at, course_id, lesson_id, question_index`
    )
    .all(userId);
  const due = [];
  let nextDueAt = null;
  let learned = 0;
  let total = 0;
  for (const r of rows) {
    const lesson = getLesson(r.course_id, r.lesson_id);
    const question = lesson?.remember?.[r.question_index];
    if (!question) continue; // the lesson or the question was removed
    total += 1;
    if (r.stage >= REVIEWS_TO_LEARN || !r.due_at) {
      learned += 1;
    } else if (Date.parse(r.due_at) <= now.getTime()) {
      due.push({
        courseId: r.course_id,
        courseTitle: getCourse(r.course_id).title,
        lessonId: r.lesson_id,
        lessonTitle: lesson.title,
        index: r.question_index,
        stage: r.stage,
        question,
      });
    } else if (!nextDueAt || r.due_at < nextDueAt) nextDueAt = r.due_at;
  }
  return { due, dueCount: due.length, nextDueAt, learned, total, toLearn: REVIEWS_TO_LEARN };
}

router.get('/learning/reviews', (req, res) => res.json(reviewState(req.user.id)));

const ReviewSchema = z.object({
  answers: z
    .array(
      z.object({
        courseId: z.string().max(80),
        lessonId: z.string().max(80),
        index: z.number().int().min(0).max(20),
        answer: z.number().int().min(0).max(20),
      })
    )
    .min(1)
    .max(50),
});

/**
 * Grade a review session. A right answer on or after the due day counts: the question moves to the
 * next gap (3 days, then 7) and is learned after the third. A wrong answer moves it back a step and
 * brings it back tomorrow. Answers to questions that are not due yet change nothing.
 */
router.post('/learning/reviews', (req, res) => {
  const { answers } = parseBody(ReviewSchema, req.body);
  const now = new Date();
  const get = db.prepare(
    'SELECT stage, due_at FROM lesson_question_reviews WHERE user_id = ? AND course_id = ? AND lesson_id = ? AND question_index = ?'
  );
  const save = db.prepare(
    `UPDATE lesson_question_reviews SET stage = ?, due_at = ?, last_counted_at = COALESCE(?, last_counted_at)
     WHERE user_id = ? AND course_id = ? AND lesson_id = ? AND question_index = ?`
  );
  const results = transaction(() =>
    answers.map((a) => {
      const row = get.get(req.user.id, a.courseId, a.lessonId, a.index);
      const question = getLesson(a.courseId, a.lessonId)?.remember?.[a.index];
      if (!row || !question) throw new HttpError(404, 'That question is not in your reviews.');
      const correct = a.answer === question.answer;
      const due = row.due_at !== null && Date.parse(row.due_at) <= now.getTime();
      let { stage } = row;
      let dueAt = row.due_at;
      let counted = false;
      if (!correct && row.due_at !== null) {
        stage = Math.max(0, stage - 1);
        dueAt = reviewDueAt(0, now);
      } else if (correct && due) {
        stage += 1;
        dueAt = reviewDueAt(stage, now);
        counted = true;
      }
      save.run(stage, dueAt, counted ? now.toISOString() : null, req.user.id, a.courseId, a.lessonId, a.index);
      return { courseId: a.courseId, lessonId: a.lessonId, index: a.index, correct, counted, stage, learned: stage >= REVIEWS_TO_LEARN, dueAt };
    })
  );
  res.json({ results, ...reviewState(req.user.id, now) });
});

export default router;
