import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_PATH = ':memory:';
process.env.AI_PROVIDER = 'rules';
process.env.GEMINI_API_KEY = '';
const { createApp } = await import('./index.js');
const { analyzeWriting } = await import('./feedback/analyze.js');
const { db } = await import('./db.js');
const ADULT = { ageGroup: '15-or-older', aiConsent: true };
const { rankCorrections } = await import('./routes/sessions.js');

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

const SAMPLE =
  'My favourite place is the old library near my house. i go there every weekend because it is very quiet and very nice. ' +
  'The tall windows let in a lot of light, and I definately feel calm when I read there. However, it can be cold in winter. ' +
  'In the end, it is the place where I recieve the most peace.';

test('signup, login, me, logout', async () => {
  const bad = await call('POST', '/auth/signup', { body: { name: '', email: 'nope', password: 'short', ...ADULT } });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.fields.email && bad.body.fields.password && bad.body.fields.name);
  // consent and age are required; under 15 needs a parent or guardian
  const noConsent = await call('POST', '/auth/signup', { body: { name: 'Kim', email: 'kim@example.com', password: 'password123', ageGroup: '15-or-older' } });
  assert.equal(noConsent.status, 400);
  assert.ok(noConsent.body.fields.aiConsent);
  const child = await call('POST', '/auth/signup', { body: { name: 'Kid', email: 'kid@example.com', password: 'password123', ageGroup: 'under-15', aiConsent: true } });
  assert.equal(child.status, 400);
  assert.ok(child.body.fields.parentEmail && child.body.fields.parentConsent);
  const childOk = await call('POST', '/auth/signup', { body: { name: 'Kid', email: 'kid@example.com', password: 'password123', ageGroup: 'under-15', aiConsent: true, parentEmail: 'parent@example.com', parentConsent: true } });
  assert.equal(childOk.status, 201);
  assert.equal(db.prepare("SELECT parent_email FROM users WHERE email = 'kid@example.com'").get().parent_email, 'parent@example.com');

  const signup = await call('POST', '/auth/signup', { body: { name: 'Sam', email: 'Sam@Example.com', password: 'password123', ...ADULT } });
  assert.equal(signup.status, 201);
  assert.equal(signup.body.user.email, 'sam@example.com');

  const dup = await call('POST', '/auth/signup', { body: { name: 'Sam', email: 'sam@example.com', password: 'password123', ...ADULT } });
  assert.equal(dup.status, 409);

  const wrong = await call('POST', '/auth/login', { body: { email: 'sam@example.com', password: 'wrongpass' } });
  assert.equal(wrong.status, 401);

  const login = await call('POST', '/auth/login', { body: { email: 'SAM@example.com', password: 'password123' } });
  assert.equal(login.status, 200);
  const { token } = login.body;

  assert.equal((await call('GET', '/me', { token })).body.user.name, 'Sam');
  assert.equal((await call('PATCH', '/me', { token, body: { weeklyGoal: 5 } })).body.user.weeklyGoal, 5);
  assert.equal((await call('POST', '/auth/logout', { token })).status, 204);
  assert.equal((await call('GET', '/me', { token })).status, 401);
});

test('content endpoints', async () => {
  assert.ok((await call('GET', '/prompts')).body.prompts.length > 0);
  const courses = (await call('GET', '/courses')).body.courses;
  assert.ok(courses.length > 0 && courses[0].minutes > 0);
  assert.equal((await call('GET', `/courses/${courses[0].id}`)).body.course.id, courses[0].id);
  assert.equal((await call('GET', '/courses/nope')).status, 404);
  const emails = (await call('GET', '/words?topic=emails')).body.words;
  assert.ok(emails.length > 0 && emails.every((w) => w.topic === 'Emails'));
  assert.ok((await call('GET', '/words/today')).body.word.id);
});

