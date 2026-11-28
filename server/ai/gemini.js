import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';

/**
 * Thin wrapper around the Gemini API (Google GenAI SDK).
 * Enabled when GEMINI_API_KEY is set (put it in .env, which git ignores).
 *
 * Gemini models are sometimes overloaded (HTTP 503) or rate-limited (429).
 * Each call tries the configured model, then the fallback models, with a short pause between,
 * and gives up when the overall time limit is reached.
 */

let client;
const getClient = () => (client ??= new GoogleGenAI({ apiKey: config.geminiApiKey }));

export const geminiEnabled = () => Boolean(config.geminiApiKey);

export class AiUnavailableError extends Error {}

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withFallback(timeoutMs, run) {
  if (!geminiEnabled()) throw new AiUnavailableError('AI is not configured on this server.');
  const models = [config.geminiModel, ...config.geminiFallbackModels.filter((m) => m !== config.geminiModel)];
  const deadline = Date.now() + timeoutMs;
  let lastError;
  for (let i = 0; i < models.length; i++) {
    const left = deadline - Date.now();
    if (left < 1500) break;
    try {
      return await run(models[i], AbortSignal.timeout(left));
    } catch (err) {
      lastError = err;
      const status = err?.status ?? err?.code;
      const retryable = RETRYABLE.has(status) || err?.name === 'TimeoutError' || err?.name === 'AbortError';
      if (!retryable) throw err;
      console.warn(`[gemini] ${models[i]} failed (${status ?? err.name}); ${i + 1 < models.length ? 'trying next model' : 'giving up'}`);
      if (status !== undefined && i + 1 < models.length) await sleep(400);
    }
  }
  throw lastError ?? new Error('Gemini request timed out.');
}

/**
 * Ask Gemini for JSON that matches `schema` (a JSON Schema object).
 * Throws on timeout, API errors, or a reply that is not valid JSON.
 */
export function generateJson({ system, prompt, schema, temperature = 0.4, timeoutMs = config.aiTimeoutMs }) {
  return withFallback(timeoutMs, async (model, abortSignal) => {
    const res = await getClient().models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: system,
        temperature,
        responseMimeType: 'application/json',
        responseJsonSchema: schema,
        abortSignal,
      },
    });
    const text = res.text;
    if (!text) throw new Error(`Gemini returned no text (finish reason: ${res.candidates?.[0]?.finishReason ?? 'unknown'})`);
    return JSON.parse(text);
  });
}

/** Plain-text chat reply. `history` is [{role: 'user'|'model', text}]. */
export function generateText({ system, history, temperature = 0.6, timeoutMs = config.aiTimeoutMs }) {
  return withFallback(timeoutMs, async (model, abortSignal) => {
    const res = await getClient().models.generateContent({
      model,
      contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      config: { systemInstruction: system, temperature, abortSignal },
    });
    const text = res.text?.trim();
    if (!text) throw new Error('Gemini returned an empty reply.');
    return text;
  });
}
