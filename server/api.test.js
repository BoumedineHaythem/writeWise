import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_PATH = ':memory:';
process.env.AI_PROVIDER = 'rules';
process.env.GEMINI_API_KEY = '';
const { createApp } = await import('./index.js');
const { analyzeWriting } = await import('./feedback/analyze.js');
const { db } = await import('./db.js');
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
  const bad = await call('POST', '/auth/signup', { body: { name: '', email: 'nope', password: 'short' } });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.fields.email && bad.body.fields.password && bad.body.fields.name);

  const signup = await call('POST', '/auth/signup', { body: { name: 'Sam', email: 'Sam@Example.com', password: 'password123' } });
  assert.equal(signup.status, 201);
  assert.equal(signup.body.user.email, 'sam@example.com');

  const dup = await call('POST', '/auth/signup', { body: { name: 'Sam', email: 'sam@example.com', password: 'password123' } });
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
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Ana', email: 'ana@example.com', password: 'password123' } })).body;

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
  const other = (await call('POST', '/auth/signup', { body: { name: 'Bo', email: 'bo@example.com', password: 'password123' } })).body.token;
  assert.equal((await call('GET', `/sessions/${created.body.session.id}`, { token: other })).status, 404);
});

test('learning state', async () => {
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Li', email: 'li@example.com', password: 'password123' } })).body;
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
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Pia', email: 'pia@example.com', password: 'password123' } })).body;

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
  const { token } = (await call('POST', '/auth/signup', { body: { name: 'Al', email: 'al@example.com', password: 'password123' } })).body;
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
