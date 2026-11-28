# Writewise

An English writing-practice app: React + Vite frontend (`src/`) and a Node.js backend (`server/`).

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

## Backend

- **Express 5** + **SQLite** (`node:sqlite`, no native build). The database file is `server/data/writewise.db`, created on first start.
- **Auth:** email + password (scrypt hashed). Login returns a random bearer token. Only its SHA-256 hash is stored, and tokens expire after 30 days.
- **AI (Gemini):** with `GEMINI_API_KEY` in `.env`, the app uses Gemini for:
  - **Feedback:** a CEFR level estimate, scores per area, strengths, inline corrections with explanations, and an improved version of the text.
  - **Prompts:** fresh writing prompts for a chosen topic and level, with tips and useful words.
  - **Coach:** a chat about one submitted piece of writing.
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

### API

All routes are under `/api`. Routes marked 🔒 need `Authorization: Bearer <token>`.

| Method | Path | |
|---|---|---|
| POST | `/auth/signup` | `{name, email, password}` → `{token, user}` |
| POST | `/auth/login` | `{email, password}` → `{token, user}` |
| POST | `/auth/logout` 🔒 | revokes the token |
| GET / PATCH / DELETE | `/me` 🔒 | profile (`name`, `weeklyGoal`); DELETE removes the account and its data |
| GET | `/prompts` | writing prompts |
| GET | `/courses`, `/courses/:id` | courses and milestones |
| GET | `/words?topic=&level=&q=`, `/words/today` | vocabulary |
| POST | `/sessions` 🔒 | `{prompt, text, blocks?}` → saved session with feedback (20+ words) |
| GET | `/sessions?limit=&offset=` 🔒 | history (summaries) |
| GET / DELETE | `/sessions/:id` 🔒 | one session with text and feedback |
| GET | `/progress?tzOffset=` 🔒 | totals, streaks, weekly words, focus-area scores |
| GET | `/learning` 🔒 | flashcards, known cards, practice list, finished milestones |
| POST | `/learning/import` 🔒 | merge state saved in the browser before login |
| PUT / DELETE | `/learning/flashcards/:wordId` 🔒 | add or remove a flashcard |
| PUT | `/learning/flashcards/:wordId/known` 🔒 | `{known: boolean}` |
| PUT / DELETE | `/learning/practice/:wordId` 🔒, POST `/learning/practice` `{wordIds}` | practice list |
| PUT / DELETE | `/learning/milestones/:courseId/:milestoneId` 🔒 | course progress |
| POST | `/ai/prompt` 🔒 | `{topic?, level?, type?}` → AI prompt with tips and useful words |
| POST | `/sessions/:id/coach` 🔒 | `{question, history?}` → `{answer}` from the AI coach |
| GET | `/health` | which feedback engine and AI features are on |
| GET | `/practice` 🔒 | spelling words to practise, from mistakes in your own writing (common ones if you have none yet) |
| POST | `/practice/results` 🔒 | `{results: [{word, correct}]}`; 2 correct in a row masters a word, until it is misspelled again |

Errors are returned as `{error, fields?}`, where `fields` maps an input name to a message.
