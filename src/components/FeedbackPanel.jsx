import React, { useEffect, useRef } from 'react';
import Button from './Button';
import CoachChat from './CoachChat';
import styles from './FeedbackPanel.module.css';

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
 * Feedback on one submitted piece: level, scores per area, strengths,
 * the list of corrections (linked to the marks in the text), a next step and the AI coach.
 */
export default function FeedbackPanel({ feedback, sessionId, coachAvailable, selected, onSelect, onNewSession, onNavigate }) {
  const corrections = feedback.corrections || [];
  const listRef = useRef(null);

  // When a mark in the text is chosen, bring its explanation into view.
  useEffect(() => {
    if (selected == null) return;
    listRef.current
      ?.querySelector(`[data-index="${selected}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [selected]);

  const showMark = (i) => {
    onSelect(selected === i ? null : i);
    document.getElementById(`mark-${i}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  return (
    <div className={styles.panel}>
      <header className={styles.head} data-anim="fb-item">
        {feedback.level && (
          <div className={styles.level} title="Estimated CEFR level of this piece">
            <span className={styles.levelCode}>{feedback.level}</span>
            <span className={styles.levelName}>{LEVEL_NAME[feedback.level]}</span>
          </div>
        )}
        <h2 id="feedback-heading" className={styles.title}>Your feedback</h2>
        <p className={styles.overall}>{feedback.overallComment}</p>
      </header>

      <ul className={styles.scores} aria-label="Scores by area" data-anim="fb-item">
        {feedback.observations.map((o) => (
          <li key={o.id} className={styles.score}>
            <div className={styles.scoreRow}>
              <span className={styles.scoreLabel}>{o.category}</span>
              {typeof o.score === 'number' && <span className={styles.scoreValue}>{o.score}</span>}
            </div>
            {typeof o.score === 'number' && (
              <span className={styles.bar} aria-hidden="true">
                <span style={{ width: `${o.score}%` }} />
              </span>
            )}
            <p className={styles.scoreText}>{o.text}</p>
          </li>
        ))}
      </ul>

      {feedback.strengths?.length > 0 && (
        <section data-anim="fb-item">
          <h3 className={styles.sectionTitle}>What you did well</h3>
          <ul className={styles.strengths}>
            {feedback.strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      )}

      <section data-anim="fb-item">
        <h3 className={styles.sectionTitle}>
          {corrections.length === 0
            ? 'No corrections needed'
            : `${corrections.length} ${corrections.length === 1 ? 'correction' : 'corrections'}`}
        </h3>
        {corrections.length > 0 && (
          <>
            <p className={styles.hint}>Select one to find it in your text.</p>
            <ol className={styles.corrections} ref={listRef}>
              {corrections.map((c, i) => (
                <li key={i} data-index={i}>
                  <button
                    type="button"
                    className={[styles.correction, selected === i ? styles.correctionOn : ''].join(' ')}
                    data-type={c.type}
                    aria-pressed={selected === i}
                    onClick={() => showMark(i)}
                  >
                    <span className={styles.change}>
                      <s>{c.original}</s>
                      <span className={styles.arrow} aria-label="becomes">
                        ›
                      </span>
                      <span className={styles.suggestion}>{c.suggestion}</span>
                    </span>
                    <span className={styles.why}>
                      <span className={styles.kind}>{TYPE_LABEL[c.type] || 'Grammar'}.</span> {c.explanation}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>

      <section className={styles.next} data-anim="fb-item">
        <h3 className={styles.sectionTitle}>Try this next time</h3>
        <p>{feedback.nextStep}</p>
      </section>

      {coachAvailable && sessionId && <CoachChat key={sessionId} sessionId={sessionId} />}

      <div className={styles.actions} data-anim="fb-item">
        <Button onClick={onNewSession} fullWidth>
          Start a new session
        </Button>
        <Button variant="secondary" onClick={() => onNavigate('practice')} fullWidth>
          Practise my spelling
        </Button>
      </div>

      <p className={styles.note}>
        {feedback.source === 'gemini' || feedback.source === 'claude'
          ? 'Written by AI. It can miss things or be wrong, so treat it as advice.'
          : 'Generated by automatic checks. They catch common mistakes, not everything.'}
      </p>
    </div>
  );
}
