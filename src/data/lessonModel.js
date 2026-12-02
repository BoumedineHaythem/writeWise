/**
 * The lesson model (schemaVersion 2). Every lesson has the same seven parts, in this order:
 *
 *   1. goal       "By the end you can ..." (one sentence)
 *   2. learn      { text, keyIdea }: a short explanation of one skill (max LEARN_MAX_WORDS words)
 *   3. model      { text, annotations: [{ quote, note }] }: an example with 2-4 notes; each quote is
 *                 copied word for word from the text so it can be highlighted
 *   4. together   a guided exercise with instant feedback, or a list of 1-5 of them, each one of:
 *                   { kind: 'choose', question, options: [{ text, correct, why }] }
 *                   { kind: 'fix', instruction, sentence, answers: [string], explanation }
 *                   { kind: 'order', instruction, parts: [string] (in the right order), explanation }
 *                   { kind: 'mark', instruction, text, task: [phrase], topic: [phrase], explanation }
 *                     (tap words to underline the task words and the topic; phrases are copied from text)
 *   5. write      { prompt, targetWords, tips?, usefulWords?, checklist: [3-4 strings],
 *                   storyPiece?, startFrom? }: opens the editor
 *                 storyPiece: which part of the course's story this writing becomes (see STORY_PIECES)
 *                 startFrom:  'pieces' fills the editor with the story pieces so far, 'draft' with the
 *                             latest draft (only in a course with `story`)
 *   6. check      no data: the learner ticks write.checklist before "Get feedback"
 *   7. remember   [{ question, options, answer (index), explain }]: 2-3 recall questions,
 *                 reviewed REVIEW_GAP_DAYS after the lesson is finished
 *
 * Plus id, title, minutes and targetSkill { id, label }, which the AI coach comments on first, and
 * optionally teaches: [issue id] (see writingIssues.js): problems this lesson fixes, so the feedback can
 * suggest it when a learner keeps making one of them.
 *
 * A course has id, title, tagline, level, lessons, and optionally:
 *   optional: true   shown in the "Optional" group
 *   archived: true   kept (progress and reviews still work) but shown only under "Archived courses"
 *   story: { minWords, maxWords }   the lessons build one story together; see the "My story" page
 *
 * Lessons written in the first format ("milestones" with summary / notes / keyIdea / tryIt) are
 * converted by migrateLesson, so old content and saved progress (keyed by lesson id) keep working.
 */

import { ISSUE_IDS } from './writingIssues.js';

export const SCHEMA_VERSION = 2;
export const LEARN_MAX_WORDS = 150;
export const DEFAULT_TARGET_WORDS = 120;
export const EXERCISE_KINDS = ['choose', 'fix', 'order', 'mark'];
export const MAX_EXERCISES = 5;
/** Parts of a course story, in reading order. `plan` is shown apart (notes, not prose); `final` is the revised draft. */
export const STORY_PIECES = ['character', 'opening', 'setting', 'dialogue', 'plan', 'draft', 'final'];
export const START_FROM = ['pieces', 'draft'];
/**
 * Spaced review of a finished lesson's recall questions, one schedule per question: due 1 day after the
 * lesson is finished, then 3 days later, then 7. A correct answer counts only on or after the due day,
 * so a question is learned after REVIEWS_TO_LEARN correct answers on different days.
 */
export const REVIEW_GAP_DAYS = [1, 3, 7];
export const REVIEWS_TO_LEARN = REVIEW_GAP_DAYS.length;

/** The lesson parts in display order, with the labels the course page shows. */
export const LESSON_PARTS = [
  { id: 'goal', label: 'Goal' },
  { id: 'learn', label: 'Learn' },
  { id: 'model', label: 'Model' },
  { id: 'together', label: 'Try it together' },
  { id: 'write', label: 'Write' },
  { id: 'check', label: 'Check' },
  { id: 'remember', label: 'Remember' },
];

export const countWords = (text) => (String(text || '').trim() ? String(text).trim().split(/\s+/).length : 0);
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const withStop = (s) => (/[.!?]$/.test(s) ? s : `${s}.`);

