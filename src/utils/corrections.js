// Which corrections to show first. The server ranks them when a piece is marked
// (recurring mistakes and the learner's weakest area first); older pieces fall back to this.

export const TYPES_FOR_AREA = {
  grammar: ['grammar', 'punctuation', 'spelling'],
  vocabulary: ['word-choice', 'spelling'],
  structure: ['style', 'grammar'],
  coherence: ['style'],
};

export const TOP_COUNT = 3;

/** Indices of the corrections to show first, most important first. */
export function topCorrectionIndices(feedback) {
  const corrections = feedback?.corrections || [];
  if (Array.isArray(feedback?.topCorrections)) {
    return feedback.topCorrections.filter((i) => i >= 0 && i < corrections.length).slice(0, TOP_COUNT);
  }
  const preferred = TYPES_FOR_AREA[feedback?.focusArea] || [];
  return corrections
    .map((c, i) => ({ i, score: preferred.includes(c.type) ? 1 : 0 }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, TOP_COUNT)
    .map((x) => x.i);
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Find where each correction sits in the text. Corrections arrive in reading order,
 * so each search starts after the previous match; single words only match whole words.
 * Returns non-overlapping ranges sorted by position.
 */
export function locateCorrections(text, corrections) {
  const ranges = [];
  const overlaps = (s, e) => ranges.some((r) => s < r.end && e > r.start);
  let cursor = 0;
  corrections.forEach((c, index) => {
    if (!c.original) return;
    const word = /^[A-Za-z']+$/.test(c.original);
    const re = new RegExp(word ? `(?<![A-Za-z'])${escapeRe(c.original)}(?![A-Za-z'])` : escapeRe(c.original), 'g');
    const matches = [...text.matchAll(re)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
    const pick =
      matches.find((m) => m.start >= cursor && !overlaps(m.start, m.end)) ||
      matches.find((m) => !overlaps(m.start, m.end));
    if (!pick) return;
    ranges.push({ ...pick, index });
    cursor = pick.end;
  });
  return ranges.sort((a, b) => a.start - b.start);
}

/*
 * Indirect vs direct feedback (Van Beuningen et al., 2012): for spelling, punctuation and
 * word choice the learner sees where the mistake is and its kind, and finds the fix;
 * grammar keeps the direct correction with its rule.
 */
export const INDIRECT_TYPES = ['spelling', 'punctuation', 'word-choice'];
export const isIndirect = (c) => INDIRECT_TYPES.includes(c?.type);

/**
 * Hide the answers to corrections the learner should find themselves.
 * Notes such as “recieve” → “receive” become “recieve” → “?”: the fix is replaced only in a note
 * that also names the mistake, so ordinary uses of a common word elsewhere stay as they are.
 * `isHidden(c)` says which corrections are still hidden.
 */
export function hideAnswers(text, corrections, isHidden) {
  let out = String(text ?? '');
  for (const c of corrections || []) {
    if (!isHidden(c) || !c.original || !c.suggestion) continue;
    if (c.original.trim().toLowerCase() === c.suggestion.trim().toLowerCase()) continue;
    const word = (w) => new RegExp(`(?<![\\p{L}\\p{N}'])${escapeRe(w.trim())}(?![\\p{L}\\p{N}'])`, 'giu');
    if (!word(c.original).test(out)) continue;
    out = out.replace(word(c.suggestion), '?');
  }
  return out;
}

const squash = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

/**
 * Is the learner's fix right? Spacing and curly quotes never matter; capital letters matter only
 * when the correction is about capitals (i → I, sunday → Sunday).
 */
export function isCorrectFix(attempt, correction) {
  const a = squash(attempt);
  const want = squash(correction.suggestion);
  const caseFix = squash(correction.original).toLowerCase() === want.toLowerCase();
  return caseFix ? a === want : a.toLowerCase() === want.toLowerCase();
}

/** The sentence around a correction, split so the mistake can be shown in place. */
export function sentenceAround(text, range) {
  const before = text.slice(0, range.start);
  const after = text.slice(range.end);
  const startCut = Math.max(before.search(/[^.!?\n]*$/), 0);
  const endMatch = after.search(/[.!?\n]/);
  const endCut = endMatch === -1 ? after.length : endMatch + 1;
  return {
    before: before.slice(startCut).trimStart(),
    mistake: text.slice(range.start, range.end),
    after: after.slice(0, endCut),
  };
}

/** The text with the learner's attempts put in place of the marked mistakes. */
export function applyAttempts(text, corrections, attempts) {
  const byIndex = new Map(attempts.map((a) => [a.index, a.text]));
  const ranges = locateCorrections(text, corrections).filter((r) => byIndex.has(r.index));
  let out = '';
  let pos = 0;
  for (const r of ranges) {
    out += text.slice(pos, r.start) + byIndex.get(r.index);
    pos = r.end;
  }
  return out + text.slice(pos);
}

const sentenceForm = (s, keepCase) => {
  const t = squash(s).replace(/[.!?]+$/, '');
  return keepCase ? t : t.toLowerCase();
};

/**
 * Is the learner's corrected sentence right? Exact match after tidying spacing and the final full stop,
 * or: the fix is in, the mistake is gone, and the rest is about the same length.
 * Capital letters matter only for the capital-letters rule.
 */
export function isCorrectSentence(answer, item) {
  const keepCase = item.rule === 'capital-letters';
  const a = sentenceForm(answer, keepCase);
  if (a === sentenceForm(item.expected, keepCase)) return true;
  const fix = sentenceForm(item.suggestion, keepCase);
  const wrong = sentenceForm(item.original, keepCase);
  const hasWord = (text, w) => new RegExp(`(^|[^A-Za-z'])${escapeRe(w)}($|[^A-Za-z'])`).test(text);
  const lengthOk = Math.abs(a.length - sentenceForm(item.expected, keepCase).length) <= Math.max(6, item.expected.length * 0.15);
  return lengthOk && hasWord(a, fix) && !hasWord(a, wrong);
}
