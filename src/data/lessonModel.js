/**
 * The lesson model (schemaVersion 2). Every lesson has the same seven parts, in this order:
 *
 *   1. goal       "By the end you can ..." (one sentence)
 *   2. learn      { text, keyIdea }: a short explanation of one skill (max LEARN_MAX_WORDS words)
 *   3. model      { text, annotations: [{ quote, note }] }: an example with 2-4 notes; each quote is
 *                 copied word for word from the text so it can be highlighted
 *   4. together   a guided exercise with instant feedback, one of:
 *                   { kind: 'choose', question, options: [{ text, correct, why }] }
 *                   { kind: 'fix', instruction, sentence, answers: [string], explanation }
 *                   { kind: 'order', instruction, parts: [string] (in the right order), explanation }
 *   5. write      { prompt, targetWords, tips?, usefulWords?, checklist: [3-4 strings] }: opens the editor
 *   6. check      no data: the learner ticks write.checklist before "Get feedback"
 *   7. remember   [{ question, options, answer (index), explain }]: 2-3 recall questions,
 *                 reviewed REVIEW_GAP_DAYS after the lesson is finished
 *
 * Plus id, title, minutes and targetSkill { id, label }, which the AI coach comments on first.
 *
 * Lessons written in the first format ("milestones" with summary / notes / keyIdea / tryIt) are
 * converted by migrateLesson, so old content and saved progress (keyed by lesson id) keep working.
 */

export const SCHEMA_VERSION = 2;
export const LEARN_MAX_WORDS = 150;
export const DEFAULT_TARGET_WORDS = 120;
export const EXERCISE_KINDS = ['choose', 'fix', 'order'];
/** Days until each spaced review of a finished lesson: 1 day after, then 3 days later, then 7. */
export const REVIEW_GAP_DAYS = [1, 3, 7];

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

  const t = lesson?.together;
  if (t) {
    if (!EXERCISE_KINDS.includes(t.kind)) fail(`together.kind must be one of ${EXERCISE_KINDS.join(', ')}`);
    if (t.kind === 'choose') {
      if (!(t.options?.length >= 2)) fail('a choose exercise needs at least 2 options');
      if (t.options?.filter((o) => o.correct).length !== 1) fail('a choose exercise needs exactly one correct option');
    }
    if (t.kind === 'fix') {
      if (!t.sentence || !t.answers?.length) fail('a fix exercise needs a sentence and answers');
      if (t.answers?.some((a) => normalizeAnswer(a) === normalizeAnswer(t.sentence))) fail('the sentence to fix is already an answer');
    }
    if (t.kind === 'order' && !(t.parts?.length >= 3)) fail('an order exercise needs at least 3 parts');
    if (!t.explanation && t.kind !== 'choose') fail('together.explanation is required');
  } else if (!optional) fail('together is required');

  const w = lesson?.write;
  if (!w?.prompt) fail('write.prompt is required');
  if (!(w?.targetWords >= 20)) fail('write.targetWords must be at least 20');
  if (!(w?.checklist?.length >= 2 && w.checklist.length <= 4) || (!optional && w.checklist.length < 3)) {
    fail('write.checklist needs 3-4 items');
  }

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
  for (const l of course.lessons || []) {
    if (ids.has(l.id)) problems.push(`${course.id}: duplicate lesson id "${l.id}"`);
    ids.add(l.id);
    problems.push(...validateLesson(l).map((p) => `${course.id}/${p}`));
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

/** Is this order of parts the right one? `order` lists the parts as the learner arranged them. */
export const isCorrectOrder = (exercise, order) =>
  order.length === exercise.parts.length && order.every((p, i) => p === exercise.parts[i]);

/** When the next review is due after passing review `stage` (0 = the lesson was just finished). */
export function reviewDueAt(stage, from = new Date()) {
  const days = REVIEW_GAP_DAYS[stage];
  if (days === undefined) return null; // all reviews passed
  return new Date(new Date(from).getTime() + days * 864e5).toISOString();
}
