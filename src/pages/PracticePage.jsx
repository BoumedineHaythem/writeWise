import React, { useState, useRef, useEffect } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Confetti from '../components/Confetti';
import Flame from '../components/Flame';
import { useLearning } from '../context/LearningContext';
import { maskWord, WORDS } from '../data/learningData';
import { api } from '../api/client';
import { isCorrectSentence } from '../utils/corrections';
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

/**
 * Hints for a missing word, easiest first: what kind of word it is and what it means,
 * then its first letter and length. Falls back to the word bank when the item has no details.
 */
function hintsFor(item) {
  const word = String(item.word || '');
  const known = WORDS.find((w) => w.word.toLowerCase() === word.toLowerCase());
  const pos = item.pos || known?.pos || null;
  // a saved word already shows its meaning as the question, so don't repeat it
  const meaning = item.kind === 'saved' ? null : item.meaning || known?.definition || null;
  const about = pos || meaning ? { pos, meaning } : null;
  const parts = word.trim().split(/\s+/);
  const letters =
    parts.length > 1
      ? `It is ${parts.length} words. The first one starts with “${word[0]}”.`
      : `It starts with “${word[0]}” and has ${word.length} letters.`;
  return { about, letters, steps: (about ? 1 : 0) + (word ? 1 : 0) };
}

const PRAISE = ['Nice!', 'Spot on!', 'You got it!', 'Great job!', 'Brilliant!'];

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5 10 17.5 19 7" />
  </svg>
);
const CrossIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 7l10 10M17 7 7 17" />
  </svg>
);

/** ●●○ — right on how many different days, out of the days needed to master it. */
function MasteryDots({ stage = 0, of = 3 }) {
  return (
    <span className={styles.dots} role="img" aria-label={`Right on ${stage} of ${of} days`}>
      {Array.from({ length: of }, (_, k) => (
        <span key={k} className={k < stage ? styles.dotOn : styles.dotOff} />
      ))}
    </span>
  );
}

