import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import Button from '../components/Button';
import Card from '../components/Card';
import SlashEditor, {
  createInitialBlocks,
  blocksToPlainText,
} from '../components/SlashEditor';
import { mockWritingPrompts } from '../data/mockData';
import { api } from '../api/client';
import MarkedText from '../components/MarkedText';
import FeedbackPanel from '../components/FeedbackPanel';
import styles from './WritingWorkspacePage.module.css';

const MOTION_OK = '(prefers-reduced-motion: no-preference)';
const MIN_WORDS = 20;

const TOPICS = ['Everyday life', 'Travel', 'Work and study', 'Stories', 'Opinions', 'Emails', 'Food', 'Nature', 'Technology'];
const LEVELS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

function countWords(text) {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

/** Splits a heading into masked words so GSAP can slide them up one by one. */
function Words({ text }) {
  return text.split(' ').map((word, i, all) => (
    <React.Fragment key={i}>
      <span className={styles.wordMask}>
        <span className={styles.word} data-anim="word">{word}</span>
      </span>
      {i < all.length - 1 ? ' ' : null}
    </React.Fragment>
  ));
}

export default function WritingWorkspacePage({ onNavigate }) {
  const [promptIndex, setPromptIndex] = useState(0);
  const [blocks, setBlocks] = useState(createInitialBlocks);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [prompts, setPrompts] = useState(mockWritingPrompts);
  const [feedback, setFeedback] = useState(null);
  const [pending, setPending] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [selected, setSelected] = useState(null); // index of the correction being looked at
  const [view, setView] = useState('marked'); // 'marked' | 'improved' | 'original'
  const [aiReady, setAiReady] = useState(false);
  const [aiPrompt, setAiPrompt] = useState(null); // {prompt, tips, usefulWords, targetWords}
  const [promptOptions, setPromptOptions] = useState({ topic: '', level: 'intermediate' });
  const [generating, setGenerating] = useState(false);
  const [promptError, setPromptError] = useState('');

  const root = useRef(null);
  const feedbackRef = useRef(null);
  const promptRef = useRef(null);
  const reviewRef = useRef(null);
  const firstPrompt = useRef(true);
  const wasUnlocked = useRef(false);

  const prompt = aiPrompt?.prompt ?? prompts[promptIndex % prompts.length];
  const text = blocksToPlainText(blocks);
  const wordCount = countWords(text);
  const unlocked = wordCount >= MIN_WORDS;
  const progress = Math.min(100, Math.round((wordCount / MIN_WORDS) * 100));
  const focusing = focusMode && !submitted;

  /* ── prompts come from the server (the built-in list is the fallback); check whether AI is on ── */
  useEffect(() => {
    api.prompts().then((list) => list.length && setPrompts(list)).catch(() => {});
    api.health().then((h) => setAiReady(Boolean(h.ai?.prompts))).catch(() => {});
  }, []);

  const nextListPrompt = () => {
    setAiPrompt(null);
    setPromptError('');
    setPromptIndex((i) => (i + 1) % prompts.length);
  };

  const generatePrompt = async () => {
    if (generating) return;
    setGenerating(true);
    setPromptError('');
    try {
      const out = await api.generatePrompt({
        level: promptOptions.level,
        ...(promptOptions.topic ? { topic: promptOptions.topic.toLowerCase() } : {}),
      });
      if (out.source === 'fallback') setPromptError('The AI is busy right now, so here is a prompt from the list.');
      setAiPrompt(out);
      setPromptIndex((i) => i + 1); // replays the prompt swap motion
    } catch (err) {
      setPromptError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  /* ── page intro ── */
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-anim="word"]', { yPercent: 115, duration: 0.9, stagger: 0.08 })
        .from('[data-anim="fade"]', { opacity: 0, y: 20, duration: 0.7, stagger: 0.1 }, 0.35)
        .from('[data-anim="rise"]', { opacity: 0, y: 40, duration: 0.9, stagger: 0.15, clearProps: 'opacity,transform' }, 0.5);
    }, root);
    return () => mm.revert();
  }, []);

  /* ── feedback arrives with motion ── */
  useLayoutEffect(() => {
    if (!submitted) return undefined;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from('[data-anim="submitted"]', { opacity: 0, y: 24, duration: 0.7, ease: 'power3.out' });
      gsap.from('[data-anim="feedback"]', { opacity: 0, x: 60, duration: 0.9, ease: 'power3.out' });
      gsap.from('[data-anim="submitted"] rt', {
        opacity: 0,
        y: -8,
        duration: 0.45,
        stagger: 0.14,
        delay: 0.6,
        ease: 'back.out(2)',
        clearProps: 'opacity,transform',
      });
      gsap.from('[data-anim="fb-item"]', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.09,
        delay: 0.3,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }, root);
    return () => mm.revert();
  }, [submitted]);

  /* ── prompt text swaps with a little motion ── */
  useEffect(() => {
    if (firstPrompt.current) {
      firstPrompt.current = false;
      return;
    }
    if (!promptRef.current || !window.matchMedia(MOTION_OK).matches) return;
    gsap.fromTo(promptRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
  }, [promptIndex]);

  /* ── the review button pops when it unlocks ── */
  useEffect(() => {
    if (unlocked && !wasUnlocked.current && reviewRef.current && window.matchMedia(MOTION_OK).matches) {
      gsap.fromTo(reviewRef.current, { scale: 1 }, { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out' });
    }
    wasUnlocked.current = unlocked;
  }, [unlocked]);

  /* ── Esc leaves focus mode (unless the slash menu already used it) ── */
  useEffect(() => {
    if (!focusMode) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) setFocusMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusMode]);

  // Scroll feedback into view on mobile after submission
  useEffect(() => {
    if (submitted && feedbackRef.current) {
      feedbackRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      feedbackRef.current.focus({ preventScroll: true });
    }
  }, [submitted]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pending) return;
    if (wordCount < MIN_WORDS) {
      setError(`Please write at least ${MIN_WORDS} words before reviewing. You have ${wordCount} so far.`);
      return;
    }
    setError('');
    setPending(true);
    try {
      const session = await api.submitWriting(prompt, text, blocks);
      setFeedback(session.feedback);
      setSessionId(session.id);
      setSelected(null);
      setView('marked');
      setFocusMode(false);
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  };

  const handleNewSession = () => {
    setBlocks(createInitialBlocks());
    setSubmitted(false);
    setFeedback(null);
    setSessionId(null);
    setSelected(null);
    setError('');
    setFocusMode(false);
    setAiPrompt(null);
    setPromptError('');
    setPromptIndex((i) => (i + 1) % prompts.length);
  };

  const handleEditorChange = (next) => {
    setBlocks(next);
    setError('');
  };

  return (
    <div className={[styles.page, focusing ? styles.pageFocus : ''].filter(Boolean).join(' ')} ref={root}>
      <div className={['container', styles.inner].join(' ')}>

        {/* ── Page header ── */}
        <div className={styles.pageHeader}>
          <div className={styles.headerText}>
            <h1 className={styles.pageTitle}>
              <Words text="Writing workspace" />
            </h1>
            <p className={styles.pageSub} data-anim="fade">
              Take your time. Write freely, there&apos;s no perfect first draft.
            </p>
            <p className={styles.prototypeNote} data-anim="fade">
              Write at least {MIN_WORDS} words, then review to get feedback on your writing.
            </p>
          </div>
          {submitted && (
            <Button variant="secondary" onClick={handleNewSession}>
              New session
            </Button>
          )}
        </div>

        <div className={[styles.layout, submitted ? styles.layoutSplit : ''].join(' ')}>
          {/* ── Writing area ── */}
          <div className={styles.editorCol}>
            {/* Prompt */}
            <Card variant="accent" className={styles.promptCard} data-anim="rise">
              <p className={styles.promptLabel}>Today&apos;s prompt</p>
              <p className={styles.promptText} ref={promptRef}>{prompt}</p>
              {!submitted && aiPrompt && (aiPrompt.tips?.length > 0 || aiPrompt.usefulWords?.length > 0) && (
                <div className={styles.promptExtras}>
                  {aiPrompt.usefulWords?.length > 0 && (
                    <p className={styles.usefulWords}>
                      <span className={styles.extrasLabel}>Useful words:</span>{' '}
                      {aiPrompt.usefulWords.map((w) => (
                        <span key={w} className={styles.chip}>
                          {w}
                        </span>
                      ))}
                    </p>
                  )}
                  {aiPrompt.tips?.length > 0 && (
                    <ul className={styles.tips}>
                      {aiPrompt.tips.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}
                  {aiPrompt.targetWords && (
                    <p className={styles.extrasLabel}>Aim for about {aiPrompt.targetWords} words.</p>
                  )}
                </div>
              )}

              {!submitted && (
                <div className={styles.promptTools}>
                  {aiReady && (
                    <div className={styles.generator}>
                      <label className="sr-only" htmlFor="prompt-topic">Topic</label>
                      <select
                        id="prompt-topic"
                        className={styles.select}
                        value={promptOptions.topic}
                        onChange={(e) => setPromptOptions((o) => ({ ...o, topic: e.target.value }))}
                      >
                        <option value="">Any topic</option>
                        {TOPICS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <label className="sr-only" htmlFor="prompt-level">Level</label>
                      <select
                        id="prompt-level"
                        className={styles.select}
                        value={promptOptions.level}
                        onChange={(e) => setPromptOptions((o) => ({ ...o, level: e.target.value }))}
                      >
                        {LEVELS.map((l) => (
                          <option key={l.id} value={l.id}>{l.label}</option>
                        ))}
                      </select>
                      <button type="button" className={styles.generateBtn} onClick={generatePrompt} disabled={generating}>
                        {generating ? 'Writing a prompt…' : 'New prompt from AI'}
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    className={styles.changePrompt}
                    onClick={nextListPrompt}
                    aria-label="Show the next prompt from the list"
                  >
                    Next prompt from the list
                  </button>
                </div>
              )}
              {promptError && <p className={styles.promptError} role="status">{promptError}</p>}
            </Card>

            {/* Editor */}
            {!submitted ? (
              <form onSubmit={handleSubmit} className={styles.editorForm} data-anim="rise" noValidate>
                <div className={styles.editorTools}>
                  <button
                    type="button"
                    className={styles.focusBtn}
                    aria-pressed={focusMode}
                    onClick={() => setFocusMode((v) => !v)}
                  >
                    {focusMode ? 'Exit focus mode' : 'Focus mode'}
                  </button>
                </div>

                <SlashEditor
                  id="writing-area"
                  label="Your writing"
                  value={blocks}
                  onChange={handleEditorChange}
                  placeholder="Start writing here… There's no wrong answer."
                  error={error}
                  minHeight={focusing ? 'calc(100vh - 17rem)' : 'clamp(26rem, 58vh, 44rem)'}
                  fontSize={focusing ? '1.3rem' : '1.1rem'}
                />

                <div className={styles.editorFooter}>
                  <div className={styles.countBlock}>
                    <div
                      id="word-count-status"
                      className={[
                        styles.wordCount,
                        unlocked ? styles.wordCountOk : '',
                      ].join(' ')}
                      aria-live="polite"
                      aria-atomic="true"
                      aria-label={`Word count: ${wordCount} ${wordCount === 1 ? 'word' : 'words'}`}
                    >
                      <span aria-hidden="true">
                        {wordCount} {wordCount === 1 ? 'word' : 'words'}
                        {wordCount > 0 && !unlocked && (
                          <span className={styles.wordCountHint}>
                            {' '}({MIN_WORDS - wordCount} more to unlock review)
                          </span>
                        )}
                      </span>
                      {/* Screen-reader-only text that updates on change */}
                      <span className="sr-only">
                        {wordCount} {wordCount === 1 ? 'word' : 'words'} written.
                        {!unlocked
                          ? ` Write ${MIN_WORDS - wordCount} more to unlock review.`
                          : ' You can submit for review.'}
                      </span>
                    </div>
                    <div className={styles.meter} aria-hidden="true">
                      <span
                        className={[styles.meterFill, unlocked ? styles.meterDone : ''].join(' ')}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <span className={styles.reviewWrap} ref={reviewRef}>
                    <Button
                      type="submit"
                      disabled={!unlocked || pending}
                      size="lg"
                      aria-describedby={!unlocked ? 'word-count-status' : undefined}
                    >
                      {pending ? 'Reviewing…' : 'Review my writing'}
                    </Button>
                  </span>
                </div>
              </form>
            ) : (
              /* Submitted: their writing, marked up by the teacher */
              <div className={styles.submittedText} data-anim="submitted">
                <div className={styles.viewTabs} role="tablist" aria-label="How to show your writing">
                  {[
                    { id: 'marked', label: `Marked up (${feedback?.corrections?.length ?? 0})` },
                    ...(feedback?.improvedVersion ? [{ id: 'improved', label: 'Improved version' }] : []),
                    { id: 'original', label: 'As you wrote it' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={view === t.id}
                      className={styles.viewTab}
                      onClick={() => setView(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                  <span className={styles.viewCount}>{wordCount} words</span>
                </div>
                <div className={styles.textDisplay} role="tabpanel">
                  {view === 'marked' && (
                    <MarkedText
                      text={text}
                      corrections={feedback?.corrections || []}
                      selected={selected}
                      onSelect={setSelected}
                    />
                  )}
                  {view === 'improved' && <div className={styles.improved}>{feedback.improvedVersion}</div>}
                  {view === 'original' && <SlashEditor readOnly value={blocks} />}
                </div>
                {view === 'improved' && (
                  <p className={styles.improvedNote}>
                    Compare this with your text. Copying it won&apos;t help you learn, so notice the changes.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ── Feedback panel ── */}
          {submitted && feedback && (
            <aside
              className={styles.feedbackCol}
              aria-labelledby="feedback-heading"
              ref={feedbackRef}
              tabIndex={-1}
              data-anim="feedback"
            >
              <FeedbackPanel
                feedback={feedback}
                sessionId={sessionId}
                coachAvailable={aiReady}
                selected={selected}
                onSelect={setSelected}
                onNewSession={handleNewSession}
                onNavigate={onNavigate}
              />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}