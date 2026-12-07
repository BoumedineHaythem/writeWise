# Scrivo

Your own English writing teacher: you write, Scrivo marks your page like a teacher's pen, you fix your own
mistakes, and they turn into spaced practice. React + Vite frontend (`src/`) and a Node.js backend (`server/`).

## What's where

| Path | |
|---|---|
| `src/` | The web app. Design tokens in `src/styles/tokens.css` (light and dark themes) |
| `server/` | The API, SQLite database, AI feedback and the rule-based checker |
| `brand/SCRIVO_BRAND_AND_UI.md` | Brand and UX guide: colours, type, voice, the learning loop |
| `brand/scrivo-logos/` | Logo, icon and favicon sources |
| `brand/corvo-kit/` | Corvo the crow, our mascot: poses, rig, animations. The app uses `src/components/Corvo.jsx` |
| `public/how-scrivo-works.html` | Public guide to the learning process and how the app is built |
| `render.yaml`, `deploy/render/` | Free hosting on Render (quick; the free plan wipes the database on sleep/restart) |
| `deploy/oracle/` | Free hosting on an Oracle Cloud server (keeps data; more setup) |

## Running it

Requires Node.js 22.9+ (the backend uses the built-in `node:sqlite` and `--env-file-if-exists`).

For AI features, create a `.env` file in the project root (it is git-ignored):

```
GEMINI_API_KEY=your-key-here
```

```bash
npm install
npm run server   # API on http://localhost:3001 (restarts on file changes)
npm run dev      # frontend on http://localhost:5173, proxies /api to the server
```

Production: `npm run build` then `npm start`. The server then serves the built frontend from `dist/` and the API from the same port.

Tests: `npm test` (runs against an in-memory database).

Previews (Claude Code): `.claude/launch.json` also has `api-verify` (port 3011, no AI, a throwaway database in
`server/data/verify.db`) and `frontend-verify` (port 5180, talks to that API), so checks never touch your real data.

## The learning loop

Every piece goes through **Plan → Write → Mark → Fix → Compare → Practise**:

