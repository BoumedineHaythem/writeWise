import React, { useEffect, useState } from 'react';
import Button from './Button';
import RecallQuiz from './lesson/RecallQuiz';
import { api } from '../api/client';
import styles from './LessonReview.module.css';

const STEP_LABEL = ['1-day review', '3-day review', '7-day review'];

const dayLabel = (iso) => {
  const days = Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5);
  if (days <= 1) return 'tomorrow';
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
};

/**
 * Spaced "Remember" reviews of finished lessons: the recall questions come back 1 day, 3 days and
 * 7 days after a lesson is finished. Shows one due review at a time; renders nothing when none is due
 * (with `showUpcoming`, a one-line note about the next one instead).
 */
export default function LessonReview({ onNavigate, showUpcoming = false }) {
  const [state, setState] = useState(null); // { due, nextDueAt, completed }
  const [result, setResult] = useState(null); // the last graded review
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api
      .lessonReviews()
      .then((s) => alive && setState(s))
      .catch(() => {}); // reviews are extra: the page works without them
    return () => {
      alive = false;
    };
  }, []);

  if (!state) return null;
  const current = state.due[0];

  if (!current && !result) {
    if (!showUpcoming || !state.nextDueAt) return null;
    return (
      <p className={styles.upcoming}>
        Next lesson review: <strong>{dayLabel(state.nextDueAt)}</strong>.
      </p>
    );
  }

  const submit = async (answers) => {
    setSaving(true);
    setError('');
    try {
      const out = await api.answerLessonReview(current.courseId, current.lessonId, answers);
      setResult({ ...out.result, lessonTitle: current.lessonTitle });
      setState(out);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.card} aria-labelledby="review-heading">
      <div className={styles.head}>
        <p className={styles.kicker}>Remember</p>
        <h2 id="review-heading" className={styles.title}>
          {state.due.length > 0 ? `${state.due.length} lesson ${state.due.length === 1 ? 'review' : 'reviews'} due` : 'Reviews done for now'}
        </h2>
      </div>

      {result && (
        <div className={styles.result} role="status">
          <p>
            <strong>{result.lessonTitle}:</strong> {result.correct} of {result.total} right.{' '}
            {result.passed
              ? result.dueAt
                ? `It comes back ${dayLabel(result.dueAt)}.`
                : 'That was the last review for this lesson.'
              : 'It comes back tomorrow so you can try again.'}
          </p>
          {current && (
            <Button size="sm" onClick={() => setResult(null)}>
              Next review
            </Button>
          )}
        </div>
      )}

      {current && !result && (
        <div className={styles.body}>
          <p className={styles.meta}>
            {current.courseTitle} · <strong>{current.lessonTitle}</strong> · {STEP_LABEL[current.stage] ?? 'Review'}
          </p>
          <RecallQuiz
            key={`${current.courseId}/${current.lessonId}/${current.stage}`}
            questions={current.questions}
            idPrefix={`review-${current.lessonId}`}
            onDone={submit}
          />
          {saving && <p className={styles.meta}>Saving…</p>}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button type="button" className={styles.link} onClick={() => onNavigate('course', current.courseId)}>
            Open the lesson
          </button>
        </div>
      )}
    </section>
  );
}
