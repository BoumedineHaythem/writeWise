import React from 'react';
import styles from './LearningLoop.module.css';

const LOOP_STEPS = [
  { id: 'plan', label: 'Plan' },
  { id: 'write', label: 'Write' },
  { id: 'mark', label: 'Mark' },
  { id: 'fix', label: 'Fix' },
  { id: 'compare', label: 'Compare' },
  { id: 'practise', label: 'Practise' },
];

/**
 * Where the learner is in the Scrivo loop: Plan → Write → Mark → Fix → Compare → Practise.
 * `current` is a step id; steps before it are shown as done.
 */
export default function LearningLoop({ current }) {
  const at = Math.max(0, LOOP_STEPS.findIndex((s) => s.id === current));
  return (
    <nav className={styles.loop} aria-label="Your writing steps">
      <ol className={styles.list}>
        {LOOP_STEPS.map((s, i) => {
          const state = i < at ? 'done' : i === at ? 'current' : 'todo';
          return (
            <li key={s.id} className={styles.step} data-state={state} style={{ '--n': i }} aria-current={state === 'current' ? 'step' : undefined}>
              <span className={styles.dot} aria-hidden="true">
                {state === 'done' ? (
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className={styles.label}>{s.label}</span>
              <span className="sr-only">{state === 'done' ? ' (done)' : state === 'current' ? ' (you are here)' : ''}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
