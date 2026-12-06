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
import { COURSES, getCourse, getLesson, courseMinutes, finishedLessons, lessonForIssue } from '../src/data/learningData.js';
import { ISSUE_IDS as WRITING_ISSUE_IDS } from '../src/data/writingIssues.js';
import { exercisesOf, markTokens, checkMark, STORY_PIECES, MAX_EXERCISES } from '../src/data/lessonModel.js';
import { storyStartBlocks, PIECE_HEADINGS } from '../src/utils/storyBlocks.js';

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
  'writing-from-prompts': ['read', 'plan', 'revise'], // 'draft' was retired in the 5-lesson rewrite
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

test('reviews are due from the start of the day 1, then 3, then 7 days later, then stop', () => {
  const from = '2026-01-01T22:30:00.000Z';
  assert.equal(reviewDueAt(0, from), '2026-01-02T00:00:00.000Z');
  assert.equal(reviewDueAt(1, from), '2026-01-04T00:00:00.000Z');
  assert.equal(reviewDueAt(2, from), '2026-01-08T00:00:00.000Z');
  assert.equal(reviewDueAt(3, from), null);
});

// ── Retired lessons, exercise lists and marking ──

test('a retired lesson id is kept in saved progress but not counted', () => {
  const course = getCourse('writing-from-prompts');
  assert.equal(getLesson('writing-from-prompts', 'draft'), undefined);
  assert.deepEqual(finishedLessons(course, { 'writing-from-prompts': ['read', 'draft', 'revise'] }), ['read', 'revise']);
  assert.deepEqual(finishedLessons(course, {}), []);
});

test('Writing from prompts has five lessons with three recall questions each', () => {
  const course = getCourse('writing-from-prompts');
  assert.deepEqual(course.lessons.map((l) => l.id), ['read', 'plan', 'paragraph', 'detail', 'revise']);
  for (const l of course.lessons) assert.equal(l.remember.length, 3, l.id);
  // lesson 1 practises underlining in 4 prompts; lesson 4 combines 5 pairs of sentences
  assert.deepEqual(exercisesOf(course.lessons[0]).map((e) => e.kind), ['mark', 'mark', 'mark', 'mark']);
  assert.deepEqual(exercisesOf(course.lessons[3]).map((e) => e.kind), ['fix', 'fix', 'fix', 'fix', 'fix']);
});

test('exercisesOf accepts one exercise or a list; validation limits the list', () => {
  const lesson = structuredClone(getLesson('writing-emails', 'tone'));
  assert.equal(exercisesOf(lesson).length, 1);
  lesson.together = Array.from({ length: MAX_EXERCISES + 1 }, () => getLesson('writing-emails', 'tone').together);
  assert.ok(validateLesson(lesson).some((p) => p.includes(`at most ${MAX_EXERCISES}`)));
  lesson.together = [{ kind: 'choose', question: 'Q?', options: [{ text: 'a', correct: false }, { text: 'b', correct: false }] }];
  assert.ok(validateLesson(lesson).some((p) => p.includes('exactly one correct')));
});

test('markTokens labels each word of a prompt as task, topic or neither', () => {
  const ex = { kind: 'mark', text: 'Explain why it is important to sleep well.', task: ['Explain why'], topic: ['it is important to sleep well'] };
  assert.deepEqual(
    markTokens(ex).map((t) => t.expected),
    ['task', 'task', 'topic', 'topic', 'topic', 'topic', 'topic', 'topic']
  );
});

test('checkMark wants every task word, nothing extra, and at least half of the topic', () => {
  const ex = { kind: 'mark', text: 'Compare living in a city and living in a village.', task: ['Compare'], topic: ['living in a city and living in a village'] };
  const right = markTokens(ex).map((t) => t.expected);
  assert.equal(checkMark(ex, right).correct, true);
  // half of the topic is enough
  assert.equal(checkMark(ex, right.map((l, i) => (i > 5 ? null : l))).correct, true);
  // task word missing
  assert.deepEqual(checkMark(ex, right.map((l, i) => (i === 0 ? null : l))), { taskOk: false, topicOk: true, correct: false });
  // a topic word marked as task
  assert.equal(checkMark(ex, right.map((l, i) => (i === 1 ? 'task' : l))).taskOk, false);
  // too little of the topic
  assert.equal(checkMark(ex, right.map((l, i) => (i > 1 ? null : l))).topicOk, false);
});

