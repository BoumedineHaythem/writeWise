import React, { useState } from 'react';
import MarkedText from './MarkedText';
import SlashEditor from './SlashEditor';
import styles from './SubmittedWriting.module.css';

/**
 * A submitted piece of writing with its feedback applied:
 * marked up / improved version / as written. Used after submitting and when reopening a past piece.
 */
export default function SubmittedWriting({ text, blocks, feedback, wordCount, selected, onSelect }) {
  const [view, setView] = useState('marked');
  const tabs = [
    { id: 'marked', label: `Marked up (${feedback?.corrections?.length ?? 0})` },
    ...(feedback?.improvedVersion ? [{ id: 'improved', label: 'Improved version' }] : []),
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
          <MarkedText text={text} corrections={feedback?.corrections || []} selected={selected} onSelect={onSelect} />
        )}
        {view === 'improved' && <div className={styles.improved}>{feedback.improvedVersion}</div>}
        {view === 'original' && blocks && <SlashEditor readOnly value={blocks} />}
      </div>
      {view === 'improved' && (
        <p className={styles.note}>Compare this with your text and notice what changed. Copying it won&apos;t help you learn.</p>
      )}
    </div>
  );
}
