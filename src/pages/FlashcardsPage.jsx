import React, { useState, useRef, useEffect, useCallback } from 'react';
import Button from '../components/Button';
import Words from '../components/Words';
import useEntrance from '../hooks/useEntrance';
import { useLearning } from '../context/LearningContext';
import { api } from '../api/client';
import kit from '../styles/pageKit.module.css';
import styles from './FlashcardsPage.module.css';

/** "Tomorrow", "Thursday" or "Dec 4" for a due date. */
function formatDue(iso) {
  const days = Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5);
  if (days <= 1) return 'Tomorrow';
  const d = new Date(iso);
  return days < 7
    ? d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/**
 * Flashcards ask for recall, not self-rating: the learner reads the meaning and an example with a gap,
 * and types the word. Saved words follow the same spaced schedule as Practice (3 different days).
 */
export default function FlashcardsPage({ onNavigate }) {
  const root = useRef(null);
  const inputRef = useRef(null);
  const results = useRef([]);
  const { flashcards, removeFlashcard, addAllToPractice } = useLearning();

  const [schedule, setSchedule] = useState({ due: [], later: [], mastered: [] });
  const [masteryDays, setMasteryDays] = useState(3);
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(null); // the cards of the current review, fixed when it starts
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null); // null | 'correct' | 'wrong'
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('');
  useEntrance(root);

  const load = useCallback(() => {
    api
      .practice()
      .then((p) => {
        setSchedule(p.cards);
        setMasteryDays(p.masterySessions);
      })
      .catch((err) => setStatus(`Couldn't load your cards: ${err.message}`))
      .finally(() => setLoading(false));
  }, []);

  // Reload when the saved set changes (a card added or removed).
  const savedKey = flashcards.map((w) => w.id).join(',');
  useEffect(() => {
    const t = setTimeout(load, 300); // let the learning-state sync reach the server first
    return () => clearTimeout(t);
  }, [savedKey, load]);

  const card = round?.[index];

  useEffect(() => {
    if (card && result === null) inputRef.current?.focus();
  }, [card, result]);

  const start = () => {
    results.current = [];
    setRound(schedule.due);
    setIndex(0);
    setAnswer('');
    setResult(null);
    setScore(0);
  };

  const check = (e) => {
    e.preventDefault();
    if (!answer.trim() || result) return;
    const correct = answer.trim().toLowerCase().replace(/\s+/g, ' ') === card.word.toLowerCase();
    setResult(correct ? 'correct' : 'wrong');
    if (correct) setScore((s) => s + 1);
    results.current.push({ word: card.id, correct });
  };

  const save = () => {
    const batch = results.current;
    results.current = [];
    if (!batch.length) return;
    api
      .savePracticeResults(batch)
      .then((p) => setSchedule(p.cards))
      .catch((err) => setStatus(`Your answers were not saved: ${err.message}`));
  };

  const next = () => {
    if (index + 1 >= round.length) {
      save();
      setIndex(round.length); // shows the summary
      return;
    }
    setIndex((i) => i + 1);
    setAnswer('');
    setResult(null);
  };

  const stop = () => {
    save();
    setRound(null);
  };

  const scheduleFor = (wordId) =>
    [...schedule.due, ...schedule.later, ...schedule.mastered].find((c) => c.wordId === wordId);
  const masteredIds = new Set(schedule.mastered.map((c) => c.wordId));
  const [before, after] = card ? card.sentence.split('____') : ['', ''];

  return (
    <div className={kit.page} ref={root}>
      <div className={['container', kit.inner].join(' ')}>
        <header className={kit.header}>
          <div>
            <h1 className={kit.title}>
              <Words text="Flashcards" />
            </h1>
            <p className={kit.sub} data-anim="fade">
              Read the meaning, then type the word from memory. A card is mastered when you get it right on {masteryDays}{' '}
              different days.
            </p>
          </div>
          {flashcards.length > 0 && (
            <p className={kit.stat} data-anim="fade">
              <strong>{schedule.mastered.length}</strong> of {flashcards.length} mastered
            </p>
          )}
        </header>

        {flashcards.length === 0 ? (
          <section className={styles.empty} data-anim="rise" aria-labelledby="empty-heading">
            <h2 id="empty-heading" className={styles.emptyTitle}>
              No flashcards yet
            </h2>
            <p className={styles.emptyText}>Save words from Explore and they will show up here to practise.</p>
            <Button onClick={() => onNavigate('explore')}>Explore words</Button>
          </section>
        ) : round && card ? (
          /* ── Review: one card at a time ── */
          <section className={styles.study} aria-label="Review" data-anim="rise">
            <p className={styles.position}>
              Card {index + 1} of {round.length}
            </p>
            <div className={kit.bar} aria-hidden="true">
              <span className={kit.barFill} style={{ width: `${((index + 1) / round.length) * 100}%` }} />
            </div>
            <form className={styles.recall} onSubmit={check} noValidate>
              <p className={styles.recallMeaning}>
                <span className={styles.recallPos}>{card.pos}</span> {card.definition}
              </p>
              <p className={styles.recallExample}>
                “{before}
                <span className={styles.gap}>{result ? card.word : <span className="sr-only">gap</span>}</span>
                {after}”
              </p>
              <label htmlFor="card-answer" className={styles.recallLabel}>
                Type the word
              </label>
              <input
                id="card-answer"
                ref={inputRef}
                className={styles.recallInput}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={result !== null}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
              <div role="status" className={styles.recallResult}>
                {result === 'correct' && <p className={styles.right}>Correct!</p>}
                {result === 'wrong' && (
                  <p className={styles.notYet}>
                    Not quite. The word is <strong>{card.word}</strong>. It will come back so you can try again.
                  </p>
                )}
              </div>
              <div className={styles.nav}>
                {result === null ? (
                  <Button type="submit" disabled={!answer.trim()}>
                    Check
                  </Button>
                ) : (
                  <Button type="button" onClick={next} autoFocus>
                    {index + 1 >= round.length ? 'See my result' : 'Next card'}
                  </Button>
                )}
                <Button type="button" variant="ghost" onClick={stop}>
                  Stop
                </Button>
              </div>
            </form>
          </section>
        ) : round ? (
          /* ── Summary ── */
          <section className={styles.empty} data-anim="rise" aria-labelledby="done-heading">
            <h2 id="done-heading" className={styles.emptyTitle}>
              {score} of {round.length} right
            </h2>
            <p className={styles.emptyText}>
              Cards you got right come back in a few days; the others come back sooner. Spacing the reviews is what makes
              words stick.
            </p>
            <Button onClick={() => setRound(null)}>Back to my cards</Button>
          </section>
        ) : (
          /* ── Overview ── */
          <section className={styles.study} data-anim="rise" aria-labelledby="due-heading">
            <h2 id="due-heading" className={styles.deckTitle}>
              {loading ? 'Loading your cards…' : schedule.due.length ? `${schedule.due.length} due today` : 'Nothing due today'}
            </h2>
            {!loading &&
              (schedule.due.length ? (
                <Button size="lg" onClick={start}>
                  Start review
                </Button>
              ) : (
                <p className={styles.emptyText}>
                  {schedule.later.length
                    ? `Your next card comes back ${formatDue(schedule.later.map((c) => c.dueAt).sort()[0]).toLowerCase()}.`
                    : 'You have mastered every card. Save more words from Explore.'}
                </p>
              ))}
          </section>
        )}

        {/* ── Your deck ── */}
        {flashcards.length > 0 && !(round && card) && (
          <section aria-labelledby="deck-heading" className={styles.deck} data-anim="rise">
            <div className={styles.deckHead}>
              <h2 id="deck-heading" className={styles.deckTitle}>
                Your deck
              </h2>
              <button
                type="button"
                className={styles.mode}
                onClick={() => {
                  addAllToPractice(flashcards.map((w) => w.id));
                  setStatus('All your flashcard words were added to Practice.');
                }}
              >
                Add all to practice
              </button>
            </div>
            <ul className={styles.chips}>
              {flashcards.map((w) => {
                const s = scheduleFor(w.id);
                const mastered = masteredIds.has(w.id);
                return (
                  <li key={w.id} className={[styles.chip, mastered ? styles.chipKnown : ''].join(' ')}>
                    <span className={styles.chipWord}>
                      {w.word}
                      <span className={styles.chipNote}>
                        {mastered
                          ? ' · mastered'
                          : s?.dueAt && !schedule.due.some((c) => c.wordId === w.id)
                            ? ` · ${formatDue(s.dueAt).toLowerCase()}`
                            : ' · due'}
                      </span>
                    </span>
                    <button
                      type="button"
                      className={styles.chipRemove}
                      onClick={() => removeFlashcard(w.id)}
                      aria-label={`Remove ${w.word} from flashcards`}
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className={styles.toast} role="status" aria-live="polite">
          {status}
        </div>
      </div>
    </div>
  );
}
