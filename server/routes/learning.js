import { Router } from 'express';
import { z } from 'zod';
import { db, transaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError, parseBody } from '../errors.js';
import { getWord, getCourse, getLesson } from '../../src/data/learningData.js';
import { reviewDueAt } from '../../src/data/lessonModel.js';

/**
 * Per-user learning state: flashcards, known cards, practice words, finished course lessons
 * and the spaced "Remember" reviews of those lessons.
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
        scheduleFirstReview(uid, courseId, mid);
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

/** A finished lesson with recall questions comes back for review 1, 3 and 7 days later. */
function scheduleFirstReview(userId, courseId, lessonId, now = new Date()) {
  if (!getLesson(courseId, lessonId)?.remember?.length) return;
  db.prepare('INSERT OR IGNORE INTO lesson_reviews (user_id, course_id, lesson_id, stage, due_at) VALUES (?, ?, ?, 0, ?)').run(
    userId,
    courseId,
    lessonId,
    reviewDueAt(0, now)
  );
}

router.put('/learning/milestones/:courseId/:milestoneId', (req, res) => {
  const { courseId, milestoneId } = req.params;
  checkMilestone(courseId, milestoneId);
  transaction(() => {
    db.prepare('INSERT OR IGNORE INTO milestones (user_id, course_id, milestone_id) VALUES (?, ?, ?)').run(req.user.id, courseId, milestoneId);
    scheduleFirstReview(req.user.id, courseId, milestoneId);
  });
  res.json(learningState(req.user.id));
});

router.delete('/learning/milestones/:courseId/:milestoneId', (req, res) => {
  const { courseId, milestoneId } = req.params;
  transaction(() => {
    db.prepare('DELETE FROM milestones WHERE user_id = ? AND course_id = ? AND milestone_id = ?').run(req.user.id, courseId, milestoneId);
    db.prepare('DELETE FROM lesson_reviews WHERE user_id = ? AND course_id = ? AND lesson_id = ?').run(req.user.id, courseId, milestoneId);
  });
  res.json(learningState(req.user.id));
});

// ── Spaced "Remember" reviews ──

/** Reviews due now (with their questions, answers included: grading is instant in the browser too), plus what comes next. */
export function reviewState(userId, now = new Date()) {
  const rows = db
    .prepare('SELECT course_id, lesson_id, stage, due_at FROM lesson_reviews WHERE user_id = ? AND due_at IS NOT NULL ORDER BY due_at, rowid')
    .all(userId);
  const due = [];
  let nextDueAt = null;
  for (const r of rows) {
    const course = getCourse(r.course_id);
    const lesson = getLesson(r.course_id, r.lesson_id);
    if (!lesson?.remember?.length) continue; // the lesson or its questions were removed
    if (Date.parse(r.due_at) <= now.getTime()) {
      due.push({
        courseId: r.course_id,
        courseTitle: course.title,
        lessonId: r.lesson_id,
        lessonTitle: lesson.title,
        keyIdea: lesson.learn.keyIdea,
        stage: r.stage,
        questions: lesson.remember,
      });
    } else if (!nextDueAt) nextDueAt = r.due_at;
  }
  const { done } = db.prepare('SELECT COUNT(*) AS done FROM lesson_reviews WHERE user_id = ? AND due_at IS NULL').get(userId);
  return { due, nextDueAt, completed: done };
}

router.get('/learning/reviews', (req, res) => res.json(reviewState(req.user.id)));

const ReviewSchema = z.object({ answers: z.array(z.number().int().min(0)).min(1).max(10) });

/**
 * Grade one review. All answers right: move to the next gap (3 days, then 7, then done).
 * Any wrong: stay on the same step and come back tomorrow.
 */
router.post('/learning/reviews/:courseId/:lessonId', (req, res) => {
  const { courseId, lessonId } = req.params;
  const { answers } = parseBody(ReviewSchema, req.body);
  const lesson = getLesson(courseId, lessonId);
  if (!lesson) throw new HttpError(404, 'Lesson not found.');
  const row = db
    .prepare('SELECT stage, due_at FROM lesson_reviews WHERE user_id = ? AND course_id = ? AND lesson_id = ?')
    .get(req.user.id, courseId, lessonId);
  if (!row || !row.due_at) throw new HttpError(404, 'There is no review for this lesson.');
  const now = new Date();
  if (Date.parse(row.due_at) > now.getTime()) throw new HttpError(409, 'This review is not due yet.');
  if (answers.length !== lesson.remember.length) throw new HttpError(400, `Answer all ${lesson.remember.length} questions.`);

  const correct = lesson.remember.filter((q, i) => answers[i] === q.answer).length;
  const passed = correct === lesson.remember.length;
  const stage = passed ? row.stage + 1 : row.stage;
  const dueAt = passed ? reviewDueAt(stage, now) : reviewDueAt(0, now);
  db.prepare(
    'UPDATE lesson_reviews SET stage = ?, due_at = ?, last_reviewed_at = ? WHERE user_id = ? AND course_id = ? AND lesson_id = ?'
  ).run(stage, dueAt, now.toISOString(), req.user.id, courseId, lessonId);

  res.json({ result: { passed, correct, total: lesson.remember.length, stage, dueAt }, ...reviewState(req.user.id, now) });
});

export default router;
