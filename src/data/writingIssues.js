/**
 * Writing problems that a course lesson teaches how to fix. The AI feedback names the ones a piece shows
 * (feedback.issues); a few are also found by simple rules, so they work without the AI.
 * Lessons list the problems they teach in `teaches`. When a problem keeps coming back, the feedback
 * suggests a lesson for it under "Try this next time".
 */
export const WRITING_ISSUES = [
  { id: 'off-task', label: 'not answering every part of the task' },
  { id: 'missing-topic-sentence', label: 'paragraphs without a clear topic sentence' },
  { id: 'no-reasons-or-examples', label: 'ideas without reasons or examples' },
  { id: 'short-choppy-sentences', label: 'many short, choppy sentences' },
  { id: 'few-linking-words', label: 'few linking words between ideas' },
  { id: 'email-purpose-unclear', label: 'the purpose of an email coming too late' },
  { id: 'telling-not-showing', label: 'telling feelings instead of showing them' },
  { id: 'dialogue-punctuation', label: 'dialogue punctuation' },
  { id: 'tense-shift', label: 'switching between past and present tense' },
];
export const ISSUE_IDS = WRITING_ISSUES.map((i) => i.id);
export const issueLabel = (id) => WRITING_ISSUES.find((i) => i.id === id)?.label ?? id;

/** How "keeps making" is measured: present in this piece and in at least MIN_PIECES of the last WINDOW pieces. */
export const ISSUE_WINDOW = 5;
export const ISSUE_MIN_PIECES = 2;

const SPEECH_VERB = '(?:said|asked|replied|shouted|whispered|answered|cried|called|added)';
const DIALOGUE_ERRORS = [
  // "I don't know" she said.  (no comma inside the closing quote)
  new RegExp(`"[^"\\n]*[A-Za-z]"\\s+(?:[a-z]+\\s+)?${SPEECH_VERB}\\b`),
  // "Where were you"? he asked.  /  "Hello", she said.  (punctuation outside the quote)
  new RegExp(`"[^"\\n]+"\\s*[,.?!]\\s*(?:[A-Za-z]+\\s+)?${SPEECH_VERB}\\b`),
  // "Close the door." She said.  (full stop and a capital letter before the tag)
  new RegExp(`"[^"\\n]*\\."\\s+(?:He|She|They|I|We|You)\\s+${SPEECH_VERB}\\b`),
  // "Wait!", he shouted.  (an exclamation or question mark AND a comma)
  /"[^"\n]*[!?]",/,
];

const LINKERS = /\b(because|but|so|however|when|which|although|though|then|first|firstly|also|after|before|while|since|finally|therefore|for example|for instance)\b/i;

function sentences(text) {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => /[A-Za-z]/.test(s));
}

/** The problems simple rules can find in a text (a subset of ISSUE_IDS). */
export function detectIssues(rawText) {
  const text = String(rawText || '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  const found = [];
  if (DIALOGUE_ERRORS.some((re) => re.test(text))) found.push('dialogue-punctuation');

  // dialogue lines are short on purpose, so leave them out of the sentence checks
  const prose = sentences(text.split('\n').filter((line) => !line.includes('"')).join(' '));
  if (prose.length >= 6) {
    const avg = prose.reduce((n, s) => n + s.split(' ').length, 0) / prose.length;
    if (avg < 7) found.push('short-choppy-sentences');
    if (prose.filter((s) => LINKERS.test(s)).length <= 1) found.push('few-linking-words');
  }
  return found;
}

/**
 * Problems this piece shares with recent pieces, most frequent first.
 * `current` is this piece's issue ids; `previous` holds the issue ids of earlier pieces, newest first.
 */
export function repeatedIssues(current, previous, { window = ISSUE_WINDOW, min = ISSUE_MIN_PIECES } = {}) {
  const recent = previous.slice(0, window - 1);
  return [...new Set(current)]
    .filter((id) => ISSUE_IDS.includes(id))
    .map((id) => ({ id, label: issueLabel(id), count: 1 + recent.filter((list) => (list || []).includes(id)).length, of: recent.length + 1 }))
    .filter((r) => r.count >= min)
    .sort((a, b) => b.count - a.count);
}
