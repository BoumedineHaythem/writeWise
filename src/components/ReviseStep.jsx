import React, { useMemo, useRef, useEffect, useState } from 'react';
import Button from './Button';
import { api } from '../api/client';
import { locateCorrections, sentenceAround, isIndirect } from '../utils/corrections';
import styles from './ReviseStep.module.css';

const TYPE_LABEL = {
  spelling: 'Spelling',
  grammar: 'Grammar',
  punctuation: 'Punctuation',
  'word-choice': 'Word choice',
  style: 'Style',
};

const TASK = {
  spelling: 'Type the correct spelling.',
  punctuation: 'Fix the punctuation.',
  'word-choice': 'Choose a better word or phrase.',
};

/**
 * The revise step: the learner fixes each marked mistake in their own sentence.
 * Spelling, punctuation and word choice are indirect (only the place and kind are shown);
 * grammar keeps the rule and the correct form (direct correction).
 */
export default function ReviseStep({ sessionId, text, feedback, scope, onDone, onCancel }) {
  const items = useMemo(() => {
    const corrections = feedback.corrections || [];
    const ranges = locateCorrections(text, corrections);
    return scope
      .map((i) => ranges.find((r) => r.index === i))
      .filter(Boolean)
      .map((r) => ({ index: r.index, c: corrections[r.index], ...sentenceAround(text, r) }));
  }, [text, feedback, scope]);

  const [answers, setAnswers] = useState(() => Object.fromEntries(items.map((it) => [it.index, it.mistake])));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const firstInput = useRef(null);

  useEffect(() => {
    firstInput.current?.focus();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setPending(true);
    setError('');
    try {
      const session = await api.saveRevision(
        sessionId,
        items.map((it) => ({ index: it.index, text: answers[it.index] ?? '' }))
      );
      onDone(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className={styles.wrap}>
        <p>There is nothing to revise in this piece.</p>
        <Button variant="secondary" onClick={onCancel}>
          Back to the marked page
        </Button>
      </div>
    );
  }

  return (
    <form className={styles.wrap} onSubmit={submit} noValidate>
      <header className={styles.head}>
        <p className={styles.kicker}>Revise</p>
        <h2 className={styles.title}>Fix your own mistakes</h2>
        <p className={styles.intro}>
          Change each marked part of your sentence. For spelling, punctuation and word choice, work out the fix yourself.
          For grammar, use the rule. Then check your fixes.
        </p>
      </header>

      <ol className={styles.items}>
        {items.map((it, n) => {
          const indirect = isIndirect(it.c);
          return (
            <li key={it.index} className={styles.item} data-type={it.c.type}>
              <p className={styles.kind}>
                <span className={styles.kindDot} aria-hidden="true" />
                {TYPE_LABEL[it.c.type] || 'Grammar'}
              </p>
              <p className={styles.sentence}>
                {it.before}
                <mark className={styles.mistake}>{it.mistake}</mark>
                {it.after}
              </p>
              {indirect ? (
                <p className={styles.task}>{TASK[it.c.type]}</p>
              ) : (
                <p className={styles.task}>
                  {it.c.explanation} <span className={styles.form}>Correct form: {it.c.suggestion}</span>
                </p>
              )}
              <label className={styles.label} htmlFor={`fix-${it.index}`}>
                Your fix for “{it.mistake}”
              </label>
              <input
                id={`fix-${it.index}`}
                ref={n === 0 ? firstInput : undefined}
                className={styles.input}
                value={answers[it.index] ?? ''}
                onChange={(e) => setAnswers((a) => ({ ...a, [it.index]: e.target.value }))}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                maxLength={300}
              />
            </li>
          );
        })}
      </ol>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? 'Checking…' : 'Check my fixes'}
        </Button>
        <button type="button" className={styles.cancel} onClick={onCancel}>
          Back to the marked page
        </button>
      </div>
    </form>
  );
}
