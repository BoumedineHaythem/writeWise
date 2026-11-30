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