test('writing sessions, feedback and progress', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Ana', email: 'ana@example.com', password: 'password123', ...ADULT } })).body;

  assert.equal((await call('GET', '/sessions')).status, 401);
  const tooShort = await call('POST', '/sessions', { token, body: { prompt: 'Describe a calm place.', text: 'Too short.' } });
  assert.equal(tooShort.status, 400);

  const created = await call('POST', '/sessions', { token, body: { prompt: 'Describe a place that makes you feel calm.', text: SAMPLE } });
  assert.equal(created.status, 201);
  const fb = created.body.session.feedback;
  assert.equal(fb.observations.length, 4);
  assert.deepEqual(fb.mistakes.map((m) => m.word).sort(), ['definitely', 'receive']);
  assert.ok(fb.observations.find((o) => o.id === 'grammar').text.includes('“I”'));

  const list = await call('GET', '/sessions', { token });
  assert.equal(list.body.total, 1);
  assert.equal(list.body.sessions[0].text, undefined); // summary only

  const one = await call('GET', `/sessions/${created.body.session.id}`, { token });
  assert.equal(one.body.session.text, SAMPLE);

  const progress = (await call('GET', '/progress?tzOffset=0', { token })).body;
  assert.equal(progress.totals.totalSessions, 1);
  assert.equal(progress.totals.currentStreak, 1);
  assert.equal(progress.sessionsThisWeek, 1);
  assert.equal(progress.weekly.length, 6);
  assert.equal(progress.days.length, 7);
  assert.equal(progress.days[6].today, true);
  assert.equal(progress.days[6].sessions, 1);
  assert.equal(progress.timeline.length, 1);
  assert.equal(progress.timeline[0].scores.grammar, created.body.session.feedback.scores.grammar);
  assert.ok(progress.mistakeTypes.find((m) => m.type === 'spelling').count >= 2);
  assert.deepEqual(progress.topMisspellings.map((m) => m.word).sort(), ['definitely', 'receive']);
  assert.equal(progress.focusAreas.length, 4);

  // other users can't see it
  const other = (await call('POST', '/auth/signup', { body: { name: 'Bo', email: 'bo@example.com', password: 'password123', ...ADULT } })).body.token;
  assert.equal((await call('GET', `/sessions/${created.body.session.id}`, { token: other })).status, 404);
});

test('learning state', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Li', email: 'li@example.com', password: 'password123', ...ADULT } })).body;
  let s = (await call('PUT', '/learning/flashcards/concise', { token })).body;
  assert.deepEqual(s.flashcardIds, ['concise']);
  s = (await call('PUT', '/learning/flashcards/concise/known', { token, body: { known: true } })).body;
  assert.deepEqual(s.knownIds, ['concise']);
  s = (await call('PUT', '/learning/flashcards/concise', { token })).body; // re-add resets known
  assert.deepEqual(s.knownIds, []);
  assert.equal((await call('PUT', '/learning/flashcards/not-a-word', { token })).status, 404);

  s = (await call('POST', '/learning/practice', { token, body: { wordIds: ['vivid', 'impact'] } })).body;
  assert.deepEqual(s.practiceIds, ['vivid', 'impact']);
  s = (await call('DELETE', '/learning/practice/vivid', { token })).body;
  assert.deepEqual(s.practiceIds, ['impact']);

  s = (await call('PUT', '/learning/milestones/writing-emails/subject', { token })).body;
  assert.deepEqual(s.completed, { 'writing-emails': ['subject'] });
  assert.equal((await call('PUT', '/learning/milestones/writing-emails/nope', { token })).status, 404);

  s = (await call('POST', '/learning/import', { token, body: { flashcardIds: ['vivid', 'bogus'], knownIds: ['vivid'] } })).body;
  assert.deepEqual(s.flashcardIds.sort(), ['concise', 'vivid']);
  assert.deepEqual(s.knownIds, ['vivid']);
});

test('analyzer praises clean writing more than messy writing', () => {
  const clean = analyzeWriting(
    'Every morning, I walk to the small park beside the river. The air feels fresh, and the birds sing loudly. ' +
      'However, the best moment comes when the sun rises over the water. Because the light changes so quickly, ' +
      'I always bring my notebook. Overall, this short walk gives me energy for the whole day.'
  );
  const messy = analyzeWriting('i think it is good. it is good. it is very very good and nice thing i like it alot it is good good');
  assert.ok(clean.scores.grammar > messy.scores.grammar);
  assert.ok(clean.scores.vocabulary > messy.scores.vocabulary);
});

