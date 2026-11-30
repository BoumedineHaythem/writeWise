import React, { useState, useRef, useMemo, useEffect } from 'react';
import Button from '../components/Button';
import Words from '../components/Words';
import useEntrance from '../hooks/useEntrance';
import { useLearning } from '../context/LearningContext';
import { WORDS, TOPICS, WORD_LEVELS, wordOfTheDay } from '../data/learningData';
import { api } from '../api/client';

// Which word topic a writing prompt is about (first match wins).
const TOPIC_HINTS = [
  ['Emails', /e-?mail|letter|message/],
  ['Work', /work|job|colleague|office|manager|career|skill|interview/],
  ['Travel', /travel|holiday|trip|journey|visit|abroad|city|country/],
  ['Food', /food|meal|cook|eat|restaurant|recipe|dinner|lunch/],
  ['Technology', /phone|technology|internet|computer|app|online|screen/],
  ['Nature', /nature|beach|park|forest|sea|mountain|weather|season|garden/],
  ['Opinions', /should|agree|opinion|better|prefer|advantage/],
  ['Stories', /story|remember|time when|happened|imagine/],
  ['Feelings', /feel|happy|calm|afraid|proud|peaceful|nervous/],
];
const topicFor = (prompt) => TOPIC_HINTS.find(([, re]) => re.test(prompt.toLowerCase()))?.[0] ?? 'Everyday';

// Suggest words at the learner's level and one step above.
const LEVELS_FOR = { A1: ['A2', 'B1'], A2: ['A2', 'B1'], B1: ['B1', 'B2'], B2: ['B2', 'C1'], C1: ['C1'], C2: ['C1'] };

/** Up to 6 unsaved words from the topics of recent prompts, at a fitting level; stable for the day. */
function suggestWords(prompts, level, saved) {
  const counts = {};
  for (const p of prompts) counts[topicFor(p)] = (counts[topicFor(p)] || 0) + 1;
  const topics = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => t);
  const levels = LEVELS_FOR[level] || ['B1', 'B2'];
  const day = Math.floor(Date.now() / 864e5);
  const score = (w) => [...w.id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, day);
  const pool = WORDS.filter((w) => topics.includes(w.topic) && levels.includes(w.level) && !saved.has(w.id));
  return { topics, level, words: pool.sort((a, b) => score(a) - score(b)).slice(0, 6) };
}
import kit from '../styles/pageKit.module.css';
import styles from './ExplorePage.module.css';

/** A button that toggles a word in a list (flashcards / practice). */
function Toggle({ on, label, word, onClick }) {
  return (
    <button type="button" className={[styles.toggle, on ? styles.toggleOn : ''].join(' ')} aria-pressed={on} onClick={onClick}>
      <span className={styles.toggleIcon} aria-hidden="true">{on ? '✓' : '+'}</span>
      {label}
      <span className={kit.srOnly}> for {word}</span>
    </button>
  );
}

