import React, { useEffect, useState } from 'react';
import Button from '../components/Button';
import SubmittedWriting from '../components/SubmittedWriting';
import FeedbackPanel from '../components/FeedbackPanel';
import ReviseStep from '../components/ReviseStep';
import { topCorrectionIndices } from '../utils/corrections';
import { PLAN_FIELDS } from '../components/PlanBox';

const PLAN_LABELS = Object.fromEntries([...PLAN_FIELDS.email, ...PLAN_FIELDS.piece].map((f) => [f.name, f.label]));
import { api } from '../api/client';
import { formatDate } from '../hooks/useProgress';
import styles from './SessionPage.module.css';

/** One past piece of writing, reopened with its marks, feedback and coach. */
export default function SessionPage({ sessionId, onNavigate }) {
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [revising, setRevising] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [aiReady, setAiReady] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .session(sessionId)
      .then((s) => alive && setSession(s))
      .catch((err) => alive && setError(err.message));
    api.health().then((h) => alive && setAiReady(Boolean(h.ai?.coach))).catch(() => {});
    return () => {
      alive = false;
    };
  }, [sessionId]);

  return (
    <div className={styles.page}>
      <div className={['container', styles.inner].join(' ')}>
        <button type="button" className={styles.back} onClick={() => onNavigate('progress')}>
          <span aria-hidden="true">‹ </span>Back to progress
        </button>

        {error && (
          <div className={styles.error} role="alert">
            <p>Couldn&apos;t open this piece: {error}</p>
            <Button variant="secondary" onClick={() => onNavigate('progress')}>
              Back to progress
            </Button>
          </div>
        )}

        {!session && !error && <p className={styles.loading}>Opening your writing…</p>}

        {session && (
          <>
            <header className={styles.header}>
              <p className={styles.date}>{formatDate(session.createdAt)}</p>
              <h1 className={styles.prompt}>{session.prompt}</h1>
              {session.plan && (
                <details className={styles.plan}>
                  <summary>Your plan</summary>
                  <dl>
                    {Object.entries(session.plan.fields).map(([k, v]) => (
                      <div key={k}>
                        <dt>{PLAN_LABELS[k] || k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
            </header>
            <div className={styles.grid} data-reveal-children>
              {revising ? (
                <ReviseStep
                  sessionId={session.id}
                  text={session.text}
                  feedback={session.feedback}
                  scope={(showAll ? (session.feedback.corrections || []).map((_, i) => i) : topCorrectionIndices(session.feedback)).filter(
                    (i) => !(session.challenged || []).includes(i)
                  )}
                  onDone={(s) => {
                    setSession(s);
                    setRevising(false);
                    window.scrollTo({ top: 0 });
                  }}
                  onCancel={() => setRevising(false)}
                />
              ) : (
                <SubmittedWriting
                  text={session.text}
                  blocks={session.blocks}
                  feedback={session.feedback}
                  wordCount={session.wordCount}
                  selected={selected}
                  onSelect={setSelected}
                  showAll={showAll}
                  revision={session.revision}
                  revealed={revealed || Boolean(session.revision)}
                  onRevise={() => setRevising(true)}
                />
              )}
              <aside aria-labelledby="feedback-heading">
                <FeedbackPanel
                  feedback={session.feedback}
                  sessionId={session.id}
                  coachAvailable={aiReady}
                  selected={selected}
                  onSelect={setSelected}
                  showAll={showAll}
                  onShowAll={setShowAll}
                  revealed={revealed || Boolean(session.revision)}
                  onReveal={() => setRevealed(true)}
                  challenged={session.challenged || []}
                  share={session.share}
                  teacherComments={session.teacherComments || []}
                  onChallenge={(i, on) => api.challengeCorrection(session.id, i, on).then(setSession).catch(() => {})}
                  onNewSession={() => onNavigate('workspace')}
                  onNavigate={onNavigate}
                />
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