test('validation rejects a mark phrase that is not in the text', () => {
  const lesson = structuredClone(getLesson('writing-from-prompts', 'read'));
  lesson.together[0].topic = ['not in the prompt'];
  assert.ok(validateLesson(lesson).some((p) => p.includes('mark phrase not found')));
});

// ── The short-story course and the archived novel ──

test('the short story course builds one story: one piece per lesson, in order', () => {
  const course = getCourse('short-story');
  assert.deepEqual(course.story, { minWords: 600, maxWords: 1000 });
  assert.deepEqual(course.lessons.map((l) => l.write.storyPiece), ['character', 'opening', 'setting', 'dialogue', 'plan', 'draft', 'final']);
  assert.deepEqual(course.lessons.map((l) => l.write.startFrom ?? null), [null, null, null, null, null, 'pieces', 'draft']);
  for (const l of course.lessons) assert.equal(l.remember.length, 3, l.id);
});

test('the novel course is archived, not deleted, so old progress still works', () => {
  const novel = getCourse('writing-a-novel');
  assert.equal(novel.archived, true);
  assert.ok(!novel.optional);
  assert.deepEqual(novel.lessons.map((l) => l.id), ['premise', 'characters', 'plot', 'chapter', 'revise-book']);
});

test('story pieces are validated: a known name, a story course, and each piece only once', () => {
  const lesson = structuredClone(getLesson('short-story', 'character'));
  lesson.write.storyPiece = 'poem';
  assert.ok(validateLesson(lesson).some((p) => p.includes('storyPiece must be one of')));
  const noStory = { id: 'x', title: 'X', lessons: [getLesson('short-story', 'character')] };
  assert.ok(validateCourse(noStory).some((p) => p.includes('needs a course with a story')));
  const setting = getLesson('short-story', 'setting');
  const twice = {
    id: 'y',
    title: 'Y',
    story: { minWords: 1, maxWords: 2 },
    lessons: [getLesson('short-story', 'character'), { ...setting, id: 'z', write: { ...setting.write, storyPiece: 'character' } }],
  };
  assert.ok(validateCourse(twice).some((p) => p.includes('written in two lessons')));
  assert.ok(STORY_PIECES.includes('final'));
});

// ── Starting the editor from the story ──

const piece = (p, text, createdAt = '2026-12-01T10:00:00.000Z', blocks = null) => ({ piece: p, text, createdAt, blocks });

test('storyStartBlocks: lesson 6 gets the plan first, then opening, setting, dialogue, and the sketch last', () => {
  const blocks = storyStartBlocks('pieces', [
    piece('character', 'Nadia, 27.'),
    piece('opening', 'Line one.\n\nLine two.'),
    piece('setting', 'The launderette.'),
    piece('dialogue', null),
    piece('plan', '1. Beginning'),
    piece('draft', 'old draft'),
  ]);
  const headings = blocks.filter((b) => b.type === 'h2').map((b) => b.text);
  assert.deepEqual(headings, [PIECE_HEADINGS.plan, PIECE_HEADINGS.opening, PIECE_HEADINGS.setting, PIECE_HEADINGS.character]);
  assert.deepEqual(
    blocks.filter((b) => b.type === 'paragraph').map((b) => b.text),
    ['1. Beginning', 'Line one.', 'Line two.', 'The launderette.', 'Nadia, 27.']
  );
  assert.equal(new Set(blocks.map((b) => b.id)).size, blocks.length);
});

test('storyStartBlocks: lesson 7 gets the newest of the draft and the revised story', () => {
  const older = piece('draft', 'The draft.', '2026-12-01T10:00:00.000Z');
  const newer = piece('final', 'The revision.', '2026-12-02T10:00:00.000Z');
  assert.deepEqual(storyStartBlocks('draft', [older, newer]).map((b) => b.text), ['The revision.']);
  assert.deepEqual(storyStartBlocks('draft', [older]).map((b) => b.text), ['The draft.']);
  // a saved piece's own blocks (headings, lists) are kept, with fresh ids
  const withBlocks = piece('draft', 'Title\nText', '2026-12-03T10:00:00.000Z', [
    { id: 'a', type: 'h1', text: 'Title' },
    { id: 'b', type: 'paragraph', text: 'Text' },
  ]);
  const out = storyStartBlocks('draft', [older, withBlocks]);
  assert.deepEqual(out.map((b) => [b.type, b.text]), [['h1', 'Title'], ['paragraph', 'Text']]);
  assert.ok(out.every((b) => b.id !== 'a' && b.id !== 'b'));
  assert.deepEqual(storyStartBlocks('draft', []), []);
  assert.deepEqual(storyStartBlocks('pieces', []), []);
});