test('practice from own mistakes, mastery and comeback', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Pia', email: 'pia@example.com', password: 'password123', ...ADULT } })).body;

  // No writing yet: starter list of common mistakes
  let p = (await call('GET', '/practice', { token })).body;
  assert.equal(p.starter, true);
  assert.ok(p.words.length > 0 && p.words.every((w) => !w.fromYourWriting && w.sentence.includes('____')));

  await call('POST', '/sessions', { token, body: { prompt: 'Describe a calm place.', text: SAMPLE } });
  p = (await call('GET', '/practice', { token })).body;
  assert.equal(p.starter, false);
  assert.deepEqual(p.words.map((w) => w.word).sort(), ['definitely', 'receive']);
  const def = p.words.find((w) => w.word === 'definitely');
  assert.equal(def.mistake, 'definately');
  assert.equal(def.fromYourWriting, true);
  assert.match(def.sentence, /I ____ feel calm/); // their own sentence, blanked
  assert.ok(def.meaning);

  // Spaced mastery: right on 3 different days. Answers before the due day don't count.
  // "Time passes" by moving the due date into the past.
  const passDays = () => db.prepare("UPDATE spelling_practice SET due_at = '2000-01-01T00:00:00.000Z' WHERE due_at IS NOT NULL").run();
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'definitely', correct: true }, { word: 'receive', correct: false }] } })).body;
  assert.deepEqual(p.words.map((w) => w.word), ['receive']); // definitely is not due again today
  const later = p.later.find((w) => w.word === 'definitely');
  assert.equal(later.stage, 1);
  assert.ok(later.dueAt > new Date().toISOString()); // scheduled for a later day
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'definitely', correct: true }] } })).body;
  assert.equal(p.later.find((w) => w.word === 'definitely').stage, 1); // extra practice on the same day: no progress

  passDays();
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'definitely', correct: true }] } })).body;
  assert.equal(p.later.find((w) => w.word === 'definitely').stage, 2);
  passDays();
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'definitely', correct: true }] } })).body;
  assert.deepEqual(p.mastered, ['definitely']);
  assert.equal(p.masterySessions, 3);

  // A wrong answer moves a word back a step and makes it due again
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'receive', correct: true }] } })).body;
  passDays();
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'receive', correct: false }] } })).body;
  const rec = p.words.find((w) => w.word === 'receive');
  assert.ok(rec, 'receive is due again');
  assert.equal(rec.stage, 0);

  // Misspelling it again in new writing brings it back
  await new Promise((r) => setTimeout(r, 5));
  const again = 'Tomorrow I will definately visit the park with my family. We like to walk there because the trees are tall and the air is fresh.';
  await call('POST', '/sessions', { token, body: { prompt: 'Plans', text: again } });
  p = (await call('GET', '/practice', { token })).body;
  const back = p.words.find((w) => w.word === 'definitely');
  assert.ok(back);
  assert.equal(back.count, 2);
  assert.match(back.sentence, /Tomorrow I will ____ visit/);

  assert.equal((await call('POST', '/practice/results', { token, body: { results: [] } })).status, 400);
});

test('AI routes explain when AI is not set up', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Al', email: 'al@example.com', password: 'password123', ...ADULT } })).body;
  assert.equal((await call('POST', '/ai/prompt', { token, body: {} })).status, 503);
  const s = (await call('POST', '/sessions', { token, body: { prompt: 'Calm place', text: SAMPLE } })).body.session;
  // rule-based feedback still gives highlightable corrections
  assert.ok(s.feedback.corrections.some((c) => c.original.toLowerCase() === 'definately' && SAMPLE.includes(c.original)));
  assert.equal((await call('POST', `/sessions/${s.id}/coach`, { token, body: { question: 'Why?' } })).status, 503);
  assert.equal((await call('POST', '/ai/prompt', { body: {} })).status, 401);
  assert.equal((await call('GET', '/health')).body.feedbackEngine, 'rules');
});

