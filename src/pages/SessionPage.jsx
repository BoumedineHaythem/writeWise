import React, { useEffect, useState } from 'react';
import Button from '../components/Button';
import SubmittedWriting from '../components/SubmittedWriting';
import FeedbackPanel from '../components/FeedbackPanel';
import { api } from '../api/client';
import { formatDate } from '../hooks/useProgress';
import styles from './SessionPage.module.css';

/** One past piece of writing, reopened with its marks, feedback and coach. */
export default function SessionPage({ sessionId, onNavigate }) {
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [showAll, setShowAll] = useState(false);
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
            </header>
            <div className={styles.grid}>
              <SubmittedWriting
                text={session.text}
                blocks={session.blocks}
                feedback={session.feedback}
                wordCount={session.wordCount}
                selected={selected}
                onSelect={setSelected}
                showAll={showAll}
              />
              <aside aria-labelledby="feedback-heading">
                <FeedbackPanel
                  feedback={session.feedback}
                  sessionId={session.id}
                  coachAvailable={aiReady}
                  selected={selected}
                  onSelect={setSelected}
                  showAll={showAll}
                  onShowAll={setShowAll}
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
