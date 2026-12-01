import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SCHEMA_VERSION,
  LEARN_MAX_WORDS,
  migrateLesson,
  migrateCourse,
  validateLesson,
  validateCourse,
  partsOf,
  isCorrectFix,
  isCorrectOrder,
  reviewDueAt,
  countWords,
} from '../src/data/lessonModel.js';
import { COURSES, getLesson, courseMinutes } from '../src/data/learningData.js';

// A lesson exactly as it was stored in the first format.
const LEGACY_LESSON = {
  id: 'plan',
  title: 'Plan in three minutes',
  minutes: 10,
  summary: 'A tiny plan makes the draft much easier.',
  notes: [
    'Write one main idea in a single sentence.',
    'Add three supports: reasons, examples or details.',
    'Put them in order: strongest last, or in time order for stories.',
    'Decide how you will begin and how you will end.',
  ],
  keyIdea: 'One idea, three supports. Everything else is decoration.',
  tryIt: 'Make a four-line plan for a prompt before you write.',
};

const LEGACY_COURSE = {
  id: 'legacy-course',
  title: 'Legacy course',
  tagline: 'Written in the first format.',
  level: 'Beginner',
  milestones: [LEGACY_LESSON, { ...LEGACY_LESSON, id: 'draft', title: 'Draft without stopping', minutes: 12 }],
};

// Every lesson id that existed in the first format. Saved progress is keyed by these, so they must survive.
const LEGACY_IDS = {
  'writing-from-prompts': ['read', 'plan', 'draft', 'revise'],
  'writing-emails': ['subject', 'body', 'tone', 'close'],
  'writing-scenarios': ['setting', 'goal', 'dialogue', 'ending'],
  'opinion-paragraph': ['topic-sentence', 'reasons', 'other-side', 'conclusion'],
  'exam-essay': ['read-task', 'plan-five', 'paragraphs', 'check-time'],
  'writing-a-novel': ['premise', 'characters', 'plot', 'chapter', 'revise-book'],
};

// ── migrateLesson ──

test('migrateLesson keeps the id, title and minutes of a legacy lesson', () => {
  const l = migrateLesson(LEGACY_LESSON);
  assert.equal(l.schemaVersion, SCHEMA_VERSION);
  assert.equal(l.id, 'plan');
  assert.equal(l.title, 'Plan in three minutes');
  assert.equal(l.minutes, 10);
  assert.equal(l.migrated, true);
});

test('migrateLesson maps summary and notes to learn, keyIdea to learn.keyIdea and tryIt to the write prompt', () => {
  const l = migrateLesson(LEGACY_LESSON);
  assert.ok(l.learn.text.startsWith('A tiny plan makes the draft much easier.'));
  for (const note of LEGACY_LESSON.notes) assert.ok(l.learn.text.includes(note), `missing note: ${note}`);
  assert.equal(l.learn.keyIdea, LEGACY_LESSON.keyIdea);
  assert.equal(l.write.prompt, LEGACY_LESSON.tryIt);
  assert.ok(l.write.targetWords >= 20);
  assert.ok(l.write.checklist.some((c) => c.includes(LEGACY_LESSON.keyIdea)));
});

test('migrateLesson builds a goal and a target skill', () => {
  const l = migrateLesson(LEGACY_LESSON);
  assert.equal(l.goal, 'By the end you can plan in three minutes.');
  assert.deepEqual(l.targetSkill, { id: 'plan', label: 'Plan in three minutes' });
});

test('migrateLesson leaves the parts the first format had no content for empty', () => {
  const l = migrateLesson(LEGACY_LESSON);
  assert.equal(l.model, null);
  assert.equal(l.together, null);
  assert.deepEqual(l.remember, []);
  assert.deepEqual(
    partsOf(l).map((p) => p.id),
    ['goal', 'learn', 'write', 'check']
  );
});

test('a migrated legacy lesson passes validation (missing parts are allowed only for migrated lessons)', () => {
  assert.deepEqual(validateLesson(migrateLesson(LEGACY_LESSON)), []);
  const { migrated: _m, ...notMarked } = migrateLesson(LEGACY_LESSON);
  assert.ok(validateLesson(notMarked).some((p) => p.includes('model is required')));
});

test('migrateLesson copes with a legacy lesson that has no notes, keyIdea or tryIt', () => {
  const l = migrateLesson({ id: 'bare', title: 'A bare lesson.' });
  assert.equal(l.goal, 'By the end you can a bare lesson.');
  assert.equal(l.learn.keyIdea, '');
  assert.ok(l.write.prompt.length > 0);
  assert.equal(l.minutes, 10);
  assert.deepEqual(validateLesson(l).filter((p) => !p.includes('learn.text')), []);
});

test('migrateLesson rejects a lesson without an id or title', () => {
  assert.throws(() => migrateLesson({ title: 'No id' }));
  assert.throws(() => migrateLesson({ id: 'no-title' }));
});

test('migrateLesson returns lessons already in the current model unchanged, so it can run twice', () => {
  const once = migrateLesson(LEGACY_LESSON);
  assert.equal(migrateLesson(once), once);
  const authored = COURSES[0].lessons[0];
  assert.equal(migrateLesson(authored), authored);
});