test('top corrections put recurring mistakes and the weakest area first', () => {
  const feedback = {
    focusArea: 'vocabulary',
    corrections: [
      { original: 'goed', suggestion: 'went', type: 'grammar' },
      { original: 'nice', suggestion: 'pleasant', type: 'word-choice' },
      { original: 'definately', suggestion: 'definitely', type: 'spelling' },
      { original: ',', suggestion: '.', type: 'punctuation' },
    ],
  };
  const previous = [{ corrections: [{ original: 'Definately', suggestion: 'definitely', type: 'spelling' }] }];
  assert.deepEqual(rankCorrections(feedback, previous), [2, 1, 0]);
  assert.deepEqual(rankCorrections(feedback, []), [1, 2, 0]);
});

test('revise step: the learner fixes marked mistakes, checked on the server', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Rio', email: 'rio@example.com', password: 'password123', ...ADULT } })).body;
  const s = (await call('POST', '/sessions', { token, body: { prompt: 'Calm place', text: SAMPLE } })).body.session;
  const cs = s.feedback.corrections;
  const def = cs.findIndex((c) => c.original.toLowerCase() === 'definately');
  const rec = cs.findIndex((c) => c.original.toLowerCase() === 'recieve');
  assert.ok(def >= 0 && rec >= 0);
  assert.equal(s.revision, null);

  const r = await call('POST', `/sessions/${s.id}/revision`, { token, body: { attempts: [{ index: def, text: ' Definitely ' }, { index: rec, text: 'recieve' }] } });
  assert.equal(r.status, 200);
  const rev = r.body.session.revision;
  assert.equal(rev.correct, 1);
  assert.equal(rev.total, 2);
  assert.match(rev.revisedText, /I Definitely feel calm/);
  assert.equal((await call('GET', `/sessions/${s.id}`, { token })).body.session.revision.correct, 1);

  assert.equal((await call('POST', `/sessions/${s.id}/revision`, { token, body: { attempts: [{ index: 99, text: 'x' }] } })).status, 400);
  const other = (await call('POST', '/auth/signup', { body: { name: 'Zed', email: 'zed@example.com', password: 'password123', ...ADULT } })).body.token;
  assert.equal((await call('POST', `/sessions/${s.id}/revision`, { token: other, body: { attempts: [{ index: def, text: 'definitely' }] } })).status, 404);
});

test('grammar practice appears once the same grammar point is wrong in 2 pieces', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Gus', email: 'gus@example.com', password: 'password123', ...ADULT } })).body;
  const one = 'Yesterday i walked to the old harbour with my sister. We watched the boats and talked about our plans for the summer holidays.';
  const two = 'Every morning i make coffee before work. Then I read the news for ten minutes and write a short list of what I need to do.';
  await call('POST', '/sessions', { token, body: { prompt: 'A day', text: one } });
  let p = (await call('GET', '/practice', { token })).body;
  assert.equal(p.grammar.length, 0); // one piece is not a pattern yet
  await call('POST', '/sessions', { token, body: { prompt: 'Mornings', text: two } });
  p = (await call('GET', '/practice', { token })).body;
  assert.equal(p.grammar.length, 1);
  const g = p.grammar[0];
  assert.equal(g.rule, 'capital-letters');
  assert.equal(g.pieces, 2);
  assert.match(g.sentence, /Every morning i make coffee/); // the newest example, from their own writing
  assert.match(g.expected, /Every morning I make coffee/);
  assert.ok(g.ruleText && g.modelRight);
  // same spaced schedule as spelling
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'grammar:capital-letters', correct: true }] } })).body;
  assert.equal(p.grammar.length, 0);
  assert.equal(p.grammarLater[0].stage, 1);
});

test('spelling patterns: a mini-lesson when 2+ own mistakes share a pattern', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Pat', email: 'pat@example.com', password: 'password123', ...ADULT } })).body;
  const text = 'I recieve a letter from my freind every month. It is the best part of my week, and I always write back the same evening with news.';
  await call('POST', '/sessions', { token, body: { prompt: 'Letters', text } });
  const p = (await call('GET', '/practice', { token })).body;
  const ie = p.patterns.find((x) => x.id === 'ie-ei');
  assert.ok(ie, 'ie/ei pattern found');
  assert.deepEqual(ie.yourWords.map((w) => w.word).sort(), ['friend', 'receive']);
  assert.ok(ie.rule && ie.family.length);
});

