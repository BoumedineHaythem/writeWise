import React, { useState } from 'react';
import MarkedText from './MarkedText';
import SlashEditor from './SlashEditor';
import { topCorrectionIndices } from '../utils/corrections';
import styles from './SubmittedWriting.module.css';

/**
 * A submitted piece of writing with its feedback applied:
 * marked up / improved version / as written. Used after submitting and when reopening a past piece.
 *
 * The improved version stays locked at first: seeing a polished rewrite straight away
 * invites copying instead of thinking, so learners try the fixes themselves first.
 */
export default function SubmittedWriting({ text, blocks, feedback, wordCount, selected, onSelect, showAll = false, improvedUnlocked = false }) {
  const [view, setView] = useState('marked');
  const [unlockedHere, setUnlockedHere] = useState(false);
  const unlocked = improvedUnlocked || unlockedHere;
  const corrections = feedback?.corrections || [];
  const only = showAll ? null : topCorrectionIndices(feedback);
  const shownCount = only ? only.length : corrections.length;

  const tabs = [
    {
      id: 'marked',
      label: shownCount < corrections.length ? `Marked up (top ${shownCount} of ${corrections.length})` : `Marked up (${corrections.length})`,
    },
    ...(feedback?.improvedVersion ? [{ id: 'improved', label: unlocked ? 'Improved version' : 'Improved version (locked)' }] : []),
    ...(blocks ? [{ id: 'original', label: 'As you wrote it' }] : []),
  ];

  return (
    <div className={styles.wrap} data-anim="submitted">
      <div className={styles.tabs} role="tablist" aria-label="How to show your writing">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={view === t.id}
            className={styles.tab}
            onClick={() => setView(t.id)}
          >
            {t.label}
          </button>
        ))}
        {wordCount != null && <span className={styles.count}>{wordCount} words</span>}
      </div>
      <div className={styles.sheet} role="tabpanel">
        {view === 'marked' && (
          <MarkedText text={text} corrections={corrections} selected={selected} onSelect={onSelect} only={only} />
        )}
        {view === 'improved' &&
          (unlocked ? (
            <div className={styles.improved}>{feedback.improvedVersion}</div>
          ) : (
            <div className={styles.locked}>
              <p className={styles.lockedTitle}>Try the fixes yourself first</p>
              <p>
                Go through the marked mistakes and work out each correction in your head, or rewrite the sentences in your
                notebook. You learn more by fixing them than by reading a finished version.
              </p>
              <div className={styles.lockedActions}>
                <button type="button" className={styles.primaryLink} onClick={() => setView('marked')}>
                  Back to the marked page
                </button>
                <button type="button" className={styles.quietLink} onClick={() => setUnlockedHere(true)}>
                  I&apos;ve tried, show the improved version
                </button>
              </div>
            </div>
          ))}
        {view === 'original' && blocks && <SlashEditor readOnly value={blocks} />}
      </div>
      {view === 'improved' && unlocked && (
        <p className={styles.note}>Compare this with your text and notice what changed. Copying it won&apos;t help you learn.</p>
      )}
    </div>
  );
}
