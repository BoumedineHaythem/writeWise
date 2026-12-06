import React, { useEffect, useRef, useState } from 'react';
import styles from './Lesson.module.css';

/**
 * The "Remember" questions. Each answer is marked straight away; once every question has an answer,
 * onDone(answers) is called with the index picked for each one (first try only).
 * A question may carry `source` (e.g. the lesson it comes from), shown above it.
 */
export default function RecallQuiz({ questions, onDone, idPrefix = 'recall' }) {
  const [answers, setAnswers] = useState(() => questions.map(() => null));
  const reported = useRef(false);

  // functional update: quick taps on several questions must not overwrite each other
  const pick = (qi, oi) => setAnswers((prev) => (prev[qi] !== null ? prev : prev.map((a, i) => (i === qi ? oi : a)))); // first answer counts

  // report once, when every question has an answer
  useEffect(() => {
    if (reported.current || !answers.every((a) => a !== null)) return;
    reported.current = true;
    onDone?.(answers);
  }, [answers]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ol className={styles.recall}>
      {questions.map((q, qi) => {
        const a = answers[qi];
        const right = a === q.answer;
        return (
          <li key={`${q.source || ''}${q.question}`} className={styles.recallItem}>
            {q.source && <p className={styles.recallSource}>{q.source}</p>}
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
