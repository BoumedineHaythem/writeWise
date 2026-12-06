import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

const geminiApiKey = process.env.GEMINI_API_KEY || '';

// Which engine writes feedback: 'gemini', 'claude' or 'rules' (built-in analyzer).
// Default: Gemini when a key is set, else Claude if AI_FEEDBACK=1, else rules.
const aiProvider =
  process.env.AI_PROVIDER || (geminiApiKey ? 'gemini' : process.env.AI_FEEDBACK === '1' ? 'claude' : 'rules');

export const config = {
  port: Number(process.env.PORT) || 3001,
  // HOST=127.0.0.1 when a reverse proxy (Caddy, nginx) sits in front, so the app port is not exposed
  host: process.env.HOST || undefined,
  dbPath: process.env.DB_PATH || path.join(here, 'data', 'writewise.db'),
  tokenTtlDays: Number(process.env.TOKEN_TTL_DAYS) || 30,
  aiProvider,
  // kept for backwards compatibility with the AI_FEEDBACK=1 switch
  aiFeedback: aiProvider === 'claude',
  aiModel: process.env.AI_MODEL || 'claude-opus-5-5',
  geminiApiKey,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  // tried in order when the main model is busy or rate-limited
  geminiFallbackModels: (process.env.GEMINI_FALLBACK_MODELS || 'gemini-3.1-flash-lite,gemini-3.8-flash')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean),
  aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS) || 45000,
  distDir: path.join(here, '..', 'dist'),
  minWords: 20,
  maxWords: 5000,
};
