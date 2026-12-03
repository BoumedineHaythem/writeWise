import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import Button from '../components/Button';
import Words from '../components/Words';
import { Annotated } from '../components/ModelAnswer';
import TryTogether from '../components/lesson/TryTogether';
import RecallQuiz from '../components/lesson/RecallQuiz';
import useEntrance from '../hooks/useEntrance';
import { useLearning } from '../context/LearningContext';
import { getCourse, courseMinutes, finishedLessons } from '../data/learningData';
import { partsOf } from '../data/lessonModel';
import kit from '../styles/pageKit.module.css';
import modelStyles from '../components/ModelAnswer.module.css';
import styles from './CoursePage.module.css';

const MOTION_OK = '(prefers-reduced-motion: no-preference)';

/** One numbered part of a lesson (Goal, Learn, Model, ...). */
function Part({ n, id, label, children }) {
  return (
    <section className={styles.part} aria-labelledby={`part-${id}`} data-part>
      <h3 id={`part-${id}`} className={styles.partTitle}>
        <span className={styles.partNum} aria-hidden="true">{n}</span>
        {label}
      </h3>
      <div className={styles.partBody}>{children}</div>
    </section>
  );
}

/** The content of each part, by part id. */
function partContent(id, lesson, { course, onNavigate, done }) {
  switch (id) {
    case 'goal':
      return <p className={styles.goal}>{lesson.goal}</p>;
    case 'learn':
      return (
        <>
          <p className={styles.learn}>{lesson.learn.text}</p>
          {lesson.learn.keyIdea && (
            <div className={styles.keyIdea}>
              <p className={styles.keyLabel}>Key idea</p>
              <p>{lesson.learn.keyIdea}</p>
            </div>
          )}
        </>
      );
    case 'model':
      return (
        <>
          <div className={styles.modelText}>
            <Annotated text={lesson.model.text} notes={lesson.model.annotations} />
          </div>
          <ol className={modelStyles.notes}>
            {lesson.model.annotations.map((a) => (
              <li key={a.quote}>{a.note}</li>
            ))}
          </ol>
        </>
      );
    case 'together':
      return <TryTogether key={lesson.id} exercises={lesson.together} />;
    case 'write':
      return (
        <div className={styles.task}>
          <p className={styles.taskPrompt}>{lesson.write.prompt}</p>
          <p className={styles.taskMeta}>About {lesson.write.targetWords} words</p>
          <Button onClick={() => onNavigate('workspace', { courseId: course.id, lessonId: lesson.id })}>Write it in the editor</Button>
        </div>
      );
    case 'check':
      return (
        <>
          <p className={styles.muted}>Before you ask for feedback, the editor asks you to tick each of these yourself:</p>
          <ul className={styles.checklist}>
            {lesson.write.checklist.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className={styles.muted}>The coach then comments on this lesson&apos;s skill first: {lesson.targetSkill.label.toLowerCase()}.</p>
        </>
      );
    case 'remember':
      return (
        <>
          <p className={styles.muted}>
            {done
              ? 'These questions come back as a short review 1 day, 3 days and 7 days after you finish the lesson.'
              : 'Try them now. When you mark the lesson complete, they come back as a short review 1 day, 3 days and 7 days later.'}
          </p>
          <RecallQuiz key={lesson.id} questions={lesson.remember} idPrefix={`recall-${lesson.id}`} />
        </>
      );
    default:
      return null;
  }
}

export default function CoursePage({ courseId, lessonId = null, onNavigate }) {
  const course = getCourse(courseId);
  const { completed, toggleMilestone } = useLearning();
  const root = useRef(null);
  const materialRef = useRef(null);
  const firstRender = useRef(true);
  const copyTimer = useRef(0);
  const [copyState, setCopyState] = useState('idle'); // 'idle' | 'ok' | 'fail'

  const done = course ? finishedLessons(course, completed) : [];
  const firstOpen = course ? course.lessons.find((l) => !done.includes(l.id)) || course.lessons[0] : null;
  // open the lesson asked for (e.g. suggested by the feedback), else the first one not finished
  const asked = course?.lessons.find((l) => l.id === lessonId);
  const [activeId, setActiveId] = useState(asked?.id ?? firstOpen?.id ?? null);

  useEntrance(root, [courseId]);

  // the material panel swaps with a little motion
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return undefined;
    }
    if (!materialRef.current || !window.matchMedia(MOTION_OK).matches) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(materialRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
      gsap.from('[data-part]', { opacity: 0, y: 12, duration: 0.45, stagger: 0.05, delay: 0.1, ease: 'power3.out', clearProps: 'opacity,transform' });
    }, materialRef);
    return () => ctx.revert();
  }, [activeId]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  if (!course) {
    return (
      <div className={kit.page}>
        <div className={['container', kit.inner].join(' ')}>
          <h1 className={kit.title}>Course not found</h1>
          <p className={kit.sub}>That course does not exist any more.</p>
          <div><Button onClick={() => onNavigate('courses')}>Back to courses</Button></div>
        </div>
      </div>
    );
  }

  const total = course.lessons.length;
  const index = Math.max(0, course.lessons.findIndex((l) => l.id === activeId));
  const active = course.lessons[index];
  const isDone = done.includes(active.id);
  const pct = Math.round((done.length / total) * 100);
  const next = course.lessons[index + 1];
  const parts = partsOf(active);

  const copyNotes = async () => {
    const text = [
      course.title,
      course.tagline,
      '',
      ...course.lessons.flatMap((l, i) => [
        `${i + 1}. ${l.title}`,
        `   Goal: ${l.goal}`,
        `   ${l.learn.text}`,
        ...(l.learn.keyIdea ? [`   Key idea: ${l.learn.keyIdea}`] : []),
        `   Write: ${l.write.prompt}`,
        ...l.write.checklist.map((c) => `   [ ] ${c}`),
        '',
      ]),
    ].join('\n');
    let result = 'ok';
    try {
      await window.navigator.clipboard.writeText(text);
    } catch {
      result = 'fail'; // clipboard can be blocked (for example on a non-secure page)
    }
    setCopyState(result);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState('idle'), 2500);
  };

  const openLesson = (id) => {
    setActiveId(id);
    if (window.matchMedia('(max-width: 860px)').matches) materialRef.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className={kit.page} ref={root}>
      <div className={['container', kit.inner].join(' ')}>
        <header className={kit.header}>
          <div>
            <button type="button" className={styles.back} onClick={() => onNavigate('courses')} data-anim="fade">
              All courses
            </button>
            <h1 className={kit.title}>
              <Words text={course.title} />
            </h1>
            <p className={kit.sub} data-anim="fade">{course.tagline}</p>
            {course.story && (
              <div className={styles.storyLink} data-anim="fade">
                <Button variant="secondary" size="sm" onClick={() => onNavigate('story', course.id)}>
                  My story so far
                </Button>
              </div>
            )}
            {course.archived && (
              <p className={styles.archivedNote} data-anim="fade">
                This course is archived. Your progress is kept, but it is no longer updated.
              </p>
            )}
          </div>
          <div className={styles.headStats} data-anim="fade">
            <span className={kit.tag}>{course.level}</span>
            <p className={kit.stat}>
              <strong>{done.length}</strong> of {total} lessons done · {courseMinutes(course)} min
            </p>
          </div>
        </header>

        <div className={kit.bar} role="progressbar" aria-label="Course progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <span className={kit.barFill} data-grow="x" style={{ width: `${pct}%` }} />
        </div>

        <div className={styles.layout}>
          {/* ── Lesson path ── */}
          <nav className={styles.path} aria-label="Lessons" data-anim="rise">
            <ol className={styles.pathList}>
              {course.lessons.map((l, i) => {
                const on = l.id === active.id;
                const complete = done.includes(l.id);
                return (
                  <li key={l.id} className={styles.pathItem}>
                    {i < total - 1 && (
                      <span className={[styles.conn, complete ? styles.connDone : ''].join(' ')} aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      className={[styles.pathBtn, on ? styles.pathOn : ''].join(' ')}
                      aria-current={on ? 'step' : undefined}
                      onClick={() => openLesson(l.id)}
                    >
                      <span className={[styles.node, complete ? styles.nodeDone : ''].join(' ')} aria-hidden="true">
                        {complete ? (
                          <svg viewBox="0 0 16 16" className={styles.tick}><path d="M3 8.5l3.2 3.2L13 5" /></svg>
                        ) : (
                          i + 1
                        )}
                      </span>
                      <span>
                        <span className={styles.pathTitle}>{l.title}</span>
                        <span className={styles.pathMeta}>
                          {l.minutes} min{complete ? ' · done' : ''}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <button type="button" className={styles.copy} onClick={copyNotes}>
              {copyState === 'ok' ? 'Notes copied' : copyState === 'fail' ? 'Could not copy' : 'Copy all course notes'}
            </button>
            <span className={kit.srOnly} role="status">
              {copyState === 'ok' ? 'Course notes copied to the clipboard' : copyState === 'fail' ? 'Copying was blocked by the browser' : ''}
            </span>
          </nav>

          {/* ── The active lesson, part by part ── */}
          <article className={styles.material} ref={materialRef} aria-labelledby="lesson-heading" data-anim="rise">
            <p className={styles.step}>Lesson {index + 1} of {total} · {active.minutes} min</p>
            <h2 id="lesson-heading" className={styles.milestoneTitle}>{active.title}</h2>
            <p className={styles.skill}>
              Skill: <strong>{active.targetSkill.label}</strong>
            </p>

            {parts.map((p, i) => (
              <Part key={`${active.id}-${p.id}`} n={i + 1} id={p.id} label={p.label}>
                {partContent(p.id, active, { course, onNavigate, done: isDone })}
              </Part>
            ))}

            <div className={styles.actions}>
              <button
                type="button"
                className={[styles.complete, isDone ? styles.completeOn : ''].join(' ')}
                aria-pressed={isDone}
                onClick={() => toggleMilestone(course.id, active.id)}
              >
                {isDone ? 'Completed (tap to undo)' : 'Mark lesson as complete'}
              </button>
              {next && <Button onClick={() => openLesson(next.id)}>Next lesson</Button>}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
