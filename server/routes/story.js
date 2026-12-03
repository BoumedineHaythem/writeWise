import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError } from '../errors.js';
import { getCourse } from '../../src/data/learningData.js';

/**
 * "My story": in a course whose lessons build one story (course.story), the learner's latest
 * piece for each lesson with a write.storyPiece, in lesson order.
 */
const router = Router();
router.use('/story', requireAuth);

export function storyState(userId, courseId) {
  const course = getCourse(courseId);
  if (!course?.story) throw new HttpError(404, 'This course does not build a story.');
  const latest = db.prepare(
    `SELECT id, text, blocks_json, word_count, created_at FROM writing_sessions
     WHERE user_id = ? AND course_id = ? AND lesson_id = ?
     ORDER BY created_at DESC, id DESC LIMIT 1`
  );
  const pieces = course.lessons
    .filter((l) => l.write?.storyPiece)
    .map((l) => {
      const row = latest.get(userId, courseId, l.id);
      return {
        piece: l.write.storyPiece,
        lessonId: l.id,
        lessonTitle: l.title,
        sessionId: row?.id ?? null,
        text: row?.text ?? null,
        blocks: row?.blocks_json ? JSON.parse(row.blocks_json) : null,
        wordCount: row?.word_count ?? 0,
        createdAt: row?.created_at ?? null,
      };
    });
  return { course: { id: course.id, title: course.title, story: course.story }, pieces };
}

router.get('/story/:courseId', (req, res) => res.json(storyState(req.user.id, req.params.courseId)));

export default router;
