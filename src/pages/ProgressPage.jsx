import React from 'react';
import CountUp from '../components/CountUp';
import Button from '../components/Button';
import { ScoreSparkline, WeekBars } from '../components/ProgressCharts';
import useProgress, { formatDate } from '../hooks/useProgress';
import kit from '../styles/pageKit.module.css';
import styles from './ProgressPage.module.css';

const TYPE_LABEL = {
  spelling: 'Spelling',
  grammar: 'Grammar',
  punctuation: 'Punctuation',
  'word-choice': 'Word choice',
  style: 'Style',
};

const LEVEL_NAME = {
  A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Proficient',
};

/**
 * Courses: progress per course, recently finished lessons, and the learner's score on each lesson's
 * target skill over time (one point per piece written for that lesson, scored by the AI coach).
 */
function LessonProgress({ lessons, onNavigate }) {
  const { courses, finished, skills } = lessons;
  const started = courses.filter((c) => c.done > 0);
  if (!finished.length && !skills.length) {
    return (
      <section aria-labelledby="courses-heading">
        <div className={styles.sectionHead}>
          <h2 id="courses-heading" className={styles.sectionTitle}>
            Courses
          </h2>
          <p className={styles.sectionNote}>
            Finish a lesson and it shows up here, with your scores on the lesson&apos;s skill.{' '}
            <button type="button" className={styles.link} onClick={() => onNavigate('courses')}>
              Go to the courses
            </button>
          </p>
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby="courses-heading">
      <div className={styles.sectionHead}>
        <h2 id="courses-heading" className={styles.sectionTitle}>
          Courses
        </h2>
        <p className={styles.sectionNote}>
          {finished.length} {finished.length === 1 ? 'lesson' : 'lessons'} finished.
        </p>
      </div>

      <div className={styles.twoCol}>
        {/* ── Progress per course ── */}
        <div>
          <h3 className={styles.sectionTitle}>Your courses</h3>
          <ul className={styles.courseList} data-reveal-children>
            {(started.length ? started : courses.filter((c) => !c.archived)).map((c) => {
              const pct = Math.round((c.done / c.total) * 100);
              return (
                <li key={c.id} className={styles.course}>
                  <button type="button" className={styles.courseName} onClick={() => onNavigate('course', c.id)}>
                    {c.title}
                    {c.archived && <span className={styles.courseArchived}> (archived)</span>}
                  </button>
                  <span className={styles.courseCount}>
                    {c.done} of {c.total}
                  </span>
                  <div className={kit.bar} role="progressbar" aria-label={`${c.title} progress`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <span className={kit.barFill} data-grow="x" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* ── Recently finished lessons ── */}
        <div>
          <h3 className={styles.sectionTitle}>Recently finished</h3>
          <ol className={styles.history} data-reveal-children>
            {finished.slice(0, 6).map((f) => (
              <li key={`${f.courseId}/${f.lessonId}`}>
                <button
                  type="button"
                  className={[styles.piece, styles.lessonRow].join(' ')}
                  onClick={() => onNavigate('course', { courseId: f.courseId, lessonId: f.lessonId })}
                >
                  <span className={styles.pieceDate}>{f.finishedAt ? formatDate(f.finishedAt) : ''}</span>
                  {/* the course sits under the lesson title, so long course names wrap instead of crushing the title */}
                  <span className={styles.lessonText}>
                    <span className={styles.piecePrompt}>{f.lessonTitle}</span>
                    <span className={styles.lessonCourse}>{f.courseTitle}</span>
                  </span>
                  <span className={styles.pieceOpen} aria-hidden="true">
                    Open
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* ── Lesson skills over time ── */}
      <div className={styles.skillsHead}>
        <h3 className={styles.sectionTitle}>Lesson skills over time</h3>
        <p className={styles.sectionNote}>
          Each dot is one piece written for the lesson, scored out of 100 on its skill by the AI coach.
        </p>
      </div>
      {skills.length ? (
        <div className={styles.sparks}>
          {skills.map((sk) => (
            <div key={`${sk.courseId}/${sk.lessonId}`} className={styles.skill}>
              <ScoreSparkline label={sk.lessonTitle} points={sk.points} />
              <p className={styles.skillName}>{sk.skill}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className={styles.sectionNote}>
          Scores appear after you write a lesson&apos;s task and the AI coach marks it.
        </p>
      )}
    </section>
  );
}

const average = (scores) => {
  const v = Object.values(scores || {});
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
};

export default function ProgressPage({ onNavigate }) {
  const { data, loading, error } = useProgress(50, 8);
  const { totals, timeline, focusAreas, weekly, mistakeTypes, topMisspellings, level, sessions, lessons } = data;
  const hasWriting = totals.totalSessions > 0;
  const firstDate = timeline[0]?.createdAt;
  const maxType = Math.max(1, ...mistakeTypes.map((m) => m.count));

  return (
    <div className={styles.page}>
      <div className={['container', styles.inner].join(' ')}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Your progress</h1>
            {!loading && (
              <p className={styles.sub}>
                {hasWriting
                  ? `${totals.totalSessions} ${totals.totalSessions === 1 ? 'piece' : 'pieces'} and ${totals.totalWords.toLocaleString()} words since ${formatDate(firstDate)}.`
                  : 'Your progress starts with your first piece of writing.'}
              </p>
            )}
          </div>
          <Button onClick={() => onNavigate('workspace')}>Write something</Button>
        </header>

        {error && (
          <p className={styles.error} role="alert">
            Couldn&apos;t load your progress: {error}
          </p>
        )}

        {!loading && !hasWriting && !error && (
          <div className={styles.empty}>
            <p>
              Write one piece and this page will show your scores in grammar, vocabulary, sentence structure and coherence, the
              mistakes you make most, and every piece you&apos;ve written.
            </p>
            <Button size="lg" onClick={() => onNavigate('workspace')}>
              Write your first piece
            </Button>
          </div>
        )}

        {hasWriting && (
          <>
            {/* ── Summary ── */}
            <dl className={styles.stats} data-reveal-children>
              <div>
                <dt>Pieces</dt>
                <dd>
                  <CountUp value={totals.totalSessions} />
                </dd>
              </div>
              <div>
                <dt>Words</dt>
                <dd>
                  <CountUp value={totals.totalWords} />
                </dd>
              </div>
              <div>
                <dt>Current streak</dt>
                <dd>
                  {totals.currentStreak} <small>{totals.currentStreak === 1 ? 'day' : 'days'}</small>
                </dd>
              </div>
              <div>
                <dt>Mastered</dt>
                <dd>
                  <CountUp value={totals.mastered ?? 0} />
                </dd>
                <p className={styles.statNote}>Words and grammar points</p>
              </div>
              <div>
                <dt>Best streak</dt>
                <dd>
                  {totals.longestStreak} <small>{totals.longestStreak === 1 ? 'day' : 'days'}</small>
                </dd>
              </div>
              {(level.typical || level.recent.length > 0) && (
                <div>
                  <dt>Your level</dt>
                  <dd>
                    {level.typical ? (
                      <>
                        <span className={styles.level}>{level.typical}</span> <small>{LEVEL_NAME[level.typical]}</small>
                      </>
                    ) : (
                      <small>
                        after {level.needed} more {level.needed === 1 ? 'piece' : 'pieces'}
                      </small>
                    )}
                  </dd>
                  <p className={styles.statNote}>
                    {level.typical ? `Most common across your last ${level.recent.length} pieces` : 'Estimated from several pieces'}
                  </p>
                </div>
              )}
            </dl>

            {/* ── Scores over time ── */}
            <section aria-labelledby="scores-heading" data-reveal>
              <div className={styles.sectionHead}>
                <h2 id="scores-heading" className={styles.sectionTitle}>
                  Scores over time
                </h2>
                <p className={styles.sectionNote}>Each dot is one piece of writing, scored out of 100.</p>
              </div>
              <div className={styles.sparks}>
                {focusAreas.map((a) => (
                  <ScoreSparkline
                    key={a.id}
                    label={a.label}
                    points={timeline
                      .filter((t) => typeof t.scores?.[a.id] === 'number')
                      .map((t) => ({ id: t.id, createdAt: t.createdAt, score: t.scores[a.id] }))}
                  />
                ))}
              </div>
            </section>

            <div className={styles.twoCol}>
              {/* ── Words per week ── */}
              <section aria-labelledby="weeks-heading" data-reveal>
                <h2 id="weeks-heading" className={styles.sectionTitle}>
                  Words per week
                </h2>
                <WeekBars weeks={weekly} />
              </section>

              {/* ── Mistakes ── */}
              <section aria-labelledby="mistakes-heading" data-reveal style={{ '--i': 1 }}>
                <h2 id="mistakes-heading" className={styles.sectionTitle}>
                  What you fix most
                </h2>
                {mistakeTypes.length > 0 ? (
                  <ul className={styles.types} data-reveal-children>
                    {mistakeTypes.map((m) => (
                      <li key={m.type}>
                        <span className={styles.typeLabel}>{TYPE_LABEL[m.type] || m.type}</span>
                        <span className={styles.typeBar} aria-hidden="true">
                          <span data-grow="x" style={{ width: `${(m.count / maxType) * 100}%` }} />
                        </span>
                        <span className={styles.typeCount}>{m.count}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.muted}>No corrections yet. Nice!</p>
                )}

                {topMisspellings.length > 0 && (
                  <div className={styles.misspell}>
                    <p className={styles.misspellTitle}>Words you misspell</p>
                    <ul className={styles.misspellList} data-reveal-children>
                      {topMisspellings.map((m) => (
                        <li key={m.word}>
                          <s>{m.mistake}</s> <span className={styles.fix}>{m.word}</span>
                          {m.count > 1 && <span className={styles.times}> ×{m.count}</span>}
                        </li>
                      ))}
                    </ul>
                    <button type="button" className={styles.link} onClick={() => onNavigate('practice')}>
                      Practise these words
                    </button>
                  </div>
                )}
              </section>
            </div>

            {/* ── History ── */}
            <section aria-labelledby="history-heading">
              <div className={styles.sectionHead}>
                <h2 id="history-heading" className={styles.sectionTitle}>
                  Everything you&apos;ve written
                </h2>
                <p className={styles.sectionNote}>Open a piece to see its marks, feedback and improved version.</p>
              </div>
              <ol className={styles.history} data-reveal-children>
                {sessions.map((s) => {
                  const avg = average(s.scores);
                  return (
                    <li key={s.id}>
                      <button type="button" className={styles.piece} onClick={() => onNavigate('session', s.id)}>
                        <span className={styles.pieceDate}>{formatDate(s.createdAt)}</span>
                        <span className={styles.piecePrompt}>{s.prompt}</span>
                        <span className={styles.pieceMeta}>
                          {s.wordCount} words
                          {s.feedbackSource === 'rules' && <span>basic check</span>}
                          {avg !== null && <span>Average {avg}</span>}
                        </span>
                        <span className={styles.pieceOpen} aria-hidden="true">
                          Open
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          </>
        )}

        {/* ── Courses: shown even before the first piece, since lessons can be finished without writing ── */}
        {!loading && !error && lessons && <LessonProgress lessons={lessons} onNavigate={onNavigate} />}
      </div>
    </div>
  );
}