export default function PracticePage({ onNavigate }) {
  // Spelling mistakes come from the server (found in the person's own writing);
  // words saved from Explore join the list.
  const { practiceWords } = useLearning();
  const [spelling, setSpelling] = useState({
    words: [],
    later: [],
    patterns: [],
    grammar: [],
    grammarLater: [],
    grammarMastered: [],
    starter: false,
    mastered: [],
    masterySessions: 3,
  });
  const [aiReady, setAiReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    api
      .practice()
      .then(setSpelling)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
    api.health().then((h) => setAiReady(Boolean(h.ai?.coach))).catch(() => {});
  }, []);

  const spellingItems = [
    ...spelling.words.map((w) => ({ ...w, kind: 'spelling' })),
    ...practiceWords.map((w) => ({
      id: `saved-${w.id}`,
      word: w.word.toLowerCase(),
      mistake: null,
      meaning: w.definition,
      pos: w.pos,
      sentence: maskWord(w.example, w.word),
      kind: 'saved',
    })),
  ];
  // Mix grammar items in among the words rather than practising one type at a time.
  const liveWords = [];
  const grammarItems = [...(spelling.grammar || [])];
  spellingItems.forEach((w, i) => {
    liveWords.push(w);
    if (i % 2 === 1 && grammarItems.length) liveWords.push(grammarItems.shift());
  });
  liveWords.push(...grammarItems);
  // The round's list is fixed when it starts, so saving results can't reshuffle it mid-round.
  const [roundWords, setRoundWords] = useState(null);
  const words = roundWords || liveWords;
  const results = useRef([]);

  const [mode, setMode] = useState('overview'); // 'overview' | 'practicing' | 'done'
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null); // null | 'correct' | 'wrong'
  const [hintStep, setHintStep] = useState(0); // how many hints have been opened
  const [hintsHidden, setHintsHidden] = useState(false); // opened hints can be tucked away again
  const [ownSentence, setOwnSentence] = useState('');
  const [ownCheck, setOwnCheck] = useState(null); // {ok, comment, corrected} | {error} | 'pending'
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0); // right answers in a row this round
  const [bestCombo, setBestCombo] = useState(0);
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
    setAnswer(liveWords[0]?.kind === 'grammar' ? liveWords[0].sentence : '');
    setResult(null);
    setHintStep(0);
    setHintsHidden(false);
    setOwnSentence('');
    setOwnCheck(null);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setMode('practicing');
  };

  const handleCheck = (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    const correct =
      current.kind === 'grammar'
        ? isCorrectSentence(answer, current)
        : answer.trim().toLowerCase().replace(/\s+/g, ' ') === current.word;
    setResult(correct ? 'correct' : 'wrong');
    if (correct) {
      setScore((s) => s + 1);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
    } else {
      setCombo(0);
    }
    if (current.kind === 'spelling') results.current.push({ word: current.word, correct });
    if (current.kind === 'grammar') results.current.push({ word: current.id, correct });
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
    const next = words[index + 1];
    setIndex((i) => i + 1);
    setAnswer(next?.kind === 'grammar' ? next.sentence : '');
    setResult(null);
    setHintStep(0);
    setHintsHidden(false);
    setOwnSentence('');
    setOwnCheck(null);
  };

  const checkOwnSentence = async () => {
    if (!ownSentence.trim()) return;
    setOwnCheck('pending');
    try {
      setOwnCheck(await api.checkSentence(current.rule, ownSentence));
    } catch (err) {
      setOwnCheck({ error: err.message });
    }
  };

  const [before, after] = current.kind === 'grammar' ? ['', ''] : current.sentence.split('____');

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
                  {(spelling.patterns || []).length > 0 && (
                    <section className={styles.patterns} aria-labelledby="patterns-heading" data-reveal>
                      <h3 id="patterns-heading" className={styles.laterTitle}>
                        Patterns in your spelling
                      </h3>
                      {spelling.patterns.map((p) => (
                        <div key={p.id} className={styles.pattern}>
                          <p className={styles.patternTitle}>{p.title}</p>
                          <p className={styles.cardText}>{p.rule}</p>
                          <p className={styles.patternWords}>
                            <span className={styles.patternLabel}>Your words:</span>{' '}
                            {p.yourWords.map((w, i) => (
                              <span key={w.word}>
                                {i > 0 && ', '}
                                <s>{w.mistake}</s> {w.word}
                              </span>
                            ))}
                          </p>
                          <p className={styles.patternWords}>
                            <span className={styles.patternLabel}>Same pattern:</span> {p.family.join(', ')}
                          </p>
                        </div>
                      ))}
                    </section>
                  )}

                  {spelling.mastered.length > 0 && (
                    <p className={styles.correct}>
                      Mastered so far: {spelling.mastered.length} {spelling.mastered.length === 1 ? 'word' : 'words'}
                    </p>
                  )}

                  {total > 0 ? (
                    <>
                      <ul className={styles.wordList} aria-label="Words to practice" data-reveal-children>
                        {words.map((w) => (
                          <li key={w.id} className={styles.wordItem}>
                            <span className={styles.wordCorrect}>
                              {w.kind === 'grammar' ? w.label : w.word}
                              {w.kind !== 'saved' && <MasteryDots stage={w.stage || 0} of={spelling.masterySessions} />}
                            </span>
                            <span className={styles.wordMistake}>
                              {w.kind === 'grammar' ? (
                                <>
                                  Grammar, in {w.pieces} of your pieces
                                  {w.stage > 0 && <> · day {w.stage + 1} of {spelling.masterySessions}</>}
                                </>
                              ) : w.kind === 'saved' ? (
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

                  {(spelling.grammarMastered || []).length > 0 && (
                    <p className={styles.cardText}>Grammar mastered: {spelling.grammarMastered.join(', ')}</p>
                  )}

                  {spelling.later.length + (spelling.grammarLater || []).length > 0 && (
                    <div className={styles.later}>
                      <h3 className={styles.laterTitle}>Coming back later</h3>
                      <p className={styles.cardText}>Spacing your practice over days helps the spelling stick.</p>
                      <ul className={styles.laterList} data-reveal-children>
                        {[...spelling.later, ...(spelling.grammarLater || [])].map((w) => (
                          <li key={w.id}>
                            <span className={styles.wordCorrect}>
                              {w.kind === 'grammar' ? w.label : w.word}
                              <MasteryDots stage={w.stage || 0} of={spelling.masterySessions} />
                            </span>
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
              <div className={styles.progressRow}>
                <div
                  className={styles.track}
                  role="progressbar"
                  aria-label="Round progress"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={index + (result !== null ? 1 : 0)}
                >
                  <span className={styles.trackFill} style={{ width: `${((index + (result !== null ? 1 : 0)) / total) * 100}%` }} />
                </div>
                <span className={styles.counter}>
                  {index + 1}/{total}
                </span>
              </div>
              {combo >= 2 && (
                <p key={combo} className={styles.combo}>
                  <Flame size={15} />
                  {combo} in a row!
                </p>
              )}

              {current.kind === 'grammar' ? (
                <div className={styles.grammar}>
                  <p className={styles.grammarLabel}>Grammar: {current.label}</p>
                  <p className={styles.meaning}>{current.ruleText}</p>
                  <p className={styles.grammarTask}>Correct this sentence from your own writing:</p>
                  <p className={styles.sentence}>{current.sentence}</p>
                  <label htmlFor="practice-answer" className={styles.inputLabel}>
                    Your corrected sentence
                  </label>
                  <textarea
                    id="practice-answer"
                    ref={inputRef}
                    className={[styles.input, styles.textarea, result === 'wrong' ? styles.shake : '', result === 'correct' ? styles.inputRight : ''].join(' ')}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    disabled={result !== null}
                    rows={3}
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  {result !== null && (
                    <div className={styles.ownSentence}>
                      <p className={styles.grammarTask}>Now write a new sentence of your own using this rule (optional).</p>
                      <p className={styles.meaning}>
                        Example: <s>{current.modelWrong}</s> → {current.modelRight}
                      </p>
                      <textarea
                        className={[styles.input, styles.textarea].join(' ')}
                        aria-label="Your own sentence"
                        value={ownSentence}
                        onChange={(e) => {
                          setOwnSentence(e.target.value);
                          setOwnCheck(null);
                        }}
                        rows={2}
                        spellCheck={false}
                      />
                      {aiReady && (
                        <button
                          type="button"
                          className={styles.checkOwn}
                          onClick={checkOwnSentence}
                          disabled={!ownSentence.trim() || ownCheck === 'pending'}
                        >
                          {ownCheck === 'pending' ? 'Checking…' : 'Ask the coach to check it'}
                        </button>
                      )}
                      {ownCheck && ownCheck !== 'pending' && (
                        <p className={ownCheck.error ? styles.wrong : ownCheck.ok ? styles.correct : styles.wrong} role="status">
                          {ownCheck.error ||
                            (ownCheck.ok ? ownCheck.comment : `${ownCheck.comment} Try: ${ownCheck.corrected}`)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
              <>
              <p className={styles.sentence}>
                {before}
                <span className={[styles.blank, result === 'correct' ? styles.blankRight : '', result === 'wrong' ? styles.blankWrong : ''].join(' ')}>
                  {result ? current.word : <span className="sr-only">blank</span>}
                </span>
                {after}
              </p>
              {current.kind === 'saved' && current.meaning && <p className={styles.meaning}>Meaning: {current.meaning}</p>}
              {current.fromYourWriting && <p className={styles.meaning}>This sentence is from your own writing.</p>}

              {(() => {
                const h = hintsFor(current);
                // after answering, always show what kind of word it is and what it means
                const showAbout = h.about && ((hintStep >= 1 && !hintsHidden) || result !== null);
                const showLetters = result === null && !hintsHidden && hintStep >= (h.about ? 2 : 1);
                return (
                  <div className={styles.hints} aria-live="polite">
                    {showAbout && (
                      <p className={styles.hint}>
                        {h.about.pos && <span className={styles.pos}>{h.about.pos}</span>}
                        {h.about.meaning}
                      </p>
                    )}
                    {showLetters && <p className={styles.hint}>{h.letters}</p>}
                    {result === null && (
                      <div className={styles.hintActions}>
                        {hintsHidden ? (
                          <button type="button" className={styles.hintBtn} onClick={() => setHintsHidden(false)}>
                            {hintStep === 1 ? 'Show the hint' : 'Show the hints'}
                          </button>
                        ) : (
                          <>
                            {hintStep < h.steps && (
                              <button type="button" className={styles.hintBtn} onClick={() => setHintStep((n) => n + 1)}>
                                {hintStep === 0 ? 'Show a hint' : 'Show another hint'}
                              </button>
                            )}
                            {hintStep > 0 && (
                              <button type="button" className={styles.hintQuiet} onClick={() => setHintsHidden(true)}>
                                {hintStep === 1 ? 'Hide the hint' : 'Hide the hints'}
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              <label htmlFor="practice-answer" className={styles.inputLabel}>
                Type the missing word
              </label>
              <input
                id="practice-answer"
                ref={inputRef}
                className={[styles.input, result === 'wrong' ? styles.shake : '', result === 'correct' ? styles.inputRight : ''].join(' ')}
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={result !== null}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />

              </>
              )}

              {result === null ? (
                <div className={styles.actions}>
                  <Button type="submit" size="lg" disabled={!answer.trim()} className={styles.checkBtn}>
                    Check
                  </Button>
                  <Button type="button" variant="ghost" onClick={backToOverview}>
                    Stop practice
                  </Button>
                </div>
              ) : (
                <div className={[styles.banner, result === 'correct' ? styles.bannerRight : styles.bannerWrong].join(' ')}>
                  <span className={styles.bannerIcon}>{result === 'correct' ? <CheckIcon /> : <CrossIcon />}</span>
                  <div className={styles.bannerText} role="status">
                    <p className={styles.bannerTitle}>{result === 'correct' ? PRAISE[index % PRAISE.length] : 'Not quite'}</p>
                    <p>
                      {current.kind === 'grammar' ? (
                        result === 'correct' ? (
                          'That follows the rule.'
                        ) : (
                          <>
                            One correct version: <strong>{current.expected}</strong>
                          </>
                        )
                      ) : result === 'correct' ? (
                        'Spelled just right.'
                      ) : (
                        <>
                          The correct spelling is <strong>{current.word}</strong>.
                        </>
                      )}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="lg"
                    variant={result === 'correct' ? 'success' : 'pen'}
                    onClick={handleNext}
                    autoFocus
                    className={styles.bannerBtn}
                  >
                    {index + 1 >= total ? 'See my result' : 'Continue'}
                  </Button>
                </div>
              )}
            </form>
          )}

          {/* ── Done ── */}
          {mode === 'done' && (
            <div className={styles.done}>
              {score > 0 && <Confetti />}
              <div className={styles.trophy} aria-hidden="true">
                <CheckIcon />
              </div>
              <h2 className={styles.doneTitle} ref={doneRef} tabIndex={-1}>
                {score === total ? 'Perfect round!' : score >= total / 2 ? 'Round complete!' : 'Practice complete'}
              </h2>
              <ul className={[styles.doneStats, 'sv-stagger'].join(' ')}>
                <li style={{ '--i': 1 }}>
                  <span className={styles.statLabel}>Correct</span>
                  <span className={styles.statValue}>
                    {score}/{total}
                  </span>
                </li>
                <li style={{ '--i': 2 }}>
                  <span className={styles.statLabel}>Accuracy</span>
                  <span className={styles.statValue}>{total ? Math.round((score / total) * 100) : 0}%</span>
                </li>
                <li style={{ '--i': 3 }}>
                  <span className={styles.statLabel}>Best streak</span>
                  <span className={styles.statValue}>{bestCombo}</span>
                </li>
              </ul>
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