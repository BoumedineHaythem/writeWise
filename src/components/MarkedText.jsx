import React, { useMemo } from 'react';
import styles from './MarkedText.module.css';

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

/**
 * The learner's text with each correction marked the way a teacher would:
 * a coloured wavy underline, and the fix written above it in "pen".
 */
export default function MarkedText({ text, corrections, selected, onSelect, interactive = true, only = null }) {
  const ranges = useMemo(() => locateCorrections(text, corrections), [text, corrections]);

  const parts = [];
  let pos = 0;
  for (const r of ranges) {
    // `only` limits which corrections are marked; positions are still found for all of them
    if (only && !only.includes(r.index)) continue;
    if (r.start > pos) parts.push(text.slice(pos, r.start));
    const c = corrections[r.index];
    const isSelected = selected === r.index;
    const ruby = (
      <ruby>
        <span className={styles.original}>{text.slice(r.start, r.end)}</span>
        <rt className={styles.fix} aria-hidden="true">{c.suggestion}</rt>
      </ruby>
    );
    if (!interactive) {
      parts.push(
        <span key={r.index} className={styles.mark} data-type={c.type} aria-label={`${c.original}, should be ${c.suggestion}`}>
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
        aria-label={`${c.original}, should be ${c.suggestion}`}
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
