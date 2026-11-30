import React from 'react';
import Button from '../components/Button';
import { ScoreSparkline, WeekBars } from '../components/ProgressCharts';
import useProgress, { formatDate } from '../hooks/useProgress';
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

const average = (scores) => {
  const v = Object.values(scores || {});
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
};

export default function ProgressPage({ onNavigate }) {
  const { data, loading, error } = useProgress(50, 8);
  const { totals, timeline, focusAreas, weekly, mistakeTypes, topMisspellings, level, sessions } = data;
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
            <dl className={styles.stats}>
              <div>
                <dt>Pieces</dt>
                <dd>{totals.totalSessions}</dd>
              </div>
              <div>
                <dt>Words</dt>
                <dd>{totals.totalWords.toLocaleString()}</dd>
              </div>
              <div>
                <dt>Current streak</dt>
                <dd>
                  {totals.currentStreak} <small>{totals.currentStreak === 1 ? 'day' : 'days'}</small>
                </dd>
              </div>
              <div>
                <dt>Mastered</dt>
                <dd>{totals.mastered ?? 0}</dd>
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
            <section aria-labelledby="scores-heading">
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
              <section aria-labelledby="weeks-heading">
                <h2 id="weeks-heading" className={styles.sectionTitle}>
                  Words per week
                </h2>
                <WeekBars weeks={weekly} />
              </section>

              {/* ── Mistakes ── */}
              <section aria-labelledby="mistakes-heading">
                <h2 id="mistakes-heading" className={styles.sectionTitle}>
                  What you fix most
                </h2>
                {mistakeTypes.length > 0 ? (
                  <ul className={styles.types}>
                    {mistakeTypes.map((m) => (
                      <li key={m.type}>
                        <span className={styles.typeLabel}>{TYPE_LABEL[m.type] || m.type}</span>
                        <span className={styles.typeBar} aria-hidden="true">
                          <span style={{ width: `${(m.count / maxType) * 100}%` }} />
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
                    <ul className={styles.misspellList}>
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
              <ol className={styles.history}>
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
      </div>
    </div>
  );
}