// ── Writing problems and the lessons that teach them ──

test('detectIssues finds dialogue punctuation mistakes and leaves correct dialogue alone', async () => {
  const { detectIssues } = await import('../src/data/writingIssues.js');
  for (const wrong of ['"I don\'t know" she said.', '"Where were you"? he asked.', '"Close the door." She said.', '"Wait!", he shouted.', '“Hello”, she said.']) {
    assert.deepEqual(detectIssues(wrong), ['dialogue-punctuation'], wrong);
  }
  assert.deepEqual(detectIssues('"I don\'t know," she said. "Where?" he asked. "Wait!" he shouted.'), []);
});

test('detectIssues finds choppy sentences and missing linking words in prose', async () => {
  const { detectIssues } = await import('../src/data/writingIssues.js');
  assert.deepEqual(detectIssues('I went out. It rained. I sat down. I ate. I slept. I woke up.'), ['short-choppy-sentences', 'few-linking-words']);
  const linked =
    'I went out early because the sun was shining over the hills. It started to rain later, so I sat down in a small cafe. ' +
    'When the rain stopped, I walked back along the river, which was full and fast. After lunch I slept for an hour. ' +
    'Then I woke up and read my book until dinner time came. Finally, I called my sister to tell her about the day.';
  assert.deepEqual(detectIssues(linked), []);
  assert.deepEqual(detectIssues('Too short. Only two.'), []);
});

test('repeatedIssues needs the problem in this piece and in at least one of the last four', async () => {
  const { repeatedIssues } = await import('../src/data/writingIssues.js');
  assert.deepEqual(repeatedIssues(['tense-shift'], [[], []]), []);
  assert.deepEqual(repeatedIssues([], [['tense-shift'], ['tense-shift']]), []);
  const r = repeatedIssues(['tense-shift', 'off-task', 'made-up'], [['off-task'], [], ['tense-shift', 'off-task'], [], ['off-task']]);
  assert.deepEqual(r.map((x) => [x.id, x.count, x.of]), [['off-task', 3, 5], ['tense-shift', 2, 5]]);
});

test('every problem is taught by a lesson, and lessonForIssue prefers one not finished', () => {
  const ISSUE_IDS = WRITING_ISSUE_IDS;
  for (const id of ISSUE_IDS) assert.ok(lessonForIssue(id), `no lesson teaches ${id}`);
  assert.deepEqual(lessonForIssue('missing-topic-sentence'), {
    courseId: 'writing-from-prompts',
    courseTitle: 'Writing from prompts',
    lessonId: 'paragraph',
    lessonTitle: 'Build a strong paragraph',
    finished: false,
  });
  const next = lessonForIssue('missing-topic-sentence', { 'writing-from-prompts': ['paragraph'] });
  assert.deepEqual([next.courseId, next.lessonId], ['opinion-paragraph', 'topic-sentence']);
  const all = { 'writing-from-prompts': ['paragraph'], 'opinion-paragraph': ['topic-sentence'], 'exam-essay': ['paragraphs'] };
  assert.deepEqual([lessonForIssue('missing-topic-sentence', all).lessonId, lessonForIssue('missing-topic-sentence', all).finished], ['paragraph', true]);
  assert.equal(lessonForIssue('not-a-problem'), null);
});

test('validation rejects a lesson that teaches an unknown problem', () => {
  const lesson = structuredClone(getLesson('writing-from-prompts', 'paragraph'));
  lesson.teaches = ['made-up'];
  assert.ok(validateLesson(lesson).some((p) => p.includes('unknown writing issue')));
});

test('the prompt engineering course: six lessons from a clear task to learning with AI', () => {
  const course = getCourse('prompt-engineering');
  assert.equal(course.level, 'B1–B2');
  assert.ok(!course.optional && !course.archived && !course.story);
  assert.deepEqual(course.lessons.map((l) => l.id), ['clear-task', 'context', 'format', 'examples', 'refine', 'learn-with-ai']);
  for (const l of course.lessons) {
    assert.equal(l.remember.length, 3, l.id);
    assert.ok(l.write.targetWords <= 70, `${l.id}: a prompt is short`);
  }
  // it sits with the core courses, before the creative and archived ones
  const order = COURSES.map((c) => c.id);
  assert.ok(order.indexOf('prompt-engineering') < order.indexOf('short-story'));
});

