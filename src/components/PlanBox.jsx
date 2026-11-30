import React, { useState } from 'react';
import { api } from '../api/client';
import styles from './PlanBox.module.css';

// One minute of planning before writing (Graham & Perin, 2007: planning and pre-writing help).
export const PLAN_FIELDS = {
  email: [
    { name: 'purpose', label: 'Why are you writing?', placeholder: 'e.g. to introduce myself to the team' },
    { name: 'request', label: 'What do you want from the reader?', placeholder: 'e.g. a coffee this week' },
    { name: 'closing', label: 'How will you finish?', placeholder: 'e.g. thank them for the welcome' },
  ],
  piece: [
    { name: 'idea', label: 'Main idea in one sentence', placeholder: 'e.g. the library is the calmest place I know' },
    { name: 'point1', label: 'Point 1', placeholder: 'a reason, example or detail' },
    { name: 'point2', label: 'Point 2', placeholder: '' },
    { name: 'point3', label: 'Point 3 (optional)', placeholder: '' },
    { name: 'ending', label: 'How will you finish?', placeholder: 'e.g. why I keep going back' },
  ],
};

export const planKindFor = (prompt) => (/\b(e-?mail|letter|message|note to)\b/i.test(prompt || '') ? 'email' : 'piece');

/** An optional one-minute planner shown above the writing. */
export default function PlanBox({ prompt, plan, onChange, aiReady }) {
  const kind = planKindFor(prompt);
  const fields = PLAN_FIELDS[kind];
  const values = plan?.kind === kind ? plan.fields : {};
  const filled = Object.values(values).some((v) => v?.trim());
  const [open, setOpen] = useState(filled);
  const [comment, setComment] = useState(null); // {text} | {error} | 'pending'

  const set = (name, value) => {
    onChange({ kind, fields: { ...values, [name]: value } });
    setComment(null);
  };

  const ask = async () => {
    setComment('pending');
    try {
      const { comment: text } = await api.commentOnPlan(prompt, { kind, fields: values });
      setComment({ text });
    } catch (err) {
      setComment({ error: err.message });
    }
  };

  return (
    <div className={styles.box}>
      <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className={styles.toggleTitle}>{open ? 'Your plan' : 'Plan first (1 minute)'}</span>
        <span className={styles.toggleNote}>
          {open ? 'Hide' : filled ? 'Show your plan' : 'A short plan makes the writing easier.'}
        </span>
      </button>

      {open && (
        <div className={styles.fields}>
          {fields.map((f) => (
            <label key={f.name} className={styles.field}>
              <span className={styles.label}>{f.label}</span>
              <input
                className={styles.input}
                value={values[f.name] || ''}
                onChange={(e) => set(f.name, e.target.value)}
                placeholder={f.placeholder}
                maxLength={400}
              />
            </label>
          ))}
          {aiReady && (
            <div className={styles.coach}>
              <button type="button" className={styles.ask} onClick={ask} disabled={!filled || comment === 'pending'}>
                {comment === 'pending' ? 'Reading your plan…' : 'Ask the coach about my plan'}
              </button>
              {comment && comment !== 'pending' && (
                <p className={comment.error ? styles.error : styles.comment} role="status">
                  {comment.error || comment.text}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
