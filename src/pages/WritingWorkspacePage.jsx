import React, { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react';
import gsap from 'gsap';
import Button from '../components/Button';
import SlashEditor, { createInitialBlocks, blocksToPlainText } from '../components/SlashEditor';
import SubmittedWriting from '../components/SubmittedWriting';
import FeedbackPanel from '../components/FeedbackPanel';
import ReviseStep from '../components/ReviseStep';
import PlanBox from '../components/PlanBox';
import LearningLoop from '../components/LearningLoop';
import Corvo from '../components/Corvo';
import SelfCheck from '../components/lesson/SelfCheck';
import { getCourse, getLesson } from '../data/learningData';
import { storyStartBlocks } from '../utils/storyBlocks';
import ModelAnswer from '../components/ModelAnswer';
import { modelTypeFor, MODEL_TYPES } from '../data/modelAnswers';
import { topCorrectionIndices } from '../utils/corrections';
import { mockWritingPrompts } from '../data/mockData';
import { api } from '../api/client';
import styles from './WritingWorkspacePage.module.css';

const MOTION_OK = '(prefers-reduced-motion: no-preference)';
const MIN_WORDS = 20;
const DEFAULT_TARGET = 120;
const DRAFT_KEY = 'ww-draft'; // free writing; a lesson's draft is kept apart under ww-draft:<course>/<lesson>
const draftKey = (lessonRef) => (lessonRef ? `${DRAFT_KEY}:${lessonRef.courseId}/${lessonRef.lessonId}` : DRAFT_KEY);

const TOPICS = ['Everyday life', 'Travel', 'Work and study', 'Stories', 'Opinions', 'Emails', 'Food', 'Nature', 'Technology'];
const LEVELS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

function countWords(text) {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function loadDraft(key) {
  try {
    const d = JSON.parse(window.localStorage.getItem(key));
    if (!d || !Array.isArray(d.blocks) || !d.blocks.every((b) => b && typeof b.text === 'string' && b.id)) return null;
    return countWords(blocksToPlainText(d.blocks)) > 0 ? d : null;
  } catch {
    return null;
  }
}

function saveDraft(key, draft) {
  try {
    if (draft) window.localStorage.setItem(key, JSON.stringify(draft));
    else window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable: drafts just aren't kept */
  }
}

/** Does the text use this word or phrase? Whole words only, any capitalisation. */
function uses(text, phrase) {
  const p = phrase.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return p ? new RegExp(`(^|[^a-z'])${p}`, 'i').test(text) : false;
}

/** A lesson's Write task in the shape the editor uses for a generated prompt. */
const lessonPrompt = (lesson) =>
  lesson
    ? { prompt: lesson.write.prompt, tips: lesson.write.tips || [], usefulWords: lesson.write.usefulWords || [], targetWords: lesson.write.targetWords }
    : null;

/**
 * The Write page. With `lessonRef` ({ courseId, lessonId }) it opens a lesson's Write task:
 * the lesson prompt, target length and tips, a self-check to tick before feedback,
 * and feedback that starts with the lesson's target skill.
 */
export default function WritingWorkspacePage({ onNavigate, lessonRef = null, startPrompt = null, userLevel = null }) {
  const lesson = lessonRef ? getLesson(lessonRef.courseId, lessonRef.lessonId) : null;
  const lessonLink = lesson ? { courseId: lessonRef.courseId, lessonId: lesson.id } : null;
  const key = draftKey(lessonLink);
  const checklist = lesson?.write.checklist ?? [];

  // Restore an unfinished draft, if there is one.
  const [initialDraft] = useState(() => loadDraft(key));
  const [blocks, setBlocks] = useState(() => initialDraft?.blocks ?? createInitialBlocks());
  const [prompts, setPrompts] = useState(mockWritingPrompts);
  const [promptIndex, setPromptIndex] = useState(0);
  // {prompt, tips, usefulWords, targetWords}: from the AI, or the lesson's task
  const [aiPrompt, setAiPrompt] = useState(() => (lesson ? lessonPrompt(lesson) : initialDraft?.aiPrompt ?? null));
  const [checked, setChecked] = useState(() => checklist.map((_, i) => Boolean(initialDraft?.checked?.[i])));
  // a prompt chosen during onboarding wins over an old draft's prompt
  const [customPrompt, setCustomPrompt] = useState(() => (lesson ? null : startPrompt ?? initialDraft?.prompt ?? null));
  const [restored, setRestored] = useState(Boolean(initialDraft));
  const [elapsed, setElapsed] = useState(() => initialDraft?.elapsed ?? 0);
  const [plan, setPlan] = useState(() => initialDraft?.plan ?? null);
  const [modelOpen, setModelOpen] = useState(false);
  // the timer is hidden by default so writing feels less like a test
  const [showTimer, setShowTimer] = useState(false);

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [pending, setPending] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showAll, setShowAll] = useState(false); // all corrections, or only the top ones
  const [revision, setRevision] = useState(null); // the learner's own fixes, once saved
  const [revising, setRevising] = useState(false);
  const [revealed, setRevealed] = useState(false); // answers for spelling/punctuation/word choice
  const [challenged, setChallenged] = useState([]); // corrections the learner flagged as wrong
  const [aiReady, setAiReady] = useState(false);
  const [promptOptions, setPromptOptions] = useState({ topic: '', level: userLevel || 'intermediate' });
  const [generating, setGenerating] = useState(false);
  const [promptError, setPromptError] = useState('');
  // story lessons (write.startFrom): the editor starts with the learner's earlier pieces or draft
  const startFrom = lesson?.write.startFrom ?? null;
  const [prefill, setPrefill] = useState(startFrom && !initialDraft ? 'loading' : null); // 'loading' | 'done' | 'empty' | 'error'
  const [prefillRun, setPrefillRun] = useState(0);

  const root = useRef(null);
  const feedbackRef = useRef(null);

  const prompt = customPrompt ?? aiPrompt?.prompt ?? prompts[promptIndex % prompts.length];
  const text = blocksToPlainText(blocks);
  const wordCount = countWords(text);
  const unlocked = wordCount >= MIN_WORDS;
  const checkedAll = checked.every(Boolean); // the lesson self-check (always true without a lesson)
  const canSubmit = unlocked && checkedAll;
  const target = Math.max(MIN_WORDS, aiPrompt?.targetWords || DEFAULT_TARGET);
  const usefulWords = useMemo(
    () => (aiPrompt?.usefulWords || []).map((w) => ({ word: w, used: uses(text, w) })),
    [aiPrompt, text]
  );
  const focusing = focusMode && !submitted;

  /* ── prompts come from the server (the built-in list is the fallback); check whether AI is on ── */
  useEffect(() => {
    api.prompts().then((list) => list.length && setPrompts(list)).catch(() => {});
    api.health().then((h) => setAiReady(Boolean(h.ai?.prompts))).catch(() => {});
  }, []);

  /* ── story lessons: start from the pieces written so far (lesson 6) or the latest draft (lesson 7) ── */
  useEffect(() => {
    if (!startFrom || prefill !== 'loading') return undefined;
    let alive = true;
    api
      .story(lessonLink.courseId)
      .then((s) => {
        if (!alive) return;
        const start = storyStartBlocks(startFrom, s.pieces);
        if (!start.length) {
          setPrefill('empty');
          return;
        }
        // never replace something the learner has already typed
        setBlocks((cur) => (countWords(blocksToPlainText(cur)) === 0 ? start : cur));
        setPrefill('done');
      })
      .catch(() => alive && setPrefill('error'));
    return () => {
      alive = false;
    };
  }, [startFrom, prefill, prefillRun]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── keep the draft safe while writing ── */
  useEffect(() => {
    if (submitted) return undefined;
    const t = setTimeout(() => {
      saveDraft(key, wordCount > 0 ? { blocks, prompt, aiPrompt, plan, elapsed, checked, savedAt: Date.now() } : null);
    }, 400);
    return () => clearTimeout(t);
  }, [key, blocks, prompt, aiPrompt, plan, elapsed, checked, wordCount, submitted]);

  /* ── writing timer: runs once you have started, while the tab is visible ── */
  useEffect(() => {
    if (submitted || wordCount === 0) return undefined;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') setElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [submitted, wordCount === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── one moment of motion: the corrections are written onto the page ── */
  useLayoutEffect(() => {
    if (!submitted) return undefined;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from('[data-anim="feedback"]', { opacity: 0, y: 24, duration: 0.7, ease: 'power3.out' });
      gsap.from('[data-anim="submitted"] rt', {
        opacity: 0,
        y: -8,
        duration: 0.45,
        stagger: 0.14,
        delay: 0.3,
        ease: 'back.out(2)',
        clearProps: 'opacity,transform',
      });
    }, root);
    return () => mm.revert();
  }, [submitted]);

  /* ── Esc leaves focus mode (unless the slash menu already used it) ── */
  useEffect(() => {
    if (!focusMode) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) setFocusMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusMode]);

  useEffect(() => {
    if (submitted) window.scrollTo({ top: 0, behavior: window.matchMedia(MOTION_OK).matches ? 'smooth' : 'auto' });
  }, [submitted]);

  const nextListPrompt = () => {
    setAiPrompt(null);
    setCustomPrompt(null);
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
      setCustomPrompt(null);
      setAiPrompt(out);
    } catch (err) {
      setPromptError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pending) return;
    if (!unlocked) {
      setError(`Write at least ${MIN_WORDS} words first. You have ${wordCount} so far.`);
      return;
    }
    if (!checkedAll) {
      setError('Tick every item in the checklist first. Check your writing against each one.');
      return;
    }
    setError('');
    setPending(true);
    try {
      const session = await api.submitWriting(prompt, text, blocks, plan || undefined, lessonLink || undefined);
      setFeedback(session.feedback);
      setSessionId(session.id);
      setRevision(null);
      setRevising(false);
      setRevealed(false);
      setChallenged([]);
      setSelected(null);
      setShowAll(false);
      setFocusMode(false);
      setSubmitted(true);
      saveDraft(key, null);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  };

  const startFresh = () => {
    setBlocks(createInitialBlocks());
    setSubmitted(false);
    setFeedback(null);
    setSessionId(null);
    setSelected(null);
    setError('');
    setFocusMode(false);
    setAiPrompt(lessonPrompt(lesson));
    setCustomPrompt(null);
    setPromptError('');
    setRestored(false);
    setElapsed(0);
    setPlan(null);
    setChecked(checklist.map(() => false));
    saveDraft(key, null);
    if (startFrom) {
      // a story lesson starts again from the learner's pieces or draft
      setPrefill('loading');
      setPrefillRun((n) => n + 1);
    }
  };

  const handleNewSession = () => {
    if (lesson) {
      onNavigate('workspace'); // leave the lesson for free writing
      return;
    }
    startFresh();
    setPromptIndex((i) => (i + 1) % prompts.length);
  };

  const backToLesson = () => onNavigate('course', lessonLink); // open the course at this lesson

  const handleEditorChange = (next) => {
    setBlocks(next);
    setError('');
  };

  /* ───────────── After submitting: marked page + feedback ───────────── */
  if (submitted && feedback) {
    return (
      <div className={styles.page} ref={root}>
        <div className={['container', styles.inner].join(' ')}>
          <LearningLoop current={revising ? 'fix' : revision ? 'compare' : 'mark'} />
          <p className="sr-only" role="status">
            Marking complete: {(feedback.corrections || []).length}{' '}
            {(feedback.corrections || []).length === 1 ? 'correction' : 'corrections'}.
          </p>
          <header className={styles.resultHeader}>
            <div>
              <p className={styles.kicker}>{lesson ? `Lesson: ${lesson.title}` : 'Your writing, marked'}</p>
              <h1 className={styles.resultPrompt}>{prompt}</h1>
            </div>
            <div className={styles.resultActions}>
              {lesson && <Button onClick={backToLesson}>Back to the lesson</Button>}
              <Button variant="secondary" onClick={handleNewSession}>
                Write something new
              </Button>
            </div>
          </header>
          <div className={styles.resultGrid}>
            {revising ? (
              <ReviseStep
                sessionId={sessionId}
                text={text}
                feedback={feedback}
                scope={(showAll ? (feedback.corrections || []).map((_, i) => i) : topCorrectionIndices(feedback)).filter((i) => !challenged.includes(i))}
                onDone={(s) => {
                  setRevision(s.revision);
                  setRevealed(true);
                  setRevising(false);
                  window.scrollTo({ top: 0 });
                }}
                onCancel={() => setRevising(false)}
              />
            ) : (
              <SubmittedWriting
                text={text}
                blocks={blocks}
                feedback={feedback}
                wordCount={wordCount}
                selected={selected}
                onSelect={setSelected}
                showAll={showAll}
                revision={revision}
                revealed={revealed || Boolean(revision)}
                onRevise={() => setRevising(true)}
              />
            )}
            <aside className={styles.feedbackCol} aria-labelledby="feedback-heading" ref={feedbackRef} data-anim="feedback">
              <FeedbackPanel
                feedback={feedback}
                sessionId={sessionId}
                coachAvailable={aiReady}
                selected={selected}
                onSelect={setSelected}
                showAll={showAll}
                onShowAll={setShowAll}
                revealed={revealed || Boolean(revision)}
                onReveal={() => setRevealed(true)}
                challenged={challenged}
                onChallenge={(i, on) =>
                  api
                    .challengeCorrection(sessionId, i, on)
                    .then((s) => setChallenged(s.challenged))
                    .catch(() => {})
                }
                onNewSession={handleNewSession}
                onNavigate={onNavigate}
              />
            </aside>
          </div>
        </div>
      </div>
    );
  }

  /* ───────────── Writing ───────────── */
  const progressPct = Math.min(100, Math.round((wordCount / target) * 100));
  const minPct = Math.round((MIN_WORDS / target) * 100);

  return (
    <div className={[styles.page, focusing ? styles.pageFocus : ''].filter(Boolean).join(' ')} ref={root}>
      <div className={['container', styles.inner].join(' ')}>
        {!focusing && <LearningLoop current={wordCount > 0 ? 'write' : 'plan'} />}
        {!focusing && (
          <header className={styles.header}>
            {lesson && (
              <button type="button" className={styles.backLink} onClick={backToLesson}>
                Back to {getCourse(lessonLink.courseId).title}
              </button>
            )}
            <h1 className={styles.title}>{lesson ? lesson.title : 'Write'}</h1>
            <p className={styles.sub}>
              {lesson ? (
                <>
                  Practise the lesson skill: <strong>{lesson.targetSkill.label.toLowerCase()}</strong>. The coach will comment on it
                  first.
                </>
              ) : (
                'Write freely. Mistakes are fine: they become your next lesson.'
              )}
            </p>
          </header>
        )}

        {restored && !focusing && (
          <div className={styles.restored} role="status">
            <span>We kept your unfinished draft.</span>
            <button type="button" onClick={startFresh}>
              Start fresh instead
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className={styles.writeGrid}>
          {/* ── The sheet: prompt + editor ── */}
          <section className={styles.sheet} aria-label="Your writing">
            <p className={styles.promptLabel}>{lesson ? 'Lesson task' : 'Prompt'}</p>
            <p className={styles.prompt} aria-live="polite">
              {prompt}
            </p>
            <PlanBox key={prompt} prompt={prompt} plan={plan} onChange={setPlan} aiReady={aiReady} />
            {startFrom && prefill && (
              <p className={styles.prefillNote} role="status">
                {prefill === 'loading' && 'Loading your story…'}
                {prefill === 'done' &&
                  (startFrom === 'pieces'
                    ? 'Your pieces from the earlier lessons are in the editor below, with your plan at the top.'
                    : 'Your latest draft is in the editor below.')}
                {prefill === 'empty' &&
                  (startFrom === 'pieces'
                    ? 'No pieces yet. Write the earlier lessons first, or start your draft from scratch here.'
                    : 'No draft yet. Write lesson 6 first, or paste your story here.')}
                {prefill === 'error' && 'Your story could not be loaded. You can still write here.'}{' '}
                <button type="button" onClick={() => onNavigate('story', lessonLink.courseId)}>
                  Open My story
                </button>
              </p>
            )}
            <div className={styles.editor}>
              <SlashEditor
                id="writing-area"
                label="Your writing"
                value={blocks}
                onChange={handleEditorChange}
                placeholder="Start writing here. Mistakes are welcome — they show us what to practise."
                bare
                error={error}
                minHeight={focusing ? 'calc(100vh - 20rem)' : 'clamp(20rem, 50vh, 36rem)'}
                fontSize={focusing ? '1.3rem' : '1.15rem'}
              />
            </div>

            {lesson && !focusing && (
              <div className={styles.selfCheck}>
                <SelfCheck items={checklist} checked={checked} onChange={setChecked} />
              </div>
            )}

            <div className={styles.sheetFooter}>
              <p id="word-count-status" className={styles.count} aria-live="polite">
                <strong>{wordCount}</strong> {wordCount === 1 ? 'word' : 'words'}
                {!unlocked && wordCount > 0 && <span> · {MIN_WORDS - wordCount} more before marking</span>}
                {unlocked && !checkedAll && <span> · tick the checklist to mark it</span>}
                {canSubmit && (
                  <span className={styles.ready}>
                    <span aria-hidden="true">✓</span> Ready to mark!
                  </span>
                )}
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={!canSubmit || pending}
                aria-describedby={!canSubmit ? 'word-count-status' : undefined}
              >
                {pending ? 'Marking…' : 'Mark my writing'}
              </Button>
            </div>

            <p className={styles.privacyNote}>
              Your text is sent to an AI to be marked, so leave out personal details like full names, addresses and phone
              numbers.{' '}
              <button type="button" onClick={() => onNavigate('privacy')}>
                Why?
              </button>
            </p>

            {pending && (
              <div className={styles.marking} role="status">
                <Corvo state="thinking" size={110} />
                <p>Your teacher is reading…</p>
                <p className={styles.markingSub}>This usually takes a few seconds.</p>
              </div>
            )}
          </section>

          {/* ── Helpers ── */}
          {!focusing && (
            <aside className={styles.rail} aria-label="Writing helpers">
              <section className={styles.railBlock}>
                <h2 className={styles.railTitle}>Length</h2>
                <div className={styles.meter} aria-hidden="true">
                  <span
                    className={[styles.meterFill, wordCount >= target ? styles.meterDone : ''].join(' ')}
                    style={{ width: `${progressPct}%` }}
                  />
                  <span className={styles.meterMin} style={{ left: `${minPct}%` }} title={`${MIN_WORDS} words needed for feedback`} />
                </div>
                <p className={styles.railText}>
                  {wordCount} of about {target} words
                  {wordCount >= target && ', target reached'}
                </p>
                {showTimer && (
                  <p className={styles.railMuted}>
                    Time writing: <span className={styles.timer}>{formatTime(elapsed)}</span>
                  </p>
                )}
                <button type="button" className={styles.textBtn} aria-pressed={showTimer} onClick={() => setShowTimer((v) => !v)}>
                  {showTimer ? 'Hide timer' : 'Show timer'}
                </button>
              </section>

              {usefulWords.length > 0 && (
                <section className={styles.railBlock}>
                  <h2 className={styles.railTitle}>Try to use</h2>
                  <ul className={styles.useful}>
                    {usefulWords.map((w) => (
                      <li key={w.word} className={w.used ? styles.usedWord : ''}>
                        <span className={styles.tick} aria-hidden="true" />
                        {w.word}
                        <span className="sr-only">{w.used ? ' (used)' : ' (not used yet)'}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {aiPrompt?.tips?.length > 0 && (
                <section className={styles.railBlock}>
                  <h2 className={styles.railTitle}>Tips</h2>
                  <ul className={styles.tips}>
                    {aiPrompt.tips.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </section>
              )}

              {lesson ? (
                <section className={styles.railBlock}>
                  <h2 className={styles.railTitle}>This lesson</h2>
                  <p className={styles.railMuted}>Look back at the lesson&apos;s model text and notes before you write.</p>
                  <button type="button" className={styles.textBtn} onClick={backToLesson}>
                    Back to the lesson
                  </button>
                  {getCourse(lessonLink.courseId).story && (
                    <button type="button" className={styles.textBtn} onClick={() => onNavigate('story', lessonLink.courseId)}>
                      My story so far
                    </button>
                  )}
                  <button type="button" className={styles.textBtn} onClick={() => onNavigate('workspace')}>
                    Free writing instead
                  </button>
                </section>
              ) : (
              <>
              <section className={styles.railBlock}>
                <h2 className={styles.railTitle}>See an example</h2>
                <p className={styles.railMuted}>
                  A short model answer for {MODEL_TYPES[modelTypeFor(prompt)].toLowerCase()}, with notes on how it is built.
                </p>
                <button type="button" className={styles.textBtn} onClick={() => setModelOpen(true)}>
                  See a model answer
                </button>
                <ModelAnswer
                  type={modelTypeFor(prompt)}
                  level={promptOptions.level}
                  open={modelOpen}
                  onClose={() => setModelOpen(false)}
                />
              </section>

              <section className={styles.railBlock}>
                <h2 className={styles.railTitle}>Change the prompt</h2>
                {aiReady && (
                  <div className={styles.generator}>
                    <label htmlFor="prompt-topic" className={styles.fieldLabel}>
                      Topic
                    </label>
                    <select
                      id="prompt-topic"
                      className={styles.select}
                      value={promptOptions.topic}
                      onChange={(e) => setPromptOptions((o) => ({ ...o, topic: e.target.value }))}
                    >
                      <option value="">Any topic</option>
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <label htmlFor="prompt-level" className={styles.fieldLabel}>
                      Level
                    </label>
                    <select
                      id="prompt-level"
                      className={styles.select}
                      value={promptOptions.level}
                      onChange={(e) => setPromptOptions((o) => ({ ...o, level: e.target.value }))}
                    >
                      {LEVELS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                    <button type="button" className={styles.generateBtn} onClick={generatePrompt} disabled={generating}>
                      {generating ? 'Writing a prompt…' : 'Get a new prompt'}
                    </button>
                  </div>
                )}
                <button type="button" className={styles.textBtn} onClick={nextListPrompt}>
                  Next prompt from the list
                </button>
                {promptError && (
                  <p className={styles.railMuted} role="status">
                    {promptError}
                  </p>
                )}
              </section>
              </>
              )}

              <button type="button" className={styles.focusBtn} aria-pressed={focusMode} onClick={() => setFocusMode(true)}>
                Focus mode
              </button>
            </aside>
          )}
        </form>

        {focusing && (
          <button type="button" className={styles.exitFocus} onClick={() => setFocusMode(false)}>
            Exit focus mode <span aria-hidden="true">(Esc)</span>
          </button>
        )}
      </div>
    </div>
  );
}