function slug(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Convert one lesson to the current model. Lessons already in it are returned unchanged. */
export function migrateLesson(lesson) {
  if (lesson?.schemaVersion === SCHEMA_VERSION) return lesson;
  if (!lesson || !lesson.id || !lesson.title) throw new Error('A lesson needs at least an id and a title.');

  const notes = Array.isArray(lesson.notes) ? lesson.notes : [];
  const keyIdea = lesson.keyIdea || '';
  const learnText = [lesson.summary, ...notes].filter(Boolean).map(withStop).join(' ');

  return {
    schemaVersion: SCHEMA_VERSION,
    migrated: true, // filled in from the first format: model, together and remember are still empty
    id: lesson.id,
    title: lesson.title,
    minutes: Number(lesson.minutes) || 10,
    targetSkill: { id: slug(lesson.id), label: lesson.title },
    goal: `By the end you can ${lowerFirst(lesson.title.replace(/[.!?]+$/, ''))}.`,
    learn: { text: learnText, keyIdea },
    model: null,
    together: null,
    write: {
      prompt: lesson.tryIt || `Write a short piece that practises: ${lowerFirst(lesson.title)}.`,
      targetWords: DEFAULT_TARGET_WORDS,
      checklist: [
        'My writing does what the task asks.',
        ...(keyIdea ? [`I used the key idea: ${keyIdea}`] : []),
        'I read it through once and fixed the mistakes I found.',
      ],
    },
    remember: [],
  };
}

/** Convert a course: the first format called its lessons "milestones". */
export function migrateCourse(course) {
  const { milestones, lessons, ...rest } = course;
  const list = lessons ?? milestones ?? [];
  return { ...rest, lessons: list.map(migrateLesson) };
}

/** Which of the seven parts a lesson actually has (migrated lessons can miss some). */
export function partsOf(lesson) {
  return LESSON_PARTS.filter((p) => {
    if (p.id === 'check') return Boolean(lesson.write?.checklist?.length);
    if (p.id === 'remember') return Boolean(lesson.remember?.length);
    return Boolean(lesson[p.id]);
  });
}

/** The lesson's guided exercises as a list (a lesson may hold one exercise or several). */
export const exercisesOf = (lesson) => (lesson?.together ? [].concat(lesson.together) : []);

function validateExercise(t, fail) {
  if (!EXERCISE_KINDS.includes(t?.kind)) {
    fail(`together.kind must be one of ${EXERCISE_KINDS.join(', ')}`);
    return;
  }
  if (t.kind === 'choose') {
    if (!t.question) fail('a choose exercise needs a question');
    if (!(t.options?.length >= 2)) fail('a choose exercise needs at least 2 options');
    if (t.options?.filter((o) => o.correct).length !== 1) fail('a choose exercise needs exactly one correct option');
  }
  if (t.kind === 'fix') {
    if (!t.sentence || !t.answers?.length) fail('a fix exercise needs a sentence and answers');
    if (t.answers?.some((a) => normalizeAnswer(a) === normalizeAnswer(t.sentence))) fail('the sentence to fix is already an answer');
  }
  if (t.kind === 'order' && !(t.parts?.length >= 3)) fail('an order exercise needs at least 3 parts');
  if (t.kind === 'mark') {
    if (!t.text) fail('a mark exercise needs a text');
    if (!t.task?.length || !t.topic?.length) fail('a mark exercise needs task and topic phrases');
    for (const ph of [...(t.task || []), ...(t.topic || [])]) {
      if (!t.text?.includes(ph)) fail(`mark phrase not found in its text: "${ph}"`);
    }
    if (t.text && markTokens(t).some((k) => k.expected === 'both')) fail(`a word is both a task word and topic in: "${t.text}"`);
  }
  if (!t.explanation && t.kind !== 'choose') fail('together.explanation is required');
}

/**
 * Problems with a lesson, as readable strings (empty when it follows the model).
 * Migrated lessons are allowed to miss the parts the first format had no content for.
 */
export function validateLesson(lesson) {
  const problems = [];
  const fail = (msg) => problems.push(`${lesson?.id ?? '?'}: ${msg}`);
  const optional = Boolean(lesson?.migrated);

  if (lesson?.schemaVersion !== SCHEMA_VERSION) fail('schemaVersion must be 2');
  for (const k of ['id', 'title', 'goal']) if (typeof lesson?.[k] !== 'string' || !lesson[k].trim()) fail(`${k} is required`);
  if (!(lesson?.minutes > 0)) fail('minutes must be positive');
  if (!lesson?.targetSkill?.id || !lesson?.targetSkill?.label) fail('targetSkill needs an id and a label');
  if (lesson?.goal && !lesson.goal.startsWith('By the end you can ')) fail('goal must start with "By the end you can "');
  for (const id of lesson?.teaches || []) if (!ISSUE_IDS.includes(id)) fail(`teaches: unknown writing issue "${id}"`);

  if (!lesson?.learn?.text) fail('learn.text is required');
  else if (countWords(lesson.learn.text) > LEARN_MAX_WORDS) fail(`learn.text is ${countWords(lesson.learn.text)} words (max ${LEARN_MAX_WORDS})`);

  if (lesson?.model) {
    const notes = lesson.model.annotations || [];
    if (notes.length < 2 || notes.length > 4) fail('model needs 2-4 annotations');
    for (const a of notes) {
      if (!a.quote || !lesson.model.text?.includes(a.quote)) fail(`annotation quote not found in model text: "${a.quote}"`);
      if (!a.note) fail('every annotation needs a note');
    }
  } else if (!optional) fail('model is required');

  const exercises = exercisesOf(lesson);
  if (exercises.length) {
    if (exercises.length > MAX_EXERCISES) fail(`together holds at most ${MAX_EXERCISES} exercises`);
    for (const t of exercises) validateExercise(t, fail);
  } else if (!optional) fail('together is required');

  const w = lesson?.write;
  if (!w?.prompt) fail('write.prompt is required');
  if (!(w?.targetWords >= 20)) fail('write.targetWords must be at least 20');
  if (!(w?.checklist?.length >= 2 && w.checklist.length <= 4) || (!optional && w.checklist.length < 3)) {
    fail('write.checklist needs 3-4 items');
  }
  if (w?.storyPiece !== undefined && !STORY_PIECES.includes(w.storyPiece)) fail(`write.storyPiece must be one of ${STORY_PIECES.join(', ')}`);
  if (w?.startFrom !== undefined && !START_FROM.includes(w.startFrom)) fail(`write.startFrom must be one of ${START_FROM.join(', ')}`);

  const r = lesson?.remember || [];
  if (!optional && (r.length < 2 || r.length > 3)) fail('remember needs 2-3 questions');
  for (const q of r) {
    if (!q.question || !(q.options?.length >= 2)) fail('a recall question needs a question and options');
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) fail(`recall answer index out of range: "${q.question}"`);
  }
  return problems;
}

