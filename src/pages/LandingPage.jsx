import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import Button from '../components/Button';
import MarkedText from '../components/MarkedText';
import Flame from '../components/Flame';
import Corvo from '../components/Corvo';
import styles from './LandingPage.module.css';

const MOTION_OK = '(prefers-reduced-motion: no-preference)';

// The hero shows the product itself: a learner's paragraph, marked the way Scrivo marks it.
const DEMO_PROMPT = 'Write about a summer you remember.';
const DEMO_TEXT =
  'Last summer I visit my grandmother in a small village near the sea. Every morning we was walking to the market, and she teached me the names of all the fishs. I definately want to go back next year.';
const DEMO_CORRECTIONS = [
  { original: 'visit', suggestion: 'visited', type: 'grammar' },
  { original: 'was', suggestion: 'were', type: 'grammar' },
  { original: 'teached', suggestion: 'taught', type: 'grammar' },
  { original: 'fishs', suggestion: 'fish', type: 'grammar' },
  { original: 'definately', suggestion: 'definitely', type: 'spelling' },
];

const STEPS = [
  {
    title: 'Write to a prompt',
    body: 'Pick a topic and your level, and get a short prompt with useful words and tips. Write for ten minutes, or longer if you like.',
  },
  {
    title: 'Get it marked',
    body: 'Every mistake is underlined on your own page with the fix written above it. Each one comes with the rule in one plain sentence, and you try the fixes yourself before you see an improved version.',
  },
  {
    title: 'Practise what you got wrong',
    body: 'Words you misspell become your practice list, quizzed in the sentences you wrote. Get one right on three different days and it’s yours.',
  },
];

// The streak demo: six days written, one rest day, today on fire.
const WEEK = [
  { d: 'Mon', state: 'done' },
  { d: 'Tue', state: 'done' },
  { d: 'Wed', state: 'rest' },
  { d: 'Thu', state: 'done' },
  { d: 'Fri', state: 'done' },
  { d: 'Sat', state: 'done' },
  { d: 'Sun', state: 'today' },
];

// Little tiles that drift around the hero page.
const FLOATERS = [
  { t: 'Aa', cls: 'fA' },
  { t: '✓', cls: 'fB' },
  { t: '?', cls: 'fC' },
  { t: ',', cls: 'fD' },
  { t: 'B2', cls: 'fE' },
];

const ALSO = [
  ['Ask your coach', 'Ask follow-up questions about any piece you wrote, like which mistake to fix first or how to make it more interesting.'],
  ['Short courses', 'Step-by-step lessons on writing from prompts, emails, stories and more, with notes to keep.'],
  ['Words and flashcards', 'Explore words by topic and level, save the ones you like, and review them as flashcards.'],
  ['Progress you can see', 'Your streak, a weekly goal, words written and how each area is improving.'],
];