test('flashcards are recalled on the spaced schedule', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Flo', email: 'flo@example.com', password: 'password123', ...ADULT } })).body;
  await call('PUT', '/learning/flashcards/concise', { token });
  await call('PUT', '/learning/flashcards/vivid', { token });
  let p = (await call('GET', '/practice', { token })).body;
  assert.deepEqual(p.cards.due.map((c) => c.wordId), ['concise', 'vivid']);
  assert.match(p.cards.due[0].sentence, /____/);
  p = (await call('POST', '/practice/results', { token, body: { results: [{ word: 'card:concise', correct: true }] } })).body;
  assert.deepEqual(p.cards.due.map((c) => c.wordId), ['vivid']);
  assert.equal(p.cards.later[0].stage, 1);
});

test('streaks allow one rest day per week', async () => {
  const { streaks } = await import('./routes/sessions.js');
  // Day numbers: day 0 is Thu 1 Jan 1970.
  const mon = 20458; // Mon 5 Jan 2026
  // Mon Tue _ Thu Fri: one gap in the week → streak of 4 (the gap is a rest day)
  let r = streaks([mon, mon + 1, mon + 3, mon + 4], mon + 4);
  assert.equal(r.currentStreak, 4);
  assert.deepEqual([...r.restDays], [mon + 2]);
  // two gaps in the same week → only the latest run counts
  r = streaks([mon, mon + 2, mon + 4], mon + 4);
  assert.equal(r.currentStreak, 2);
  // a gap of two days in a row is not a rest day
  r = streaks([mon, mon + 1, mon + 4], mon + 4);
  assert.equal(r.currentStreak, 1);
  assert.equal(r.longestStreak, 2);
  // nothing written yet today: the streak still counts up to yesterday
  r = streaks([mon, mon + 1], mon + 2);
  assert.equal(r.currentStreak, 2);
});

test('"This seems wrong": a flagged correction leaves practice and revision', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Chi', email: 'chi@example.com', password: 'password123', ...ADULT } })).body;
  const s = (await call('POST', '/sessions', { token, body: { prompt: 'Calm place', text: SAMPLE } })).body.session;
  const def = s.feedback.corrections.findIndex((c) => c.original.toLowerCase() === 'definately');
  assert.deepEqual(s.challenged, []);
  let p = (await call('GET', '/practice', { token })).body;
  assert.ok(p.words.some((w) => w.word === 'definitely'));

  const r = await call('PUT', `/sessions/${s.id}/corrections/${def}/challenge`, { token });
  assert.deepEqual(r.body.session.challenged, [def]);
  p = (await call('GET', '/practice', { token })).body;
  assert.ok(!p.words.some((w) => w.word === 'definitely'));
  // a flagged correction is not scored in a revision
  const rev = (await call('POST', `/sessions/${s.id}/revision`, { token, body: { attempts: [{ index: def, text: 'x' }, { index: s.feedback.corrections.findIndex((c) => c.original.toLowerCase() === 'recieve'), text: 'receive' }] } })).body.session.revision;
  assert.equal(rev.total, 1);
  // undo
  assert.deepEqual((await call('DELETE', `/sessions/${s.id}/corrections/${def}/challenge`, { token })).body.session.challenged, []);
  assert.equal((await call('PUT', `/sessions/${s.id}/corrections/99/challenge`, { token })).status, 404);
});

