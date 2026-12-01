import React, { useEffect, useRef } from 'react';
import { MODEL_TYPES, modelAnswerFor } from '../data/modelAnswers';
import styles from './ModelAnswer.module.css';

const LEVEL_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

/** The model text with each annotated phrase highlighted and numbered. */
export function Annotated({ text, notes }) {
  const spots = notes
    .map((n, i) => ({ i, start: text.indexOf(n.quote), end: text.indexOf(n.quote) + n.quote.length }))
    .filter((s) => s.start >= 0)
    .sort((a, b) => a.start - b.start)
    .filter((s, k, all) => k === 0 || s.start >= all[k - 1].end); // no overlaps
  const parts = [];
  let pos = 0;
  for (const s of spots) {
    parts.push(text.slice(pos, s.start));
    parts.push(
      <mark key={s.i} className={styles.mark}>
        {text.slice(s.start, s.end)}
        <sup className={styles.num}>{s.i + 1}</sup>
      </mark>
    );
    pos = s.end;
  }
  parts.push(text.slice(pos));
  return <div className={styles.text}>{parts}</div>;
}

/** A dialog with one annotated model answer for this kind of prompt and level. */
export default function ModelAnswer({ type, level, open, onClose }) {
  const ref = useRef(null);
  const model = modelAnswerFor(type, level);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  if (!model) return null;
  return (
    <dialog ref={ref} className={styles.dialog} onClose={onClose} aria-labelledby="model-title">
      <header className={styles.head}>
        <p className={styles.kicker}>
          Model answer · {MODEL_TYPES[model.type]} · {LEVEL_LABEL[model.level]}
        </p>
        <h2 id="model-title" className={styles.prompt}>
          {model.prompt}
        </h2>
      </header>
      <Annotated text={model.text} notes={model.notes} />
      <ol className={styles.notes}>
        {model.notes.map((n) => (
          <li key={n.quote}>{n.note}</li>
        ))}
      </ol>
      <p className={styles.reminder}>Notice how it is built, then close it and write your own. Don&apos;t copy it.</p>
      <button type="button" className={styles.close} onClick={onClose} autoFocus>
        Close and write
      </button>
    </dialog>
  );
}
