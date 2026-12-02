import React, { useEffect, useState } from 'react';
import Button from './Button';
import RecallQuiz from './lesson/RecallQuiz';
import { api } from '../api/client';
import styles from './LessonReview.module.css';

/** Questions per round, so a review stays short even after a few days away. */
const ROUND_SIZE = 10;

const dayLabel = (iso) => {
  const days = Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5);
  if (days <= 1) return 'tomorrow';
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
};

/**
 * "Due today": the recall questions from finished lessons that are due, mixed together in one short round.
 * Each question comes back 1, 3 and 7 days after the lesson; it is learned after three correct answers on
 * different days. Renders nothing when none is due (with `showUpcoming`, a note about the next one instead).
 * `id` lets other parts of the page link to it (the dashboard's "Due today" box does); onChange(state)
 * reports the new counts after a round.
 */
export default function LessonReview({ onNavigate, showUpcoming = false, id = 'lesson-review', onChange }) {
  const [state, setState] = useState(null); // { due, dueCount, nextDueAt, learned, total, toLearn }
  const [round, setRound] = useState(null); // the questions of this round, fixed while answering
  const [result, setResult] = useState(null); // { correct, total, counted, learned }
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
  const current = round ?? state.due.slice(0, ROUND_SIZE);

  if (!current.length && !result) {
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
      const out = await api.answerLessonReviews(
        current.map((q, i) => ({ courseId: q.courseId, lessonId: q.lessonId, index: q.index, answer: answers[i] }))
      );
      setResult({
        correct: out.results.filter((r) => r.correct).length,
        total: out.results.length,
        counted: out.results.filter((r) => r.counted).length,
        learned: out.results.filter((r) => r.learned && r.counted).length,
      });
      const { results: _results, ...next } = out;
      setState(next);
      onChange?.(next);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const nextRound = () => {
    setResult(null);
    setRound(null);
  };

  return (
    <section className={styles.card} id={id} aria-labelledby={`${id}-heading`} tabIndex={-1}>
      <div className={styles.head}>
        <p className={styles.kicker}>Due today</p>
        <h2 id={`${id}-heading`} className={styles.title}>
          {state.dueCount > 0
            ? `${state.dueCount} ${state.dueCount === 1 ? 'question' : 'questions'} from your lessons`
            : 'Lesson review done for today'}
        </h2>
        <p className={styles.meta}>
          {state.learned} of {state.total} learned. A question is learned after {state.toLearn} right answers on different days.
        </p>
      </div>

      {result && (
        <div className={styles.result} role="status">
          <p>
            <strong>
              {result.correct} of {result.total} right.
            </strong>{' '}
            {result.learned > 0 && `${result.learned} ${result.learned === 1 ? 'question' : 'questions'} learned! `}
            {result.correct < result.total && 'The ones you missed come back tomorrow.'}
            {result.correct === result.total && state.nextDueAt && ` Next review: ${dayLabel(state.nextDueAt)}.`}
          </p>
          {state.dueCount > 0 && (
            <Button size="sm" onClick={nextRound}>
              Next {Math.min(ROUND_SIZE, state.dueCount)} questions
            </Button>
          )}
        </div>
      )}

      {!result && (
        <div className={styles.body}>
          <RecallQuiz
            key={current.map((q) => `${q.courseId}/${q.lessonId}/${q.index}`).join('|')}
            questions={current.map((q) => ({ ...q.question, source: `${q.courseTitle} · ${q.lessonTitle}` }))}
            idPrefix={id}
            onDone={(answers) => {
              setRound(current);
              submit(answers);
            }}
          />
          {saving && <p className={styles.meta}>Saving…</p>}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button type="button" className={styles.link} onClick={() => onNavigate('courses')}>
            Go to your courses
          </button>
        </div>
      )}
    </section>
  );
}