export function validateCourse(course) {
  const problems = [];
  if (!course.id || !course.title) problems.push(`${course.id ?? '?'}: a course needs an id and a title`);
  if (!course.lessons?.length) problems.push(`${course.id}: a course needs lessons`);
  const ids = new Set();
  const pieces = new Set();
  for (const l of course.lessons || []) {
    if (ids.has(l.id)) problems.push(`${course.id}: duplicate lesson id "${l.id}"`);
    ids.add(l.id);
    problems.push(...validateLesson(l).map((p) => `${course.id}/${p}`));
    const piece = l.write?.storyPiece;
    if (piece) {
      if (!course.story) problems.push(`${course.id}/${l.id}: storyPiece needs a course with a story`);
      if (pieces.has(piece)) problems.push(`${course.id}/${l.id}: story piece "${piece}" is written in two lessons`);
      pieces.add(piece);
    }
    if (l.write?.startFrom && !course.story) problems.push(`${course.id}/${l.id}: startFrom needs a course with a story`);
  }
  if (course.story && !(course.story.minWords > 0 && course.story.maxWords >= course.story.minWords)) {
    problems.push(`${course.id}: story needs minWords and maxWords`);
  }
  return problems;
}

/** Compare a typed fix with an answer: ignore extra spaces and curly/straight quote differences. */
export function normalizeAnswer(s) {
  return String(s || '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export const isCorrectFix = (exercise, typed) =>
  exercise.answers.some((a) => normalizeAnswer(a) === normalizeAnswer(typed));

/**
 * The words of a mark exercise, each with the label it should get: 'task', 'topic' or null.
 * A word belongs to a phrase when its characters fall inside that phrase in the text.
 */
export function markTokens(exercise) {
  const ranges = (phrases, label) =>
    (phrases || []).flatMap((ph) => {
      const at = exercise.text.indexOf(ph);
      return at < 0 ? [] : [{ start: at, end: at + ph.length, label }];
    });
  const spans = [...ranges(exercise.task, 'task'), ...ranges(exercise.topic, 'topic')];
  return [...exercise.text.matchAll(/\S+/g)].map((m) => {
    const start = m.index;
    const end = start + m[0].length;
    const hits = new Set(spans.filter((sp) => start < sp.end && end > sp.start).map((sp) => sp.label));
    return { text: m[0], expected: hits.size > 1 ? 'both' : ([...hits][0] ?? null) };
  });
}

/**
 * Check a mark exercise. `labels` has one entry per word: 'task', 'topic' or null.
 * Right when every task word is marked as task and nothing else is, and the words marked as topic
 * are all in the topic and cover at least half of it (learners rarely underline every small word).
 */
export function checkMark(exercise, labels) {
  const tokens = markTokens(exercise);
  const taskOk = tokens.every((t, i) => (t.expected === 'task') === (labels[i] === 'task'));
  const topicWords = tokens.filter((t) => t.expected === 'topic').length;
  const marked = tokens.map((t, i) => (labels[i] === 'topic' ? t : null)).filter(Boolean);
  const topicOk = marked.every((t) => t.expected === 'topic') && marked.length * 2 >= topicWords;
  return { taskOk, topicOk, correct: taskOk && topicOk };
}

/** Is this order of parts the right one? `order` lists the parts as the learner arranged them. */
export const isCorrectOrder = (exercise, order) =>
  order.length === exercise.parts.length && order.every((p, i) => p === exercise.parts[i]);

/** When the next review is due after passing review `stage` (0 = the lesson was just finished). */
/**
 * When a question is next due after `stage` counted correct answers: the start of the (UTC) day
 * REVIEW_GAP_DAYS[stage] days after `from`, so any time on that day counts. null once it is learned.
 */
export function reviewDueAt(stage, from = new Date()) {
  const days = REVIEW_GAP_DAYS[stage];
  if (days === undefined) return null; // learned
  const d = new Date(new Date(from).getTime() + days * 864e5);
  return `${d.toISOString().slice(0, 10)}T00:00:00.000Z`;
}
