import React, { useState } from 'react';
import styles from './Lesson.module.css';

/**
 * The "Remember" questions. Each answer is marked straight away; once every question has an answer,
 * onDone(answers) is called with the index picked for each one (first try only).
 */
export default function RecallQuiz({ questions, onDone, idPrefix = 'recall' }) {
  const [answers, setAnswers] = useState(() => questions.map(() => null));

  const pick = (qi, oi) => {
    if (answers[qi] !== null) return; // first answer counts
    const next = answers.map((a, i) => (i === qi ? oi : a));
    setAnswers(next);
    if (next.every((a) => a !== null)) onDone?.(next);
  };

  return (
    <ol className={styles.recall}>
      {questions.map((q, qi) => {
        const a = answers[qi];
        const right = a === q.answer;
        return (
          <li key={q.question} className={styles.recallItem}>
            <p className={styles.question} id={`${idPrefix}-q${qi}`}>
              {q.question}
            </p>
            <div className={styles.options} role="group" aria-labelledby={`${idPrefix}-q${qi}`}>
              {q.options.map((o, oi) => (
                <button
                  key={o}
                  type="button"
                  className={[
                    styles.option,
                    a !== null && oi === q.answer ? styles.optionRight : '',
                    a === oi && !right ? styles.optionWrong : '',
                  ].join(' ')}
                  aria-pressed={a === oi}
                  disabled={a !== null}
                  onClick={() => pick(qi, oi)}
                >
                  {o}
                </button>
              ))}
            </div>
            <p className={styles.feedback} role="status" aria-live="polite">
              {a !== null && (
                <>
                  <strong className={right ? styles.right : styles.wrong}>{right ? 'Right.' : 'Not this time.'}</strong> {q.explain}
                </>
              )}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
