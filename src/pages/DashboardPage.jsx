import React, { useEffect, useState } from 'react';
import Button from '../components/Button';
import LessonReview from '../components/LessonReview';
import CountUp from '../components/CountUp';
import Flame from '../components/Flame';
import Corvo from '../components/Corvo';
import useProgress, { formatDate } from '../hooks/useProgress';
import { api } from '../api/client';
import { mockWritingPrompts } from '../data/mockData';
import styles from './DashboardPage.module.css';

const WEEKDAY = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });

function greeting(date = new Date()) {
  const h = date.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function streakLine(streak, wroteToday, restUsed) {
  if (streak === 0) return 'Write something today to start a streak.';
  if (!wroteToday)
    return restUsed
      ? `You’re on a ${streak}-day streak. You’ve used this week’s rest day, so write today to keep it going.`
      : `You’re on a ${streak}-day streak. Write today, or take your one rest day this week.`;
  return streak === 1 ? 'You wrote today. Come back tomorrow to start a streak.' : `${streak} days in a row. Nice work.`;
}

/**
 * The home screen after login, built around one question: what should I do today?
 */
export default function DashboardPage({ onNavigate, userName }) {
  const { data, loading, error } = useProgress(4);
  const [prompt, setPrompt] = useState(null);
  const [practiceCount, setPracticeCount] = useState(null);
  const [lessonDue, setLessonDue] = useState(0); // recall questions from finished lessons due today

  useEffect(() => {
    api
      .lessonReviews()
      .then((r) => setLessonDue(r.dueCount))
      .catch(() => {});
    const day = Math.floor(Date.now() / 86400000);
    api
      .prompts()
      .then((list) => setPrompt(list[day % list.length]))
      .catch(() => setPrompt(mockWritingPrompts[day % mockWritingPrompts.length]));
    api
      .practice()
      .then((p) => setPracticeCount((p.starter ? 0 : p.words.length) + (p.grammar?.length || 0)))
      .catch(() => {});
  }, []);

  const { totals, weeklyGoal, sessionsThisWeek, focusAreas, sessions, days } = data;
  const wroteToday = days.some((d) => d.today && d.sessions > 0);
  const restToday = days.some((d) => d.today && d.rest);
  const goalMet = sessionsThisWeek >= weeklyGoal;
  const hasWriting = totals.totalSessions > 0;
  const weakest = hasWriting ? [...focusAreas].sort((a, b) => a.progress - b.progress)[0] : null;

  return (
    <div className={styles.page}>
      <div className={['container', styles.inner].join(' ')}>
        <header className={styles.header}>
          <div className={styles.headRow}>
            <div className={styles.greet}>
              <Corvo
                state={restToday ? 'sleeping' : 'wave'}
                then={restToday ? undefined : 'idle'}
                size={84}
                follow
                hop
              />
              <h1 className={styles.title}>
                {greeting()}, {userName || 'there'}
              </h1>
            </div>
            {!loading && (
              <p
                className={[styles.streakBadge, totals.currentStreak > 0 ? styles.streakOn : ''].join(' ')}
                aria-label={`${totals.currentStreak}-day streak`}
              >
                <Flame size={22} lit={totals.currentStreak > 0} embers={totals.currentStreak >= 3} />
                <span className={styles.streakNum} aria-hidden="true">
                  {totals.currentStreak}
                </span>
                <span className={styles.streakUnit} aria-hidden="true">
                  {totals.currentStreak === 1 ? 'day' : 'days'}
                </span>
              </p>
            )}
          </div>
          {!loading && <p className={styles.sub}>{streakLine(totals.currentStreak, wroteToday, totals.restDayUsedThisWeek)}</p>}
          {error && (
            <p className={styles.error} role="alert">
              Couldn&apos;t load your progress: {error}
            </p>
          )}
        </header>

        <div className={styles.top}>
          <div className={styles.todayCol}>
          {/* ── 1. Today ── */}
          <section className={styles.today} aria-labelledby="today-heading">
            <h2 id="today-heading" className={styles.todayLabel}>
              {wroteToday ? 'Write another piece' : 'Today’s writing'}
            </h2>
            <p className={styles.todayPrompt}>{prompt ?? ' '}</p>
            <div className={styles.todayActions}>
              <Button size="lg" onClick={() => onNavigate('workspace')}>
                Start writing
              </Button>
              {weakest && (
                <p className={styles.todayHint}>
                  Focus this week: <strong>{weakest.label.toLowerCase()}</strong>.
                  {weakest.change > 0 && <> You&apos;re improving (+{weakest.change}).</>}
                </p>
              )}
            </div>
          </section>

          {/* ── 2. Due today: spaced practice ── */}
          {practiceCount !== null && (
            <section className={styles.due} aria-labelledby="due-heading">
              <div>
                <h2 id="due-heading" className={styles.dueTitle}>
                  Due today
                </h2>
                {practiceCount > 0 ? (
                  <p className={styles.dueText}>
                    <strong className={styles.dueCount}>{practiceCount}</strong>{' '}
                    {practiceCount === 1 ? 'item to practise' : 'items to practise'}
                  </p>
                ) : (
                  !lessonDue && (
                    <p className={styles.dueText}>
                      Nothing to practise yet. Write something and your mistakes become your practice.
                    </p>
                  )
                )}
                {lessonDue > 0 && (
                  <p className={styles.dueText}>
                    <strong className={styles.dueCount}>{lessonDue}</strong>{' '}
                    {lessonDue === 1 ? 'question from your lessons' : 'questions from your lessons'}
                  </p>
                )}
              </div>
              {practiceCount > 0 && (
                <Button variant="secondary" onClick={() => onNavigate('practice')}>
                  Practise (5 min)
                </Button>
              )}
              {lessonDue > 0 && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    const card = document.getElementById('lesson-review');
                    card?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
                    card?.focus({ preventScroll: true });
                  }}
                >
                  Review lessons
                </Button>
              )}
            </section>
          )}
          </div>

          {/* ── 3. This week ── */}
          <section className={styles.week} aria-labelledby="week-heading">
            <h2 id="week-heading" className={styles.sectionTitle}>
              This week
            </h2>
            <ol className={styles.days} aria-label="Writing in the last 7 days">
              {days.map((d, i) => (
                <li
                  key={d.date}
                  style={{ '--i': i }}
                  className={[styles.day, d.sessions ? styles.dayDone : '', d.rest ? styles.dayRest : '', d.today ? styles.dayToday : ''].join(' ')}
                  aria-label={`${WEEKDAY(d.date)}${d.today ? ' (today)' : ''}: ${
                    d.sessions ? `${d.sessions} ${d.sessions === 1 ? 'session' : 'sessions'}` : d.rest ? 'rest day' : 'no writing'
                  }`}
                >
                  <span className={styles.dayDot} aria-hidden="true" />
                  <span className={styles.dayName} aria-hidden="true">
                    {WEEKDAY(d.date).slice(0, 2)}
                  </span>
                </li>
              ))}
            </ol>
            {days.some((d) => d.rest) && (
              <p className={styles.restKey}>Striped = rest day. One a week keeps your streak going.</p>
            )}

            <div className={styles.goal}>
              <p className={styles.goalText}>
                <strong>
                  {sessionsThisWeek} of {weeklyGoal}
                </strong>{' '}
                sessions for your weekly goal
              </p>
              <div className={styles.goalBar} aria-hidden="true">
                {Array.from({ length: weeklyGoal }, (_, i) => (
                  <span key={i} className={i < sessionsThisWeek ? styles.goalFilled : ''} style={{ '--i': i }} />
                ))}
              </div>
              {goalMet && <p className={styles.goalMet}>Goal reached this week.</p>}
            </div>

            <dl className={styles.stats}>
              <div>
                <dt>Streak</dt>
                <dd>
                  <CountUp value={totals.currentStreak} />
                </dd>
              </div>
              <div>
                <dt>Mastered</dt>
                <dd>
                  <CountUp value={totals.mastered ?? 0} />
                </dd>
              </div>
              <div>
                <dt>Words</dt>
                <dd>
                  <CountUp value={totals.totalWords} />
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* ── Spaced reviews of finished lessons (only when one is due) ── */}
        <LessonReview onNavigate={onNavigate} onChange={(s) => setLessonDue(s.dueCount)} />

        <div className={styles.bottom}>
          {/* ── Focus areas ── */}
          <section aria-labelledby="focus-heading">
            <h2 id="focus-heading" className={styles.sectionTitle}>
              Focus areas
            </h2>
            {hasWriting ? (
              <ul className={styles.areas} data-reveal-children>
                {focusAreas.map((a) => (
                  <li key={a.id} className={styles.area}>
                    <div className={styles.areaHead}>
                      <span className={styles.areaName}>{a.label}</span>
                      <span className={styles.areaScore}>{a.progress}</span>
                    </div>
                    <span className={styles.areaBar} aria-hidden="true">
                      <span data-grow="x" style={{ width: `${a.progress}%` }} />
                    </span>
                    <p className={styles.areaDesc}>{a.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>
                Scores for grammar, vocabulary, sentence structure and coherence appear after your first piece.
              </p>
            )}
            {hasWriting && <p className={styles.note}>Average of your last five pieces, out of 100.</p>}
          </section>

          {/* ── Recent writing + practice ── */}
          <section aria-labelledby="recent-heading">
            <h2 id="recent-heading" className={styles.sectionTitle}>
              Recent writing
            </h2>
            {sessions.length > 0 ? (
              <ul className={styles.recent} data-reveal-children>
                {sessions.map((s) => (
                  <li key={s.id} className={styles.recentItem}>
                    <p className={styles.recentPrompt}>{s.prompt}</p>
                    <p className={styles.recentMeta}>
                      {formatDate(s.createdAt)}, {s.wordCount} words. Focus next: {s.focusLabel.toLowerCase()}.
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              !loading && <p className={styles.empty}>Your writing will be listed here.</p>
            )}
            {sessions.length > 0 && (
              <button type="button" className={styles.link} onClick={() => onNavigate('progress')}>
                See all your progress
              </button>
            )}

          </section>
        </div>
      </div>
    </div>
  );
}
