import React, { useMemo } from 'react';
import styles from './MarkedText.module.css';

const TYPE_NAME = { spelling: 'Spelling', grammar: 'Grammar', 'word-choice': 'Word choice', punctuation: 'Punctuation', style: 'Style' };

/** e.g. "Spelling mistake: 'recieve'. Correct: 'receive'. Rule: i before e, except after c." */
function describe(c, hint) {
  const kind = `${TYPE_NAME[c.type] || 'Grammar'} mistake: '${c.original}'.`;
  if (hint) return `${kind} Try to find the fix yourself.`;
  return `${kind} Correct: '${c.suggestion}'.${c.explanation ? ` Rule: ${c.explanation}` : ''}`;
}

export { locateCorrections } from '../utils/corrections';
import { locateCorrections } from '../utils/corrections';

/**
 * The learner's text with each correction marked the way a teacher would:
 * a coloured wavy underline, and the fix written above it in "pen".
 */
export default function MarkedText({ text, corrections, selected, onSelect, interactive = true, only = null, hideFix = null }) {
  const ranges = useMemo(() => locateCorrections(text, corrections), [text, corrections]);

  const parts = [];
  let pos = 0;
  for (const r of ranges) {
    // `only` limits which corrections are marked; positions are still found for all of them
    if (only && !only.includes(r.index)) continue;
    if (r.start > pos) parts.push(text.slice(pos, r.start));
    const c = corrections[r.index];
    const isSelected = selected === r.index;
    // hideFix(c) → a hint such as "spelling?" instead of the answer (indirect feedback)
    const hint = hideFix ? hideFix(c) : null;
    const ruby = (
      <ruby>
        <span className={styles.original}>{text.slice(r.start, r.end)}</span>
        <rt className={[styles.fix, hint ? styles.hint : ''].join(' ')} aria-hidden="true">
          {hint ?? c.suggestion}
        </rt>
      </ruby>
    );
    if (!interactive) {
      parts.push(
        <span key={r.index} className={styles.mark} data-type={c.type} aria-label={describe(c, null)}>
          {ruby}
        </span>
      );
      pos = r.end;
      continue;
    }
    parts.push(
      <button
        key={r.index}
        type="button"
        id={`mark-${r.index}`}
        className={[styles.mark, isSelected ? styles.selected : ''].join(' ')}
        data-type={c.type}
        aria-pressed={isSelected}
        aria-label={describe(c, hint)}
        onClick={() => onSelect?.(isSelected ? null : r.index)}
      >
        {ruby}
      </button>
    );
    pos = r.end;
  }
  if (pos < text.length) parts.push(text.slice(pos));

  return <div className={styles.page}>{parts}</div>;
}
