import React, { useEffect, useRef } from 'react';
import Button from './Button';
import CoachChat from './CoachChat';
import SharePiece from './SharePiece';
import { topCorrectionIndices, isIndirect } from '../utils/corrections';
import styles from './FeedbackPanel.module.css';

const TYPE_LABEL = {
  spelling: 'Spelling',
  grammar: 'Grammar',
  punctuation: 'Punctuation',
  'word-choice': 'Word choice',
  style: 'Style',
};

/**
 * Feedback on one submitted piece. Comments come first (what went well, what to do next),
 * then the few corrections that matter most, then the scores.
 * `showAll` / `onShowAll` are shared with the marked text, which shows the same corrections.
 */
export default function FeedbackPanel({
  feedback,
  sessionId,
  coachAvailable,
  selected,
  onSelect,
  showAll,
  onShowAll,
  revealed = true,
  onReveal,
  challenged = [],
  onChallenge,
  share = null,
  teacherComments = [],
  onNewSession,
  onNavigate,
}) {
  const corrections = feedback.corrections || [];
  const top = topCorrectionIndices(feedback);
  const rest = corrections.map((_, i) => i).filter((i) => !top.includes(i));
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

  const hidden = (c) => !revealed && isIndirect(c);
  const anyHidden = corrections.some(hidden);

  const item = (i) => {
    const c = corrections[i];
    const hide = hidden(c);
    const flagged = challenged.includes(i);
    return (
      <li key={i} data-index={i} className={flagged ? styles.flagged : ''}>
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
            <span className={styles.suggestion}>{hide ? '?' : c.suggestion}</span>
          </span>
          <span className={styles.why}>
            <span className={styles.kind}>{TYPE_LABEL[c.type] || 'Grammar'}.</span>{' '}
            {hide ? 'Find the fix yourself when you revise. The answer is shown afterwards.' : c.explanation}
          </span>
        </button>
        {onChallenge &&
          (flagged ? (
            <p className={styles.flagNote}>
              You flagged this. It is left out of your practice.{' '}
              <button type="button" className={styles.flagBtn} onClick={() => onChallenge(i, false)}>
                Undo
              </button>
            </p>
          ) : (
            <button type="button" className={styles.flagBtn} onClick={() => onChallenge(i, true)}>
              This seems wrong
            </button>
          ))}
      </li>
    );
  };

  return (
    <div className={styles.panel}>
      {feedback.source === 'rules' && (
        <p className={styles.basic} role="note">
          <strong>Marked by the basic checker.</strong> The AI coach couldn&apos;t be reached, so this feedback only catches
          common spelling and capital-letter mistakes. It has no level, strengths or improved version.
        </p>
      )}

      {teacherComments.length > 0 && (
        <section className={styles.teacher} aria-labelledby="teacher-heading">
          <h3 id="teacher-heading" className={styles.sectionTitle}>
            {teacherComments.length === 1 ? 'A comment on your piece' : 'Comments on your piece'}
          </h3>
          {teacherComments.map((c) => (
            <blockquote key={c.id} className={styles.teacherComment}>
              <p>{c.text}</p>
              <cite>{c.name}</cite>
            </blockquote>
          ))}
        </section>
      )}

      {/* ── Comments first ── */}
      <header className={styles.head} data-anim="fb-item">
        <h2 id="feedback-heading" className={styles.title}>
          Your feedback
        </h2>
        {!feedback.targetSkill && <p className={styles.overall}>{feedback.overallComment}</p>}
      </header>

      {/* ── A lesson piece: the lesson's skill comes before everything else ── */}
      {feedback.targetSkill && (
        <>
          <section className={styles.skill} aria-labelledby="skill-heading" data-anim="fb-item">
            <p className={styles.skillKicker}>Lesson skill</p>
            <h3 id="skill-heading" className={styles.skillTitle}>
              {feedback.targetSkill.label}
            </h3>
            {feedback.targetSkill.strength || feedback.targetSkill.improvement ? (
              <dl className={styles.skillList}>
                {feedback.targetSkill.strength && (
                  <div>
                    <dt>What worked</dt>
                    <dd>{feedback.targetSkill.strength}</dd>
                  </div>
                )}
                {feedback.targetSkill.improvement && (
                  <div>
                    <dt>Improve next</dt>
                    <dd>{feedback.targetSkill.improvement}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className={styles.skillNone}>
                The basic checker can&apos;t judge this skill. Look back at your checklist and the lesson&apos;s model to see how you used
                it.
              </p>
            )}
          </section>
          <p className={styles.overall}>{feedback.overallComment}</p>
        </>
      )}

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

      <section className={styles.next} data-anim="fb-item">
        <h3 className={styles.sectionTitle}>Try this next time</h3>
        <p>{feedback.nextStep}</p>
      </section>

      {/* ── The corrections that matter most ── */}
      <section data-anim="fb-item">
        {corrections.length === 0 ? (
          <h3 className={styles.sectionTitle}>No corrections needed</h3>
        ) : (
          <>
            <h3 className={styles.sectionTitle}>{top.length === 1 ? 'Fix this first' : `Fix these ${top.length} first`}</h3>
            <p className={styles.hint}>
              {top.length < corrections.length
                ? 'The mistakes that matter most for you right now. Select one to find it in your text.'
                : 'Select one to find it in your text.'}
            </p>
            <ol className={styles.corrections} ref={listRef}>
              {top.map(item)}
              {showAll && rest.length > 0 && (
                <>
                  <li className={styles.divider} aria-hidden="true">
                    Other corrections
                  </li>
                  {rest.map(item)}
                </>
              )}
            </ol>
            <div className={styles.moreRow}>
              {rest.length > 0 && (
                <button type="button" className={styles.more} aria-expanded={showAll} onClick={() => onShowAll(!showAll)}>
                  {showAll ? `Show only the top ${top.length}` : `Show all ${corrections.length} corrections`}
                </button>
              )}
              {anyHidden && onReveal && (
                <button type="button" className={styles.reveal} onClick={onReveal}>
                  Show the answers
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {coachAvailable && sessionId && <CoachChat key={sessionId} sessionId={sessionId} />}

      {sessionId && <SharePiece key={`share-${sessionId}`} sessionId={sessionId} initialShare={share} />}

      {/* ── Scores after the comments ── */}
      <section data-anim="fb-item">
        <h3 className={styles.sectionTitle}>Scores for this piece</h3>
        <ul className={styles.scores} aria-label="Scores by area">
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
        <p className={styles.hint}>
          Scores are out of 100. Your level is estimated from several pieces and shown on your Progress page.
        </p>
      </section>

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