test('share a piece with a teacher: read-only link, comments, turn off', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Mia Lopez', email: 'mia@example.com', password: 'password123', ...ADULT } })).body;
  const s = (await call('POST', '/sessions', { token, body: { prompt: 'Calm place', text: SAMPLE } })).body.session;
  assert.equal(s.share, null);
  const shared = (await call('POST', `/sessions/${s.id}/share`, { token })).body;
  assert.ok(shared.share.token.length >= 20);
  // sharing again keeps the same link
  assert.equal((await call('POST', `/sessions/${s.id}/share`, { token })).body.share.token, shared.share.token);

  // anyone with the link (no login) can read it; only the first name, no email
  const pub = await call('GET', `/shared/${shared.share.token}`);
  assert.equal(pub.status, 200);
  assert.equal(pub.body.piece.author, 'Mia');
  assert.equal(pub.body.piece.text, SAMPLE);
  assert.ok(!JSON.stringify(pub.body).includes('mia@example.com'));

  // a teacher comments; the learner sees it on their piece
  assert.equal((await call('POST', `/shared/${shared.share.token}/comments`, { body: { name: 'Ms Chen', text: '' } })).status, 400);
  const c = await call('POST', `/shared/${shared.share.token}/comments`, { body: { name: 'Ms Chen', text: 'Lovely description. Check your spelling of "definitely".' } });
  assert.equal(c.status, 201);
  const mine = (await call('GET', `/sessions/${s.id}`, { token })).body.session;
  assert.equal(mine.teacherComments[0].name, 'Ms Chen');

  // only the owner can share; turning it off closes the link
  const other = (await call('POST', '/auth/signup', { body: { name: 'Ned', email: 'ned@example.com', password: 'password123', ...ADULT } })).body.token;
  assert.equal((await call('POST', `/sessions/${s.id}/share`, { token: other })).status, 404);
  assert.equal((await call('DELETE', `/sessions/${s.id}/share`, { token })).body.share, null);
  assert.equal((await call('GET', `/shared/${shared.share.token}`)).status, 404);
});

test('lesson writing: the target skill is looked up on the server and stored with the piece', async () => {
  const token = (await call('POST', '/auth/signup', { body: { name: 'Lia', email: 'lia@example.com', password: 'password123', ...ADULT } })).body.token;
  const lesson = { courseId: 'writing-from-prompts', lessonId: 'plan' };
  const res = await call('POST', '/sessions', { token, body: { prompt: 'A lesson prompt', text: SAMPLE, lesson } });
  assert.equal(res.status, 201);
  const s = res.body.session;
  assert.deepEqual(s.lesson.targetSkill, { id: 'pick-organise-write', label: 'Following a plan: one main idea and 2-3 points' });
  assert.equal(s.lesson.lessonTitle, 'Plan in one minute');
  // the rules engine names the skill but does not invent a judgement on it
  assert.deepEqual(s.feedback.targetSkill, { id: 'pick-organise-write', label: 'Following a plan: one main idea and 2-3 points', strength: null, improvement: null });
  assert.equal((await call('GET', `/sessions/${s.id}`, { token })).body.session.lesson.lessonId, 'plan');
  assert.equal((await call('GET', '/sessions', { token })).body.sessions[0].lesson.courseId, 'writing-from-prompts');

  // free writing has no lesson and no skill section
  const free = (await call('POST', '/sessions', { token, body: { prompt: 'Free prompt', text: SAMPLE } })).body.session;
  assert.equal(free.lesson, null);
  assert.equal(free.feedback.targetSkill, undefined);

  const bad = await call('POST', '/sessions', { token, body: { prompt: 'x', text: SAMPLE, lesson: { courseId: 'writing-from-prompts', lessonId: 'nope' } } });
  assert.equal(bad.status, 404);
});

test('lesson skill prompt for the AI engines asks for the skill first', async () => {
  const { skillInstructions, skillFeedback } = await import('./feedback/analyze.js');
  const text = skillInstructions({ id: 'x', label: 'Using linking words' });
  assert.match(text, /"Using linking words"/);
  assert.match(text, /FIRST/);
  assert.match(text, /one strength and exactly one improvement/);
  assert.deepEqual(skillFeedback({ id: 'x', label: 'L' }, '  Good.  ', ''), { id: 'x', label: 'L', strength: 'Good.', improvement: null });
});

