// Small client for the Scrivo backend (server/). In dev, Vite proxies /api to it.

const TOKEN_KEY = 'ww-token';

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function setToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable: the session lasts until the tab closes */
  }
}

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

async function request(method, path, body) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the Scrivo server. Is it running?');
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) setToken(null);
    throw new ApiError(res.status, data?.error || `Request failed (${res.status}).`, data?.fields);
  }
  return data;
}

const enc = encodeURIComponent;

export const api = {
  // auth
  async signup(name, email, password, extra = {}) {
    const data = await request('POST', '/auth/signup', { name, email, password, ...extra });
    setToken(data.token);
    return data.user;
  },
  async login(email, password) {
    const data = await request('POST', '/auth/login', { email, password });
    setToken(data.token);
    return data.user;
  },
  async logout() {
    try {
      await request('POST', '/auth/logout');
    } finally {
      setToken(null);
    }
  },
  me: () => request('GET', '/me').then((d) => d.user),
  updateMe: (changes) => request('PATCH', '/me', changes).then((d) => d.user),
  async deleteAccount() {
    await request('DELETE', '/me');
    setToken(null);
  },

  // content
  prompts: () => request('GET', '/prompts').then((d) => d.prompts),

  // writing sessions
  // lesson: { courseId, lessonId } when the piece answers a lesson's Write task
  submitWriting: (prompt, text, blocks, plan, lesson) =>
    request('POST', '/sessions', { prompt, text, blocks, plan, lesson }).then((d) => d.session),
  sessions: (limit = 20) => request('GET', `/sessions?limit=${limit}`),
  session: (id) => request('GET', `/sessions/${enc(id)}`).then((d) => d.session),
  challengeCorrection: (id, index, on) =>
    request(on ? 'PUT' : 'DELETE', `/sessions/${enc(id)}/corrections/${enc(index)}/challenge`).then((d) => d.session),
  sharePiece: (id) => request('POST', `/sessions/${enc(id)}/share`),
  unsharePiece: (id) => request('DELETE', `/sessions/${enc(id)}/share`),
  sharedPiece: (token) => request('GET', `/shared/${enc(token)}`),
  commentOnShared: (token, name, text) => request('POST', `/shared/${enc(token)}/comments`, { name, text }),
  saveRevision: (id, attempts) => request('POST', `/sessions/${enc(id)}/revision`, { attempts }).then((d) => d.session),
  progress: (weeks = 6) => request('GET', `/progress?tzOffset=${new Date().getTimezoneOffset()}&weeks=${weeks}`),

  // AI (Gemini) helpers
  health: () => request('GET', '/health'),
  generatePrompt: (options = {}) => request('POST', '/ai/prompt', options),
  commentOnPlan: (prompt, plan) => request('POST', '/ai/plan', { prompt, ...plan }),
  checkSentence: (rule, sentence) => request('POST', '/ai/check-sentence', { rule, sentence }),
  coach: (sessionId, question, history) => request('POST', `/sessions/${enc(sessionId)}/coach`, { question, history }),

  // spelling practice built from the user's own mistakes
  practice: () => request('GET', '/practice'),
  savePracticeResults: (results) => request('POST', '/practice/results', { results }),
  practiceClues: (words) => request('POST', '/practice/clues', { words }),

  // learning state (each call returns the full updated state)
  learning: () => request('GET', '/learning'),
  importLearning: (state) => request('POST', '/learning/import', state),
  addFlashcard: (id) => request('PUT', `/learning/flashcards/${enc(id)}`),
  removeFlashcard: (id) => request('DELETE', `/learning/flashcards/${enc(id)}`),
  setKnown: (id, known) => request('PUT', `/learning/flashcards/${enc(id)}/known`, { known }),
  addPractice: (id) => request('PUT', `/learning/practice/${enc(id)}`),
  addPracticeMany: (wordIds) => request('POST', '/learning/practice', { wordIds }),
  removePractice: (id) => request('DELETE', `/learning/practice/${enc(id)}`),
  addMilestone: (courseId, milestoneId) => request('PUT', `/learning/milestones/${enc(courseId)}/${enc(milestoneId)}`),
  removeMilestone: (courseId, milestoneId) => request('DELETE', `/learning/milestones/${enc(courseId)}/${enc(milestoneId)}`),
  // spaced reviews of finished lessons
  lessonReviews: () => request('GET', '/learning/reviews'),
  // answers: [{ courseId, lessonId, index, answer }], one per recall question answered
  answerLessonReviews: (answers) => request('POST', '/learning/reviews', { answers }),

  // "My story": the learner's latest piece for each story lesson of a course
  story: (courseId) => request('GET', `/story/${enc(courseId)}`),
};
