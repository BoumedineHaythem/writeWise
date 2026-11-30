import React, { useState, useRef, useEffect } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import { useLearning } from '../context/LearningContext';
import { maskWord } from '../data/learningData';
import { api } from '../api/client';
import styles from './PracticePage.module.css';

/** "Tomorrow", "Thursday" or "Dec 4" for a due date. */
function formatDue(iso) {
  const days = Math.round((Date.parse(iso.slice(0, 10)) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5);
  if (days <= 1) return 'Tomorrow';
  const d = new Date(iso);
  return days < 7
    ? d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export default function PracticePage({ onNavigate }) {
  // Spelling mistakes come from the server (found in the person's own writing);
  // words saved from Explore join the list.
  const { practiceWords } = useLearning();
  const [spelling, setSpelling] = useState({ words: [], later: [], starter: false, mastered: [], masterySessions: 3 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    api
      .practice()
      .then(setSpelling)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const liveWords = [
    ...spelling.words.map((w) => ({ ...w, kind: 'spelling' })),
    ...practiceWords.map((w) => ({
      id: `saved-${w.id}`,
      word: w.word.toLowerCase(),
      mistake: null,
      meaning: w.definition,
      sentence: maskWord(w.example, w.word),
      kind: 'saved',
    })),
  ];
  // The round's list is fixed when it starts, so saving results can't reshuffle it mid-round.
  const [roundWords, setRoundWords] = useState(null);
  const words = roundWords || liveWords;
  const results = useRef([]);

  const [mode, setMode] = useState('overview'); // 'overview' | 'practicing' | 'done'
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null); // null | 'correct' | 'wrong'
  const [score, setScore] = useState(0);
  const inputRef = useRef(null);
  const doneRef = useRef(null);

  const total = words.length;
  const current = words[Math.min(index, total - 1)] || { sentence: '', word: '' };

  // Focus the answer box for each new word
  useEffect(() => {
    if (mode === 'practicing' && result === null) inputRef.current?.focus();
  }, [mode, index, result]);

  // Move focus to the summary when the round ends
  useEffect(() => {
    if (mode === 'done') doneRef.current?.focus();
  }, [mode]);

  const startPractice = () => {
    results.current = [];
    setSaveError('');
    setRoundWords(liveWords);
    setIndex(0);
    setAnswer('');
    setResult(null);
    setScore(0);
    setMode('practicing');
  };

  const handleCheck = (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    const correct = answer.trim().toLowerCase().replace(/\s+/g, ' ') === current.word;
    setResult(correct ? 'correct' : 'wrong');
    if (correct) setScore((s) => s + 1);
    if (current.kind === 'spelling') results.current.push({ word: current.word, correct });
  };

  const saveResults = () => {
    const batch = results.current;
    results.current = [];
    if (!batch.length) return;
    api
      .savePracticeResults(batch)
      .then(setSpelling)
      .catch((err) => setSaveError(`Your results were not saved: ${err.message}`));
  };

  const finishRound = () => {
    setMode('done');
    saveResults();
  };

  // Stopping early still keeps the answers given so far.
  const backToOverview = () => {
    saveResults();
    setRoundWords(null);
    setMode('overview');
  };

  const handleNext = () => {
    if (index + 1 >= total) {
      finishRound();
      return;
    }
    setIndex((i) => i + 1);
    setAnswer('');
    setResult(null);
  };

  const [before, after] = current.sentence.split('____');

  return (
    <div className={styles.page}>
      <div className={['container', styles.inner].join(' ')}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Practice</h1>
          <p className={styles.pageSub}>
            A few minutes on the words you usually get wrong makes your writing easier to trust.
          </p>
        </div>

        <Card className={styles.card}>
          {/* ── Overview: the words + start button ── */}
          {mode === 'overview' && (
            <>
              <h2 className={styles.cardTitle}>Due today</h2>
              {loading ? (
                <p className={styles.cardText} role="status">Loading your words…</p>
              ) : (
                <>
                  {loadError && (
                    <p className={styles.wrong} role="alert">Couldn&apos;t load your spelling mistakes: {loadError}</p>
                  )}
                  <p className={styles.cardText}>
                    {spelling.starter
                      ? 'No spelling mistakes in your writing yet, so here are words English learners often get wrong. '
                      : spelling.words.length
                      ? 'These are spelling mistakes from your own writing. '
                      : spelling.later.length
                      ? 'Nothing from your writing is due today. '
                      : 'You have mastered every spelling mistake from your writing. '}
                    A word is mastered when you get it right on {spelling.masterySessions} different days, a few days apart. Words you
                    save in Explore appear here too.
                  </p>
                  {spelling.mastered.length > 0 && (
                    <p className={styles.correct}>
                      Mastered so far: {spelling.mastered.length} {spelling.mastered.length === 1 ? 'word' : 'words'}
                    </p>
                  )}

                  {total > 0 ? (
                    <>
                      <ul className={styles.wordList} aria-label="Words to practice">
                        {words.map((w) => (
                          <li key={w.id} className={styles.wordItem}>
                            <span className={styles.wordCorrect}>{w.word}</span>
                            <span className={styles.wordMistake}>
                              {w.kind === 'saved' ? (
                                <>Saved from Explore</>
                              ) : w.fromYourWriting ? (
                                <>
                                  You wrote: <s>{w.mistake}</s>
                                  {w.count > 1 && <> ({w.count}×)</>}
                                  {w.stage > 0 && <> · day {w.stage + 1} of {spelling.masterySessions}</>}
                                </>
                              ) : (
                                <>Often written: <s>{w.mistake}</s></>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <Button size="lg" fullWidth onClick={startPractice}>
                        Start practice
                      </Button>
                    </>
                  ) : (
                    <Button size="lg" fullWidth onClick={() => onNavigate('workspace')}>
                      Write something new
                    </Button>
                  )}

                  {spelling.later.length > 0 && (
                    <div className={styles.later}>
                      <h3 className={styles.laterTitle}>Coming back later</h3>
                      <p className={styles.cardText}>Spacing your practice over days helps the spelling stick.</p>
                      <ul className={styles.laterList}>
                        {spelling.later.map((w) => (
                          <li key={w.id}>
                            <span className={styles.wordCorrect}>{w.word}</span>
                            <span className={styles.wordMistake}>
                              {formatDue(w.dueAt)} · day {w.stage + 1} of {spelling.masterySessions}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* ── Practicing: one word at a time ── */}
          {mode === 'practicing' && (
            <form onSubmit={handleCheck} noValidate>
              <p className={styles.progress}>
                Word {index + 1} of {total}
              </p>

              <p className={styles.sentence}>
                {before}
                <span className={styles.blank}>
                  {result ? current.word : <span className="sr-only">blank</span>}
                </span>
                {after}
              </p>
              {current.meaning && <p className={styles.meaning}>Meaning: {current.meaning}</p>}
              {current.fromYourWriting && <p className={styles.meaning}>This sentence is from your own writing.</p>}

              <label htmlFor="practice-answer" className={styles.inputLabel}>
                Type the missing word
              </label>
              <input
                id="practice-answer"
                ref={inputRef}
                className={styles.input}
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={result !== null}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />

              <div role="status" className={styles.feedback}>
                {result === 'correct' && (
                  <p className={styles.correct}>Correct! Nice spelling.</p>
                )}
                {result === 'wrong' && (
                  <p className={styles.wrong}>
                    Not quite. The correct spelling is <strong>{current.word}</strong>.
                  </p>
                )}
              </div>

              <div className={styles.actions}>
                {result === null ? (
                  <Button type="submit" size="lg" disabled={!answer.trim()}>
                    Check
                  </Button>
                ) : (
                  <Button type="button" size="lg" onClick={handleNext} autoFocus>
                    {index + 1 >= total ? 'See my result' : 'Next word'}
                  </Button>
                )}
                <Button type="button" variant="ghost" onClick={backToOverview}>
                  Stop practice
                </Button>
              </div>
            </form>
          )}

          {/* ── Done ── */}
          {mode === 'done' && (
            <div>
              <h2 className={styles.cardTitle} ref={doneRef} tabIndex={-1}>
                Practice complete
              </h2>
              <p className={styles.score}>
                {score} of {total} correct
              </p>
              {saveError && <p className={styles.wrong} role="alert">{saveError}</p>}
              <p className={styles.cardText}>
                {score === total
                  ? 'Every word right. Try using them in your next piece of writing.'
                  : 'Good effort. Repeating the tricky ones is how they stick.'}
              </p>
              <div className={styles.actions}>
                <Button size="lg" onClick={backToOverview}>
                  See my words
                </Button>
                <Button variant="secondary" size="lg" onClick={() => onNavigate('workspace')}>
                  Write something
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}