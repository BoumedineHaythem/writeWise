import React, { useEffect, useRef, useState } from 'react';
import Button from '../components/Button';
import Corvo from '../components/Corvo';
import { api } from '../api/client';
import { LEVELS, GOALS, firstPrompts } from '../data/onboarding';
import styles from './OnboardingPage.module.css';

const LOOP = [
  { title: 'You write', body: 'Answer a short prompt in your own words.' },
  { title: 'Scrivo marks it', body: 'Every mistake is marked like a teacher’s pen, with the rule.' },
  { title: 'You fix it', body: 'Try the fixes yourself first. Then compare.' },
  { title: 'You practise', body: 'Your mistakes come back as short practice, spaced over days.' },
];

const STEP_CORVO = ['wave', 'thinking', 'pointing'];

const GoalIcon = ({ name }) => {
  const paths = {
    book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20',
    briefcase: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    spark: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z',
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
};

/**
 * Three short welcome screens after sign-up:
 * 1. what Scrivo does (write → mark → fix → practise),
 * 2. level and goal,
 * 3. the first prompt, chosen for that level and goal.
 * `onDone(user, prompt?)` is called when they finish or skip; with a prompt, writing starts right away.
 */
export default function OnboardingPage({ userName, onDone }) {
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState('intermediate');
  const [goal, setGoal] = useState('confidence');
  const [promptIndex, setPromptIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const headingRef = useRef(null);

  const prompts = firstPrompts(goal, level);
  const prompt = prompts[promptIndex % prompts.length];

  // move focus to each new screen's heading for keyboard and screen-reader users
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const finish = async (withPrompt) => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      // keep their level and goal once they have seen that screen, even if they skip the rest
      const user = await api.updateMe(step >= 1 ? { level, goal, onboarded: true } : { onboarded: true });
      onDone(user, withPrompt ? { prompt, level } : null);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.top}>
          <ol className={styles.dots} aria-label={`Step ${step + 1} of 3`}>
            {[0, 1, 2].map((i) => (
              <li key={i} className={i < step ? styles.dotDone : i === step ? styles.dotOn : ''} aria-hidden="true" />
            ))}
          </ol>
          <button type="button" className={styles.skip} onClick={() => finish(false)} disabled={saving}>
            Skip for now
          </button>
        </div>

        <div className={styles.corvo}>
          <Corvo state={STEP_CORVO[step]} then={step === 0 ? 'idle' : undefined} size={120} follow hop />
        </div>

        {/* ── 1. What Scrivo does ── */}
        {step === 0 && (
          <section className={styles.step} key="s0" aria-labelledby="ob-h0">
            <h1 id="ob-h0" className={styles.title} tabIndex={-1} ref={headingRef}>
              Welcome{userName ? `, ${userName}` : ''}! I’m Corvo.
            </h1>
            <p className={styles.lede}>Scrivo is your own writing teacher. It never writes for you. Here is how it works:</p>
            <ol className={styles.loop}>
              {LOOP.map((s, i) => (
                <li key={s.title} style={{ '--i': i }}>
                  <span className={styles.loopNum} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <strong>{s.title}</strong>
                    <span className={styles.loopBody}>{s.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className={styles.actions}>
              <Button size="lg" onClick={() => setStep(1)}>
                Let’s start
              </Button>
            </div>
          </section>
        )}

        {/* ── 2. Level and goal ── */}
        {step === 1 && (
          <section className={styles.step} key="s1" aria-labelledby="ob-h1">
            <h1 id="ob-h1" className={styles.title} tabIndex={-1} ref={headingRef}>
              Tell me about you
            </h1>
            <p className={styles.lede}>So your prompts fit you. You can change this later.</p>

            <fieldset className={styles.group}>
              <legend className={styles.legend}>How well do you write in English?</legend>
              <div className={styles.options}>
                {LEVELS.map((l) => (
                  <label key={l.id} className={[styles.option, level === l.id ? styles.optionOn : ''].join(' ')}>
                    <input type="radio" name="level" value={l.id} checked={level === l.id} onChange={() => setLevel(l.id)} />
                    <span className={styles.optionTitle}>
                      {l.label} <span className={styles.cefr}>{l.cefr}</span>
                    </span>
                    <span className={styles.optionDesc}>{l.desc}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className={styles.group}>
              <legend className={styles.legend}>What are you writing for?</legend>
              <div className={[styles.options, styles.goals].join(' ')}>
                {GOALS.map((g) => (
                  <label key={g.id} className={[styles.option, goal === g.id ? styles.optionOn : ''].join(' ')}>
                    <input
                      type="radio"
                      name="goal"
                      value={g.id}
                      checked={goal === g.id}
                      onChange={() => {
                        setGoal(g.id);
                        setPromptIndex(0);
                      }}
                    />
                    <span className={styles.goalIcon}>
                      <GoalIcon name={g.icon} />
                    </span>
                    <span className={styles.optionTitle}>{g.label}</span>
                    <span className={styles.optionDesc}>{g.desc}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className={styles.actions}>
              <Button size="lg" onClick={() => setStep(2)}>
                Continue
              </Button>
              <Button variant="ghost" onClick={() => setStep(0)}>
                Back
              </Button>
            </div>
          </section>
        )}

        {/* ── 3. First prompt ── */}
        {step === 2 && (
          <section className={styles.step} key="s2" aria-labelledby="ob-h2">
            <h1 id="ob-h2" className={styles.title} tabIndex={-1} ref={headingRef}>
              Your first piece
            </h1>
            <p className={styles.lede}>About 10 minutes. Mistakes are welcome: they show us what to practise.</p>
            <div className={styles.paper}>
              <p className={styles.paperLabel}>Prompt</p>
              <p className={styles.paperPrompt} aria-live="polite">
                {prompt}
              </p>
            </div>
            <button type="button" className={styles.another} onClick={() => setPromptIndex((i) => i + 1)}>
              Show me another prompt
            </button>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <div className={styles.actions}>
              <Button size="lg" onClick={() => finish(true)} disabled={saving}>
                {saving ? 'Getting your page ready…' : 'Start writing'}
              </Button>
              <Button variant="ghost" onClick={() => setStep(1)} disabled={saving}>
                Back
              </Button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