- **Mark:** the top 3 corrections show first (recurring mistakes and the learner's focus area). Spelling,
  punctuation and word-choice answers stay hidden until the learner tries to fix them.
- **Feedback order:** one strength, the most useful thing to improve, "try this next time", corrections, then scores.
- **Compare:** the improved version unlocks after the learner has fixed their own text.
- **Practise:** misspelled words come back in the learner's own sentences. A word is learned after 3 right
  answers on 3 different days (2, then 4 days apart). Each word shows what it is (word type, kind of thing,
  meaning) so practice tests spelling, not memory; hints give the first letter, the spelling rule behind the
  mistake, then the word with its vowels left out.

## Backend

- **Express 5** + **SQLite** (`node:sqlite`, no native build). The database file is `server/data/writewise.db` (the name is from the app's old name, kept so existing data still loads), created on first start.
- **Auth:** email + password (scrypt hashed). Login returns a random bearer token. Only its SHA-256 hash is stored, and tokens expire after 30 days.
- **AI (Gemini):** with `GEMINI_API_KEY` in `.env`, the app uses Gemini for:
  - **Feedback:** a CEFR level estimate, scores per area, strengths, inline corrections with explanations, and an improved version of the text.
  - **Prompts:** fresh writing prompts for a chosen topic and level, with tips and useful words.
  - **Coach:** a chat about one submitted piece of writing.
  - **Practice clues:** a short "what it is" clue for practice words that are in no built-in list. Each is
    written once and saved in the `word_clues` table for everyone.
  - If the main model is busy, the server tries the fallback models. If all of them fail, feedback comes from the built-in analyzer.
- **Built-in analyzer:** a rule-based checker that needs no AI. It scores grammar, vocabulary, sentence structure and coherence, and flags common misspellings, weak words, very long or repetitive sentences, and missing linking words.
- **Claude:** feedback can use Claude instead: set `AI_PROVIDER=claude` and `ANTHROPIC_API_KEY`.
- **Content** (courses, words, prompts) is read from `src/data/`, so the frontend and backend share one source.

### Environment variables

| Variable | Default | |
|---|---|---|
| `PORT` | `3001` | |
| `DB_PATH` | `server/data/writewise.db` | `:memory:` for a throwaway DB |
| `TOKEN_TTL_DAYS` | `30` | |
| `GEMINI_API_KEY` | | turns on Gemini feedback, prompts and coach. Keep it in `.env` (git-ignored) |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | |
| `GEMINI_FALLBACK_MODELS` | `gemini-3.1-flash-lite,gemini-3.8-flash` | tried in order when the main model is busy |
| `AI_PROVIDER` | `gemini` if a key is set, else `rules` | `gemini`, `claude` or `rules` for feedback |
| `AI_TIMEOUT_MS` | `45000` | overall time limit for one AI request, fallbacks included |
| `AI_MODEL` | `claude-opus-5-5` | Claude model when `AI_PROVIDER=claude` |
| `ANTHROPIC_API_KEY` | | needed only when `AI_PROVIDER=claude` |
| `AI_MARKS_PER_10MIN` | `6` | pieces one learner can send for AI marking in 10 minutes (then "please wait") |
| `AI_MARKS_PER_DAY` | `20` | AI-marked pieces per learner per day; after that the basic checker marks, with a note |
| `AI_CLUES_PER_10MIN`, `AI_CLUES_PER_DAY` | `15`, `40` | AI practice-clue requests per learner; past them, practice gives letter hints only |
| `AI_ASSIST_PER_DAY` | `60` | coach, prompt, plan and sentence-check requests per learner per day |
| `AI_TOTAL_PER_DAY` | `1500` | all AI calls by all learners in a day; protects the key (counts reset at midnight UTC) |

### API

All routes are under `/api`. Routes marked 🔒 need `Authorization: Bearer <token>`.

| Method | Path | |
|---|---|---|
| POST | `/auth/signup` | `{name, email, password, ageGroup, aiConsent}` (+ `parentEmail`, `parentConsent` under 15) → `{token, user}` |
| POST | `/auth/login` | `{email, password}` → `{token, user}` |
| POST | `/auth/logout` 🔒 | revokes the token |
| GET / PATCH / DELETE | `/me` 🔒 | profile (`name`, `weeklyGoal`); DELETE removes the account and its data |
| GET | `/prompts` | writing prompts |
| GET | `/courses`, `/courses/:id` | courses and milestones |
| GET | `/words?topic=&level=&q=`, `/words/today` | vocabulary |
| POST | `/sessions` 🔒 | `{prompt, text, blocks?}` → saved session with feedback (20+ words) |
| GET | `/sessions?limit=&offset=` 🔒 | history (summaries) |
| GET / DELETE | `/sessions/:id` 🔒 | one session with text and feedback |
| POST | `/sessions/:id/revision` 🔒 | the learner's own fixes → which ones are right; unlocks the improved version |
| PUT / DELETE | `/sessions/:id/corrections/:index/challenge` 🔒 | flag a correction as wrong (left out of practice) |
| POST / DELETE | `/sessions/:id/share` 🔒 | create or remove a private link for a teacher |
| GET | `/shared/:token`, POST `/shared/:token/comments` | read a shared piece; leave a comment |
| GET | `/progress?tzOffset=` 🔒 | totals, streaks, weekly words, focus-area scores |
| GET | `/learning` 🔒 | flashcards, known cards, practice list, finished milestones |
| POST | `/learning/import` 🔒 | merge state saved in the browser before login |
| PUT / DELETE | `/learning/flashcards/:wordId` 🔒 | add or remove a flashcard |
| PUT | `/learning/flashcards/:wordId/known` 🔒 | `{known: boolean}` |
| PUT / DELETE | `/learning/practice/:wordId` 🔒, POST `/learning/practice` `{wordIds}` | practice list |
| PUT / DELETE | `/learning/milestones/:courseId/:milestoneId` 🔒 | course progress |
| GET / POST | `/learning/reviews` 🔒 | lesson review quizzes due 1, 3 and 7 days after a lesson |
| GET | `/story/:courseId` 🔒 | "My story": the learner's latest piece for each part of a story course |
| POST | `/ai/prompt` 🔒 | `{topic?, level?, type?}` → AI prompt with tips and useful words |
| POST | `/ai/plan` 🔒 | a short comment on the learner's one-minute plan |
| POST | `/ai/check-sentence` 🔒 | checks a learner's own sentence in grammar practice |
| POST | `/sessions/:id/coach` 🔒 | `{question, history?}` → `{answer}` from the AI coach |
| GET | `/health` | which feedback engine and AI features are on |
| GET | `/practice` 🔒 | spelling words to practise, from mistakes in your own writing (common ones if you have none yet) |
| POST | `/practice/results` 🔒 | `{results: [{word, correct}]}`; a word is learned after 3 right answers on 3 different days |
| POST | `/practice/clues` 🔒 | `{words}` → `{clues: {word: {pos, kind, meaning} or null}}` for words without a built-in clue |

Errors are returned as `{error, fields?}`, where `fields` maps an input name to a message.
