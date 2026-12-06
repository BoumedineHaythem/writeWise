import React from 'react';
import styles from './Lesson.module.css';

/** The lesson's self-check: the learner ticks each item before asking for feedback. */
export default function SelfCheck({ items, checked, onChange, disabled = false }) {
  const done = checked.filter(Boolean).length;
  return (
    <fieldset className={styles.check} disabled={disabled}>
      <legend className={styles.checkTitle}>
        Check your work <span className={styles.checkCount}>{done} of {items.length}</span>
      </legend>
      {items.map((item, i) => (
        <label key={item} className={styles.checkItem}>
          <input type="checkbox" checked={Boolean(checked[i])} onChange={(e) => onChange(checked.map((c, k) => (k === i ? e.target.checked : c)))} />
          <span>{item}</span>
        </label>
      ))}
    </fieldset>
  );
}