export default function LandingPage({ onNavigate }) {
  const root = useRef(null);

  // One moment of motion: the teacher's corrections are written onto the page, one by one.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-anim="sheet"]', { opacity: 0, y: 30, rotate: 0, duration: 0.8 })
        .from('[data-anim="sheet"] rt', { opacity: 0, y: -10, duration: 0.45, stagger: 0.28, ease: 'back.out(2)' }, '+=0.15')
        .from('[data-anim="verdict"]', { opacity: 0, scale: 0.85, duration: 0.5, ease: 'back.out(2)' }, '-=0.1');
    }, root);
    return () => mm.revert();
  }, []);

  return (
    <div className={styles.page} ref={root}>
      {/* ── Hero ── */}
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={['container', styles.heroGrid].join(' ')}>
          <div className={styles.heroText}>
            <h1 id="hero-heading" className={styles.title}>
              Write in English. Get it{' '}
              <span className={styles.marked}>
                marked
                <svg className={styles.squiggle} viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M3 8 Q 10.5 2 18 8 T 33 8 T 48 8 T 63 8 T 78 8 T 93 8 T 108 8 T 117 7" />
                </svg>
              </span>{' '}
              like a teacher would.
            </h1>
            <p className={styles.lede}>
              Answer a short prompt, and Scrivo marks every mistake on your own page, explains the rule behind it,
              and turns the words you get wrong into practice.
            </p>
            <div className={styles.ctas}>
              <Button size="lg" onClick={() => onNavigate('signup')}>
                Create a free account
              </Button>
              <Button size="lg" variant="secondary" onClick={() => onNavigate('login')}>
                Log in
              </Button>
            </div>
            <p className={styles.small}>
              Free to use. You only need an email address.
              <br />
              <strong>Scrivo is in beta:</strong> while we test, accounts and writing may be reset.
            </p>
          </div>

          <figure className={styles.sheetWrap}>
            <div className={styles.floaters} aria-hidden="true">
              {FLOATERS.map((f) => (
                <span key={f.cls} className={[styles.floater, styles[f.cls]].join(' ')}>
                  {f.t}
                </span>
              ))}
            </div>
            <div className={styles.perch}>
              <Corvo state="wave" then="idle" holdMs={3400} size={124} follow hop label="Corvo, the Scrivo crow" />
            </div>
            <div className={styles.bob}>
            <div className={styles.sheet} data-anim="sheet">
              <p className={styles.sheetPrompt}>{DEMO_PROMPT}</p>
              <MarkedText text={DEMO_TEXT} corrections={DEMO_CORRECTIONS} interactive={false} />
              <div className={styles.verdict} data-anim="verdict" aria-hidden="true">
                <span className={styles.verdictLevel}>5</span>
                <span className={styles.verdictNote}>fixes. Lovely details!</span>
              </div>
            </div>
            </div>
            <figcaption className={styles.caption}>
              A learner&apos;s paragraph, marked by Scrivo. Each fix comes with a short explanation.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className={styles.steps} aria-labelledby="steps-heading">
        <div className="container">
          <h2 id="steps-heading" className={styles.sectionTitle}>
            How a session works
          </h2>
          <ol className={styles.stepList}>
            {STEPS.map((s, i) => (
              <li key={s.title} className={styles.step} data-reveal style={{ '--i': i }}>
                <span className={styles.stepNum} aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className={styles.stepTitle}>{s.title}</h3>
                <p className={styles.stepBody}>{s.body}</p>
              </li>
            ))}
          </ol>
          <a className={styles.guideLink} href="/how-scrivo-works.html">
            See the full guide: how Scrivo teaches writing
            <span aria-hidden="true"> →</span>
          </a>
        </div>
      </section>

      {/* ── Streak ── */}
      <section className={styles.streak} aria-labelledby="streak-heading">
        <div className={['container', styles.streakGrid].join(' ')}>
          <div className={styles.fireStage} data-reveal>
            <Flame size={132} embers className={styles.bigFlame} />
            <p className={styles.fireCount}>
              <span className={styles.fireNum}>7</span>
              <span>day streak</span>
            </p>
          </div>
          <div className={styles.streakText}>
            <h2 id="streak-heading" className={styles.sectionTitle} data-reveal>
              Keep your fire burning
            </h2>
            <p className={styles.streakLede} data-reveal style={{ '--i': 1 }}>
              Write a little every day and your streak grows. Life gets busy, so one rest day a week keeps the fire alive.
            </p>
            <ol className={styles.week} aria-label="An example week: five days written, one rest day, and today">
              {WEEK.map((w, i) => (
                <li key={w.d} className={styles.day} data-state={w.state} data-reveal style={{ '--i': i + 2 }}>
                  <span className={styles.dayDot}>
                    {w.state === 'today' ? <Flame size={22} /> : w.state === 'done' ? '✓' : ''}
                  </span>
                  <span className={styles.dayName}>{w.d}</span>
                </li>
              ))}
            </ol>
            <ul className={styles.perks}>
              <li data-reveal style={{ '--i': 9 }}>Weekly goal you choose</li>
              <li data-reveal style={{ '--i': 10 }}>Words learned for good</li>
              <li data-reveal style={{ '--i': 11 }}>A little party after each round</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── Also inside ── */}
      <section className={styles.also} aria-labelledby="also-heading">
        <div className={['container', styles.alsoGrid].join(' ')}>
          <h2 id="also-heading" className={styles.sectionTitle}>
            Also inside
          </h2>
          <dl className={styles.alsoList}>
            {ALSO.map(([term, desc], i) => (
              <div key={term} className={styles.alsoItem} data-reveal style={{ '--i': i }}>
                <dt>{term}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Closing call to action ── */}
      <section className={styles.cta} aria-labelledby="cta-heading">
        <div className={['container', styles.ctaInner].join(' ')}>
          <span className={styles.ctaMarkWrap}>
            <Corvo state="celebrate" then="idle" holdMs={2800} size={110} hop className="cv-rim" />
          </span>
          <div>
            <h2 id="cta-heading" className={styles.ctaTitle}>
              Your first piece takes ten minutes.
            </h2>
            <p className={styles.ctaText}>Write something today and see exactly what to work on next.</p>
          </div>
          <Button size="lg" className={styles.ctaButton} onClick={() => onNavigate('signup')}>
            Create a free account
          </Button>
        </div>
      </section>
    </div>
  );
}
