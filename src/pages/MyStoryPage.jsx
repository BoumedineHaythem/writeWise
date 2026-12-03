import React, { useEffect, useState } from 'react';
import Button from '../components/Button';
import { api } from '../api/client';
import { getCourse } from '../data/learningData';
import kit from '../styles/pageKit.module.css';
import styles from './MyStoryPage.module.css';

const PIECE_LABEL = {
  character: 'Character sketch',
  opening: 'Opening',
  setting: 'Setting',
  dialogue: 'Dialogue',
  plan: 'Plan',
  draft: 'Draft',
  final: 'Revised story',
};

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * "My story": the learner's pieces from a story course (lessons 1-6), in order, so they can watch the story grow,
 * rewrite any piece in its lesson, and open the full draft in the revision lesson.
 */
export default function MyStoryPage({ courseId, onNavigate }) {
  const course = getCourse(courseId);
  const [state, setState] = useState(null); // { pieces }
  const [error, setError] = useState('');

  useEffect(() => {
    if (!course?.story) return undefined;
    let alive = true;
    api
      .story(courseId)
      .then((s) => alive && setState(s))
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [courseId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!course?.story) {
    return (
      <div className={kit.page}>
        <div className={['container', kit.inner].join(' ')}>
          <h1 className={kit.title}>No story here</h1>
          <p className={kit.sub}>This course does not build a story.</p>
          <div>
            <Button onClick={() => onNavigate('courses')}>Back to courses</Button>
          </div>
        </div>
      </div>
    );
  }

  const { minWords, maxWords } = course.story;
  const lessonNumber = (id) => course.lessons.findIndex((l) => l.id === id) + 1;
  const reviseLesson = course.lessons.find((l) => l.write?.startFrom === 'draft');
  const draftLesson = course.lessons.find((l) => l.write?.storyPiece === 'draft');
  const write = (lessonId) => onNavigate('workspace', { courseId, lessonId });

  const pieces = state?.pieces ?? [];
  const by = Object.fromEntries(pieces.map((p) => [p.piece, p]));
  const story = [by.final, by.draft].filter((p) => p?.text).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const parts = pieces.filter((p) => !['plan', 'draft', 'final'].includes(p.piece));
  const written = pieces.filter((p) => p.text && p.piece !== 'final').length;
  const totalSteps = pieces.filter((p) => p.piece !== 'final').length;
  const length = story ? story.wordCount : parts.reduce((n, p) => n + (p.piece === 'character' ? 0 : p.wordCount), 0);
  const lengthPct = Math.min(100, Math.round((length / maxWords) * 100));
  const inRange = length >= minWords && length <= maxWords;

  return (
    <div className={kit.page}>
      <div className={['container', kit.inner].join(' ')}>
        <header className={kit.header}>
          <div>
            <button type="button" className={styles.back} onClick={() => onNavigate('course', courseId)}>
              Back to {course.title}
            </button>
            <h1 className={kit.title}>My story</h1>
            <p className={kit.sub}>
              Every lesson adds a piece. Watch your story grow, rewrite any piece, then put it all together.
            </p>
          </div>
          {state && (
            <p className={kit.stat}>
              <strong>{written}</strong> of {totalSteps} pieces written
            </p>
          )}
        </header>

        {error && (
          <p className={styles.error} role="alert">
            Your story could not be loaded: {error}
          </p>
        )}
        {!state && !error && <p className={styles.muted}>Loading your story…</p>}

        {state && (
          <>
            {/* ── Length and the full draft ── */}
            <section className={styles.full} aria-labelledby="full-heading" data-reveal>
              <div className={styles.fullHead}>
                <h2 id="full-heading" className={styles.sectionTitle}>
                  {story ? PIECE_LABEL[story.piece] : 'Your story'}
                </h2>
                <p className={styles.length}>
                  <strong>{length}</strong> words · aim for {minWords.toLocaleString()}-{maxWords.toLocaleString()}
                  {story ? '' : ' (opening, setting and dialogue so far)'}
                </p>
              </div>
              <div
                className={styles.meter}
                role="progressbar"
                aria-label="Story length"
                aria-valuenow={length}
                aria-valuemin={0}
                aria-valuemax={maxWords}
              >
                <span className={[styles.meterFill, inRange ? styles.meterOk : ''].join(' ')} style={{ width: `${lengthPct}%` }} />
                <span className={styles.meterMin} style={{ left: `${Math.round((minWords / maxWords) * 100)}%` }} />
              </div>
              {story ? (
                <>
                  <p className={styles.muted}>
                    {PIECE_LABEL[story.piece]} from {formatDate(story.createdAt)}.
                  </p>
                  <div className={styles.actions}>
                    {reviseLesson && <Button onClick={() => write(reviseLesson.id)}>Open the full draft in the editor</Button>}
                  </div>
                  <details className={styles.read}>
                    <summary>Read the whole story</summary>
                    <div className={styles.text}>{story.text}</div>
                  </details>
                </>
              ) : (
                <div className={styles.actions}>
                  {draftLesson && (
                    <Button onClick={() => write(draftLesson.id)} disabled={!parts.some((p) => p.text)}>
                      Put the pieces together (lesson {lessonNumber(draftLesson.id)})
                    </Button>
                  )}
                  <p className={styles.muted}>
                    {parts.some((p) => p.text)
                      ? 'When your pieces are ready, lesson 6 opens them in the editor so you can combine them.'
                      : 'Start with lesson 1: your character.'}
                  </p>
                </div>
              )}
            </section>

            <div className={styles.layout}>
              {/* ── The pieces, in lesson order ── */}
              <ol className={styles.pieces} data-reveal-children>
                {parts.map((p) => (
                  <li key={p.piece} className={[styles.piece, p.text ? '' : styles.pieceEmpty].join(' ')}>
                    <div className={styles.pieceHead}>
                      <span className={styles.pieceNum} aria-hidden="true">
                        {lessonNumber(p.lessonId)}
                      </span>
                      <div>
                        <h3 className={styles.pieceTitle}>{PIECE_LABEL[p.piece]}</h3>
                        <p className={styles.pieceMeta}>
                          Lesson {lessonNumber(p.lessonId)}: {p.lessonTitle}
                          {p.text && ` · ${p.wordCount} words · ${formatDate(p.createdAt)}`}
                        </p>
                      </div>
                    </div>
                    {p.text ? <div className={styles.text}>{p.text}</div> : <p className={styles.muted}>Not written yet.</p>}
                    <div className={styles.pieceActions}>
                      <Button size="sm" variant={p.text ? 'secondary' : 'primary'} onClick={() => write(p.lessonId)}>
                        {p.text ? 'Rewrite this piece' : 'Write it'}
                      </Button>
                      <button type="button" className={styles.link} onClick={() => onNavigate('course', { courseId, lessonId: p.lessonId })}>
                        Open the lesson
                      </button>
                    </div>
                  </li>
                ))}
              </ol>

              {/* ── The plan, beside the pieces ── */}
              {by.plan && (
                <aside className={styles.plan} aria-labelledby="plan-heading">
                  <h2 id="plan-heading" className={styles.sectionTitle}>
                    {PIECE_LABEL.plan}
                  </h2>
                  <p className={styles.pieceMeta}>Lesson {lessonNumber(by.plan.lessonId)}: {by.plan.lessonTitle}</p>
                  {by.plan.text ? <div className={styles.planText}>{by.plan.text}</div> : <p className={styles.muted}>Not written yet.</p>}
                  <Button size="sm" variant="secondary" onClick={() => write(by.plan.lessonId)}>
                    {by.plan.text ? 'Rewrite the plan' : 'Write the plan'}
                  </Button>
                </aside>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
