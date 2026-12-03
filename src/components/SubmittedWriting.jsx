import React, { useState, useEffect } from 'react';
import MarkedText from './MarkedText';
import SlashEditor from './SlashEditor';
import Corvo from './Corvo';
import { topCorrectionIndices, isIndirect, locateCorrections } from '../utils/corrections';
import styles from './SubmittedWriting.module.css';

const TYPE_LABEL = {
  spelling: 'spelling',
  punctuation: 'punctuation',
  'word-choice': 'word choice',
};

/** The learner's revised text, each fix they made marked as right or still wrong. */
function RevisedText({ text, corrections, revision }) {
  const byIndex = new Map(revision.attempts.map((a) => [a.index, a]));
  const ranges = locateCorrections(text, corrections).filter((r) => byIndex.has(r.index));
  const parts = [];
  let pos = 0;
  for (const r of ranges) {
    const a = byIndex.get(r.index);
    parts.push(text.slice(pos, r.start));
    parts.push(
      <span
        key={r.index}
        className={a.correct ? styles.fixRight : styles.fixWrong}
        title={a.correct ? 'You fixed this' : `Not yet: the suggested fix is “${corrections[r.index].suggestion}”`}
      >
        {a.text || '—'}
        <span className="sr-only">{a.correct ? ' (fixed)' : ` (not yet; suggested: ${corrections[r.index].suggestion})`}</span>
      </span>
    );
    pos = r.end;
  }
  parts.push(text.slice(pos));
  return <div className={styles.improved}>{parts}</div>;
}

/**
 * A submitted piece of writing with its feedback applied: marked up / compare / as written.
 * Used after submitting and when reopening a past piece.
 *
 * Learning happens when learners use the feedback, so the improved version stays locked until
 * the learner has revised; then it is shown beside their own revision.
 */
export default function SubmittedWriting({
  text,
  blocks,
  feedback,
  wordCount,
  selected,
  onSelect,
  showAll = false,
  revision = null,
  revealed = false,
  onRevise,
}) {
  const [view, setView] = useState(revision ? 'compare' : 'marked');
  const [peek, setPeek] = useState(false);
  const corrections = feedback?.corrections || [];
  const only = showAll ? null : topCorrectionIndices(feedback);
  const shownCount = only ? only.length : corrections.length;
  const unlocked = Boolean(revision) || peek;

  // after a revision is saved, show it beside the improved version
  useEffect(() => {
    if (revision) setView('compare');
  }, [revision]);

  const tabs = [
    {
      id: 'marked',
      label: shownCount < corrections.length ? `Marked up (top ${shownCount} of ${corrections.length})` : `Marked up (${corrections.length})`,
    },
    ...(feedback?.improvedVersion || revision
      ? [{ id: 'compare', label: revision ? 'Your revision' : unlocked ? 'Improved version' : 'Improved version (locked)' }]
      : []),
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
          <>
            <MarkedText
              text={text}
              corrections={corrections}
              selected={selected}
              onSelect={onSelect}
              only={only}
              hideFix={revealed ? null : (c) => (isIndirect(c) ? `${TYPE_LABEL[c.type]}?` : null)}
            />
            {!revision && onRevise && corrections.length > 0 && (
              <div className={styles.reviseCta}>
                <Corvo state="pointing" size={64} className={styles.ctaCorvo} />
                <p>
                  <strong>Fix what you can. Then compare.</strong>{' '}
                  {revealed ? 'Rewrite each marked part.' : 'Marks with a question show only the kind of mistake: find the fix.'}
                </p>
                <button type="button" className={styles.reviseBtn} onClick={onRevise}>
                  Revise my writing
                </button>
              </div>
            )}
          </>
        )}

        {view === 'compare' && revision && (
          <>
            <p className={styles.score} role="status">
              <Corvo
                state={revision.correct === revision.total ? 'celebrate' : 'wave'}
                then="idle"
                holdMs={3200}
                size={56}
                className={styles.scoreCorvo}
              />
              <strong>You fixed {revision.correct} of {revision.total}!</strong>{' '}
              {revision.correct === revision.total
                ? 'Well done.'
                : 'Compare with the improved version to spot what you still missed.'}
            </p>
            <div className={styles.compare}>
              <section>
                <h3 className={styles.compareTitle}>Your revision</h3>
                <RevisedText text={text} corrections={corrections} revision={revision} />
              </section>
              {feedback.improvedVersion && (
                <section>
                  <h3 className={styles.compareTitle}>Improved version</h3>
                  <div className={styles.improved}>{feedback.improvedVersion}</div>
                </section>
              )}
            </div>
            {onRevise && (
              <button type="button" className={styles.quietLink} onClick={onRevise}>
                Revise again
              </button>
            )}
          </>
        )}

        {view === 'compare' &&
          !revision &&
          (unlocked ? (
            <div className={styles.improved}>{feedback.improvedVersion}</div>
          ) : (
            <div className={styles.locked}>
              <p className={styles.lockedTitle}>Fix first, then compare</p>
              <p>
                Try fixing your mistakes first. Then you can see the improved version. You learn more by fixing than by
                reading a finished text.
              </p>
              <div className={styles.lockedActions}>
                {onRevise && (
                  <button type="button" className={styles.primaryLink} onClick={onRevise}>
                    Revise my writing
                  </button>
                )}
                <button type="button" className={styles.quietLink} onClick={() => setPeek(true)}>
                  Show it without fixing
                </button>
              </div>
            </div>
          ))}

        {view === 'original' && blocks && <SlashEditor readOnly value={blocks} />}
      </div>
    </div>
  );
}
