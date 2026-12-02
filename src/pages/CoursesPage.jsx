import React, { useRef } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Tilt from '../components/Tilt';
import Words from '../components/Words';
import LessonReview from '../components/LessonReview';
import useEntrance from '../hooks/useEntrance';
import { useLearning } from '../context/LearningContext';
import { COURSES, courseMinutes, finishedLessons } from '../data/learningData';
import kit from '../styles/pageKit.module.css';
import styles from './CoursesPage.module.css';

export default function CoursesPage({ onNavigate }) {
  const root = useRef(null);
  const { completed } = useLearning();
  useEntrance(root);

  const active = COURSES.filter((c) => !c.archived); // archived courses don't count towards the total
  const totalAll = active.reduce((n, c) => n + c.lessons.length, 0);
  const totalDone = active.reduce((n, c) => n + finishedLessons(c, completed).length, 0);

  return (
    <div className={kit.page} ref={root}>
      <div className={['container', kit.inner].join(' ')}>
        <header className={kit.header}>
          <div>
            <h1 className={kit.title}>
              <Words text="Courses" />
            </h1>
            <p className={kit.sub} data-anim="fade">
              Short lessons that teach one skill each: learn it, see it, try it, write it, then remember it.
            </p>
          </div>
          <p className={kit.stat} data-anim="fade">
            <strong>{totalDone}</strong> of {totalAll} lessons done
          </p>
        </header>

        <LessonReview onNavigate={onNavigate} showUpcoming />

        {[
          { key: 'core', title: null, list: active.filter((c) => !c.optional) },
          { key: 'optional', title: 'Optional: creative writing', list: active.filter((c) => c.optional) },
          { key: 'archived', title: 'Archived courses', list: COURSES.filter((c) => c.archived), archived: true },
        ]
          .filter((g) => g.list.length)
          .map((g) => {
            const grid = (
        <div className={styles.grid}>
          {g.list.map((course) => {
            const finished = finishedLessons(course, completed);
            const done = finished.length;
            const total = course.lessons.length;
            const pct = Math.round((done / total) * 100);
            const action = done === 0 ? 'Start course' : done === total ? 'Review course' : 'Continue';
            return (
              <Tilt key={course.id} max={5}>
                <Card className={styles.card} data-anim="rise">
                  <div className={styles.top}>
                    <span className={kit.tag}>{course.level}</span>
                    <span className={styles.meta}>
                      {total} lessons · {courseMinutes(course)} min
                    </span>
                  </div>
                  <h2 className={styles.courseTitle}>{course.title}</h2>
                  <p className={styles.tagline}>{course.tagline}</p>

                  <ul className={styles.steps} aria-label={`${course.title} lessons`}>
                    {course.lessons.map((m) => (
                      <li
                        key={m.id}
                        className={[styles.step, finished.includes(m.id) ? styles.stepDone : ''].join(' ')}
                      >
                        <span className={styles.stepDot} aria-hidden="true" />
                        {m.title}
                        {finished.includes(m.id) && <span className={kit.srOnly}> (done)</span>}
                      </li>
                    ))}
                  </ul>

                  <div className={styles.progress}>
                    <div className={styles.progressText}>
                      <span>{done} of {total} done</span>
                      <span>{pct}%</span>
                    </div>
                    <div className={kit.bar} role="progressbar" aria-label={`${course.title} progress`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <span className={kit.barFill} data-grow="x" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <Button fullWidth onClick={() => onNavigate('course', course.id)}>
                    {action}
                  </Button>
                </Card>
              </Tilt>
            );
          })}
        </div>
            );
            if (g.archived) {
              return (
                <details key={g.key} className={[styles.group, styles.archived].join(' ')}>
                  <summary className={styles.groupTitle}>
                    {g.title} <span className={styles.archivedNote}>older courses, kept so your progress is not lost</span>
                  </summary>
                  {grid}
                </details>
              );
            }
            return (
              <section key={g.key} className={styles.group} aria-label={g.title || 'Courses'}>
                {g.title && <h2 className={styles.groupTitle}>{g.title}</h2>}
                {grid}
              </section>
            );
          })}
      </div>
    </div>
  );
}