test('finished lessons come back for review 1, 3 and 7 days later', async () => {
  const token = (await call('POST', '/auth/signup', { body: { name: 'Rev', email: 'rev@example.com', password: 'password123', ...ADULT } })).body.token;
  const uid = db.prepare("SELECT id FROM users WHERE email = 'rev@example.com'").get().id;
  const dueRow = () => db.prepare("SELECT stage, due_at FROM lesson_reviews WHERE user_id = ? AND lesson_id = 'plan'").get(uid);
  const makeDue = () => db.prepare("UPDATE lesson_reviews SET due_at = '2000-01-01T00:00:00.000Z' WHERE user_id = ? AND lesson_id = 'plan'").run(uid);
  const daysAhead = (iso) => Math.round((Date.parse(iso) - Date.now()) / 864e5);

  await call('PUT', '/learning/milestones/writing-from-prompts/plan', { token });
  let r = (await call('GET', '/learning/reviews', { token })).body;
  assert.equal(r.due.length, 0);
  assert.equal(daysAhead(r.nextDueAt), 1);
  assert.equal((await call('POST', '/learning/reviews/writing-from-prompts/plan', { token, body: { answers: [0, 1] } })).status, 409);

  makeDue();
  r = (await call('GET', '/learning/reviews', { token })).body;
  assert.equal(r.due.length, 1);
  assert.equal(r.due[0].lessonTitle, 'Plan in one minute');
  assert.equal(r.due[0].questions.length, 3);
  const right = r.due[0].questions.map((q) => q.answer);

  // a wrong answer keeps the step and brings it back tomorrow
  let out = (await call('POST', '/learning/reviews/writing-from-prompts/plan', { token, body: { answers: right.map((a, i) => (i === 1 ? a + 1 : a)) } })).body;
  assert.deepEqual([out.result.passed, out.result.correct, out.result.stage], [false, 2, 0]);
  assert.equal(daysAhead(dueRow().due_at), 1);

  for (const [stage, gap] of [[1, 3], [2, 7]]) {
    makeDue();
    out = (await call('POST', '/learning/reviews/writing-from-prompts/plan', { token, body: { answers: right } })).body;
    assert.equal(out.result.passed, true);
    assert.equal(out.result.stage, stage);
    assert.equal(daysAhead(dueRow().due_at), gap);
  }
  makeDue();
  out = (await call('POST', '/learning/reviews/writing-from-prompts/plan', { token, body: { answers: right } })).body;
  assert.equal(out.result.stage, 3);
  assert.equal(out.result.dueAt, null);
  assert.equal(out.completed, 1);
  assert.equal((await call('POST', '/learning/reviews/writing-from-prompts/plan', { token, body: { answers: right } })).status, 404);

  // un-ticking a lesson removes its reviews; importing old progress schedules them
  await call('DELETE', '/learning/milestones/writing-from-prompts/plan', { token });
  assert.equal(dueRow(), undefined);
  await call('POST', '/learning/import', { token, body: { completed: { 'writing-from-prompts': ['plan', 'nope'] } } });
  assert.equal(dueRow().stage, 0);
});

test('My story: the latest piece for each story lesson, in lesson order, only your own', async () => {
  const signup = async (name, email) =>
    (await call('POST', '/auth/signup', { body: { name, email, password: 'password123', ...ADULT } })).body.token;
  const token = await signup('Sto', 'story@example.com');
  const other = await signup('Oth', 'story-other@example.com');
  const submit = (tok, lessonId, text) =>
    call('POST', '/sessions', { token: tok, body: { prompt: 'p', text, lesson: { courseId: 'short-story', lessonId } } });

  assert.equal((await call('GET', '/story/short-story')).status, 401);
  assert.equal((await call('GET', '/story/writing-emails', { token })).status, 404);

  let s = (await call('GET', '/story/short-story', { token })).body;
  assert.deepEqual(s.pieces.map((p) => p.piece), ['character', 'opening', 'setting', 'dialogue', 'plan', 'draft', 'final']);
  assert.ok(s.pieces.every((p) => p.text === null && p.sessionId === null));
  assert.deepEqual(s.course.story, { minWords: 600, maxWords: 1000 });

  await submit(token, 'setting', `First setting. ${SAMPLE}`);
  await submit(token, 'character', SAMPLE);
  await submit(token, 'setting', `Second setting. ${SAMPLE}`);
  await submit(other, 'opening', `Another learner's opening. ${SAMPLE}`);
  await call('POST', '/sessions', { token, body: { prompt: 'free writing', text: SAMPLE } }); // not a story piece

  s = (await call('GET', '/story/short-story', { token })).body;
  const by = Object.fromEntries(s.pieces.map((p) => [p.piece, p]));
  assert.ok(by.setting.text.startsWith('Second setting.'), 'the latest version wins');
  assert.equal(by.setting.lessonTitle, 'Setting with the senses');
  assert.ok(by.character.wordCount > 20);
  assert.equal(by.opening.text, null, 'another learner never shows up');
});