export default function ExplorePage({ onNavigate }) {
  const root = useRef(null);
  const statusTimer = useRef(0);
  const { flashcardIds, practiceIds, toggleFlashcard, togglePractice } = useLearning();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('All');
  const [level, setLevel] = useState('All');
  const [recent, setRecent] = useState({ prompts: [], level: null });
  const [status, setStatus] = useState('');
  useEntrance(root);

  useEffect(() => () => window.clearTimeout(statusTimer.current), []);

  // What the learner has been writing about, and their level, for suggestions.
  useEffect(() => {
    Promise.all([api.sessions(5), api.progress()])
      .then(([s, p]) => setRecent({ prompts: s.sessions.map((x) => x.prompt), level: p.level?.typical ?? null }))
      .catch(() => {});
  }, []);
  const suggestions = useMemo(
    () => (recent.prompts.length ? suggestWords(recent.prompts, recent.level, new Set([...flashcardIds, ...practiceIds])) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [recent]
  );

  const wotd = useMemo(() => wordOfTheDay(), []);
  const q = query.trim().toLowerCase();
  const list = WORDS.filter(
    (w) =>
      (topic === 'All' || w.topic === topic) &&
      (level === 'All' || w.level === level) &&
      (!q || w.word.toLowerCase().includes(q) || w.definition.toLowerCase().includes(q))
  );

  const announce = (message) => {
    setStatus(message);
    window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatus(''), 3000);
  };

  const onFlashcard = (w) => {
    const had = flashcardIds.includes(w.id);
    toggleFlashcard(w.id);
    announce(had ? `Removed “${w.word}” from flashcards.` : `Added “${w.word}” to flashcards.`);
  };

  const onPractice = (w) => {
    const had = practiceIds.includes(w.id);
    togglePractice(w.id);
    announce(had ? `Removed “${w.word}” from practice.` : `Added “${w.word}” to practice.`);
  };

  const actions = (w) => (
    <div className={styles.actions}>
      <Toggle on={flashcardIds.includes(w.id)} label="Flashcards" word={w.word} onClick={() => onFlashcard(w)} />
      <Toggle on={practiceIds.includes(w.id)} label="Practice" word={w.word} onClick={() => onPractice(w)} />
    </div>
  );

  return (
    <div className={kit.page} ref={root}>
      <div className={['container', kit.inner].join(' ')}>
        <header className={kit.header}>
          <div>
            <h1 className={kit.title}>
              <Words text="Explore words" />
            </h1>
            <p className={kit.sub} data-anim="fade">
              Find new words for your writing. Save the ones you like to your flashcards or to Practice.
            </p>
          </div>
          <div className={styles.headActions} data-anim="fade">
            <Button variant="secondary" onClick={() => onNavigate('flashcards')}>
              Flashcards ({flashcardIds.length})
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('practice')}>
              Practice ({practiceIds.length})
            </Button>
          </div>
        </header>

        {/* ── Word of the day ── */}
        <section className={styles.featured} aria-labelledby="wotd-heading" data-anim="rise">
          <h2 id="wotd-heading" className={styles.featuredLabel}>Word of the day</h2>
          <p className={styles.featuredWord}>{wotd.word}</p>
          <p className={styles.featuredMeta}>
            <span className={kit.tag}>{wotd.pos}</span> <span className={kit.tag}>{wotd.level}</span>{' '}
            <span className={kit.tag}>{wotd.topic}</span>
          </p>
          <p className={styles.featuredDef}>{wotd.definition}</p>
          <p className={styles.example}>“{wotd.example}”</p>
          {actions(wotd)}
        </section>

        {/* ── Suggestions from recent writing ── */}
        {suggestions?.words.length > 0 && (
          <section className={styles.suggest} aria-labelledby="suggest-heading" data-anim="rise">
            <h2 id="suggest-heading" className={styles.suggestTitle}>
              Words for your writing
            </h2>
            <p className={styles.suggestNote}>
              Picked for what you wrote about recently ({suggestions.topics.join(' and ').toLowerCase()})
              {suggestions.level ? `, at your level (${suggestions.level}) and one step above.` : '.'}
            </p>
            <ul className={styles.grid} aria-label="Suggested words">
              {suggestions.words.map((w) => (
                <li key={w.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <h3 className={styles.word}>{w.word}</h3>
                    <span className={kit.tag}>{w.level}</span>
                  </div>
                  <p className={styles.pos}>
                    {w.pos} · {w.topic}
                  </p>
                  <p className={styles.def}>{w.definition}</p>
                  <p className={styles.example}>“{w.example}”</p>
                  {actions(w)}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── Search and topics ── */}
        <div className={styles.filters} data-anim="rise">
          <div className={styles.search}>
            <label htmlFor="explore-search" className={styles.searchLabel}>Search words</label>
            <div className={styles.control}>
              <input
                id="explore-search"
                className={styles.input}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try “polite” or “vivid”"
                autoComplete="off"
              />
              <span className={styles.line} aria-hidden="true" />
            </div>
          </div>
          <div className={styles.chips} role="group" aria-label="Topic">
            {['All', ...TOPICS].map((t) => (
              <button
                key={t}
                type="button"
                className={[styles.chip, topic === t ? styles.chipOn : ''].join(' ')}
                aria-pressed={topic === t}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className={styles.chips} role="group" aria-label="Level">
            {['All', ...WORD_LEVELS].map((l) => (
              <button
                key={l}
                type="button"
                className={[styles.chip, level === l ? styles.chipOn : ''].join(' ')}
                aria-pressed={level === l}
                onClick={() => setLevel(l)}
              >
                {l === 'All' ? 'All levels' : l}
              </button>
            ))}
          </div>
        </div>

        <p className={styles.count} role="status">
          {list.length} {list.length === 1 ? 'word' : 'words'}
        </p>

        {list.length === 0 ? (
          <p className={styles.empty}>No words match that search. Try another word, topic or level.</p>
        ) : (
          <ul className={styles.grid} aria-label="Words">
            {list.map((w, i) => (
              <li key={w.id} className={styles.card} style={{ '--i': Math.min(i, 12) }}>
                <div className={styles.cardTop}>
                  <h3 className={styles.word}>{w.word}</h3>
                  <span className={kit.tag}>{w.level}</span>
                </div>
                <p className={styles.pos}>{w.pos} · {w.topic}</p>
                <p className={styles.def}>{w.definition}</p>
                <p className={styles.example}>“{w.example}”</p>
                {actions(w)}
              </li>
            ))}
          </ul>
        )}

        {/* announces saves for screen readers and sighted users */}
        <div className={styles.toast} role="status" aria-live="polite">{status}</div>
      </div>
    </div>
  );
}