test('migrateLesson does not change its input', () => {
  const copy = structuredClone(LEGACY_LESSON);
  migrateLesson(LEGACY_LESSON);
  assert.deepEqual(LEGACY_LESSON, copy);
});

// ── migrateCourse ──

test('migrateCourse renames milestones to lessons and migrates each one', () => {
  const c = migrateCourse(LEGACY_COURSE);
  assert.equal(c.milestones, undefined);
  assert.deepEqual(c.lessons.map((l) => l.id), ['plan', 'draft']);
  assert.ok(c.lessons.every((l) => l.schemaVersion === SCHEMA_VERSION));
  assert.equal(c.title, LEGACY_COURSE.title);
  assert.equal(c.level, LEGACY_COURSE.level);
  assert.deepEqual(validateCourse(c), []);
  assert.equal(courseMinutes(c), 22);
});

test('migrateCourse accepts a course that already uses lessons, and a mix of formats', () => {
  const mixed = migrateCourse({ id: 'mix', title: 'Mix', lessons: [COURSES[0].lessons[0], LEGACY_LESSON] });
  assert.equal(mixed.lessons[0], COURSES[0].lessons[0]);
  assert.equal(mixed.lessons[1].migrated, true);
  assert.deepEqual(migrateCourse(mixed), mixed);
});

// ── The real course content ──

test('every lesson id from the first format still exists, so saved progress keeps working', () => {
  for (const [courseId, ids] of Object.entries(LEGACY_IDS)) {
    for (const id of ids) assert.ok(getLesson(courseId, id), `${courseId}/${id} is missing`);
  }
});

test('every course and lesson follows the lesson model', () => {
  const problems = COURSES.flatMap(validateCourse);
  assert.deepEqual(problems, []);
});

test('every lesson is fully authored (no lesson relies on the migration fallback)', () => {
  for (const c of COURSES) {
    for (const l of c.lessons) {
      assert.ok(!l.migrated, `${c.id}/${l.id} is still migrated`);
      assert.equal(partsOf(l).length, 7, `${c.id}/${l.id} is missing parts`);
    }
  }
});

test('learn texts stay within the word limit', () => {
  for (const c of COURSES) for (const l of c.lessons) assert.ok(countWords(l.learn.text) <= LEARN_MAX_WORDS, `${c.id}/${l.id}`);
});

test('target skill ids are unique across all courses (feedback is matched by them)', () => {
  const ids = COURSES.flatMap((c) => c.lessons.map((l) => l.targetSkill.id));
  assert.equal(new Set(ids).size, ids.length);
});

// ── validation catches broken lessons ──

test('validateLesson reports annotation quotes that are not in the model text', () => {
  const l = structuredClone(COURSES[0].lessons[0]);
  l.model.annotations[0].quote = 'not in the text';
  assert.ok(validateLesson(l).some((p) => p.includes('not found in model text')));
});

test('validateLesson reports a learn text that is too long and a bad goal', () => {
  const l = structuredClone(COURSES[0].lessons[0]);
  l.learn.text = 'word '.repeat(LEARN_MAX_WORDS + 1);
  l.goal = 'You will learn things.';
  const problems = validateLesson(l);
  assert.ok(problems.some((p) => p.includes('max 150')));
  assert.ok(problems.some((p) => p.includes('By the end you can')));
});

test('validateLesson reports a checklist or recall list of the wrong size', () => {
  const l = structuredClone(COURSES[0].lessons[0]);
  l.write.checklist = ['Only one item'];
  l.remember = [l.remember[0]];
  const problems = validateLesson(l);
  assert.ok(problems.some((p) => p.includes('checklist')));
  assert.ok(problems.some((p) => p.includes('remember needs 2-3')));
});

// ── exercise checking and review spacing ──

test('isCorrectFix ignores extra spaces and curly quotes', () => {
  const ex = { answers: ["Yesterday I went to the market and bought some apples."] };
  assert.ok(isCorrectFix(ex, '  Yesterday I went  to the market and bought some apples. '));
  assert.ok(!isCorrectFix(ex, 'Yesterday I go to the market and buyed some apples.'));
  assert.ok(isCorrectFix({ answers: ["I'm here."] }, 'I’m here.'));
});

test('isCorrectOrder only accepts the stored order', () => {
  const ex = { parts: ['a', 'b', 'c'] };
  assert.ok(isCorrectOrder(ex, ['a', 'b', 'c']));
  assert.ok(!isCorrectOrder(ex, ['b', 'a', 'c']));
  assert.ok(!isCorrectOrder(ex, ['a', 'b']));
});

test('reviews are due 1, then 3, then 7 days later, then stop', () => {
  const from = '2026-01-01T10:00:00.000Z';
  assert.equal(reviewDueAt(0, from), '2026-01-02T10:00:00.000Z');
  assert.equal(reviewDueAt(1, from), '2026-01-04T10:00:00.000Z');
  assert.equal(reviewDueAt(2, from), '2026-01-08T10:00:00.000Z');
  assert.equal(reviewDueAt(3, from), null);
});
