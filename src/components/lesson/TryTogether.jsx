import React, { useId, useState } from 'react';
import Button from '../Button';
import { isCorrectFix, isCorrectOrder, markTokens, checkMark } from '../../data/lessonModel';
import styles from './Lesson.module.css';

/** Shuffle so the starting order is never already the right one. */
function shuffled(parts) {
  const out = [...parts];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.every((p, i) => p === parts[i]) ? [...out.slice(1), out[0]] : out;
}

function Choose({ exercise }) {
  const [picked, setPicked] = useState(null);
  const choice = picked === null ? null : exercise.options[picked];
  return (
    <div>
      <p className={styles.question}>{exercise.question}</p>
      <div className={styles.options} role="group" aria-label="Choose one answer">
        {exercise.options.map((o, i) => (
          <button
            key={o.text}
            type="button"
            className={[
              styles.option,
              picked === i ? (o.correct ? styles.optionRight : styles.optionWrong) : '',
            ].join(' ')}
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
          >
            {o.text}
          </button>
        ))}
      </div>
      <p className={styles.feedback} role="status" aria-live="polite">
        {choice && (
          <>
            <strong className={choice.correct ? styles.right : styles.wrong}>{choice.correct ? 'Yes!' : 'Not quite.'}</strong>{' '}
            {choice.why}
            {!choice.correct && ' Try another one.'}
          </>
        )}
      </p>
    </div>
  );
}

function Fix({ exercise }) {
  const inputId = useId();
  const [text, setText] = useState(exercise.sentence);
  const [state, setState] = useState('idle'); // 'idle' | 'right' | 'wrong' | 'shown'
  const check = () => setState(isCorrectFix(exercise, text) ? 'right' : 'wrong');
  return (
    <div>
      <p className={styles.question}>{exercise.instruction}</p>
      <label className={styles.srOnly} htmlFor={inputId}>
        Your corrected sentence
      </label>
      <textarea
        id={inputId}
        className={styles.fixInput}
        rows={2}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (state !== 'shown') setState('idle');
        }}
      />
      <div className={styles.row}>
        <Button size="sm" onClick={check}>
          Check
        </Button>
        {state === 'wrong' && (
          <Button size="sm" variant="ghost" onClick={() => setState('shown')}>
            Show an answer
          </Button>
        )}
      </div>
      <p className={styles.feedback} role="status" aria-live="polite">
        {state === 'right' && (
          <>
            <strong className={styles.right}>Correct.</strong> {exercise.explanation}
          </>
        )}
        {state === 'wrong' && (
          <>
            <strong className={styles.wrong}>Not quite yet.</strong> Look again, or show an answer.
          </>
        )}
        {state === 'shown' && (
          <>
            <strong>Answer:</strong> {exercise.answers[0]} {exercise.explanation}
          </>
        )}
      </p>
    </div>
  );
}

function Order({ exercise }) {
  const [order, setOrder] = useState(() => shuffled(exercise.parts));
  const [checked, setChecked] = useState(false);
  const allRight = isCorrectOrder(exercise, order);
  const move = (i, by) => {
    const j = i + by;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setChecked(false);
  };
  return (
    <div>
      <p className={styles.question}>{exercise.instruction}</p>
      <ol className={styles.orderList}>
        {order.map((part, i) => {
          const mark = checked ? (part === exercise.parts[i] ? styles.optionRight : styles.optionWrong) : '';
          return (
            <li key={part} className={[styles.orderItem, mark].join(' ')}>
              <span className={styles.orderText}>{part}</span>
              <span className={styles.orderBtns}>
                <button type="button" className={styles.iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move up: ${part}`}>
                  ↑
                </button>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => move(i, 1)}
                  disabled={i === order.length - 1}
                  aria-label={`Move down: ${part}`}
                >
                  ↓
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <div className={styles.row}>
        <Button size="sm" onClick={() => setChecked(true)}>
          Check the order
        </Button>
      </div>
      <p className={styles.feedback} role="status" aria-live="polite">
        {checked &&
          (allRight ? (
            <>
              <strong className={styles.right}>Right order.</strong> {exercise.explanation}
            </>
          ) : (
            <>
              <strong className={styles.wrong}>Not yet.</strong> The parts marked in red are in the wrong place. Move them and check again.
            </>
          ))}
      </p>
    </div>
  );
}

const NEXT_MARK = { null: 'task', task: 'topic', topic: null };
const MARK_NAME = { task: 'task word', topic: 'topic', null: 'not marked' };

/** Underline the task words and the topic: tap a word once for task, twice for topic, three times to clear. */
function Mark({ exercise }) {
  const tokens = markTokens(exercise);
  const [labels, setLabels] = useState(() => tokens.map(() => null));
  const [result, setResult] = useState(null); // null | { taskOk, topicOk, correct }
  const [shown, setShown] = useState(false);
  const view = shown ? tokens.map((t) => t.expected) : labels;

  const tap = (i) => {
    if (shown) return;
    setLabels(labels.map((l, k) => (k === i ? NEXT_MARK[l] : l)));
    setResult(null);
  };

  return (
    <div>
      <p className={styles.question}>{exercise.instruction}</p>
      <p className={styles.markLegend} aria-hidden="true">
        <span className={styles.markTask}>task word</span> <span className={styles.markTopic}>topic</span>
      </p>
      <p className={styles.markText}>
        {tokens.map((t, i) => (
          <React.Fragment key={i}>
            <button
              type="button"
              className={[styles.markWord, view[i] === 'task' ? styles.markTask : '', view[i] === 'topic' ? styles.markTopic : ''].join(' ')}
              onClick={() => tap(i)}
              aria-label={`${t.text}: ${MARK_NAME[view[i]]}`}
              disabled={shown}
            >
              {t.text}
            </button>{' '}
          </React.Fragment>
        ))}
      </p>
      <div className={styles.row}>
        <Button size="sm" onClick={() => setResult(checkMark(exercise, labels))} disabled={shown}>
          Check
        </Button>
        {result && !result.correct && !shown && (
          <Button size="sm" variant="ghost" onClick={() => setShown(true)}>
            Show the answer
          </Button>
        )}
      </div>
      <p className={styles.feedback} role="status" aria-live="polite">
        {shown && (
          <>
            <strong>Answer:</strong> task: {exercise.task.join(', ')} · topic: {exercise.topic.join(', ')}. {exercise.explanation}
          </>
        )}
        {!shown && result?.correct && (
          <>
            <strong className={styles.right}>Well spotted.</strong> {exercise.explanation}
          </>
        )}
        {!shown && result && !result.correct && (
          <>
            <strong className={styles.wrong}>Not yet.</strong>{' '}
            {!result.taskOk && 'Check the task words: mark only the words that tell you what to do. '}
            {!result.topicOk && 'Check the topic: mark the words that say what to write about.'}
          </>
        )}
      </p>
    </div>
  );
}

function Exercise({ exercise }) {
  if (exercise.kind === 'choose') return <Choose exercise={exercise} />;
  if (exercise.kind === 'fix') return <Fix exercise={exercise} />;
  if (exercise.kind === 'order') return <Order exercise={exercise} />;
  if (exercise.kind === 'mark') return <Mark exercise={exercise} />;
  return null;
}

/** "Try it together": one guided exercise, or a short numbered set, each with instant feedback. */
export default function TryTogether({ exercises }) {
  const list = [].concat(exercises || []);
  if (list.length === 1) return <Exercise exercise={list[0]} />;
  return (
    <ol className={styles.exerciseList}>
      {list.map((ex, i) => (
        <li key={i} className={styles.exerciseItem}>
          <p className={styles.exerciseNum}>
            {i + 1} of {list.length}
          </p>
          <Exercise exercise={ex} />
        </li>
      ))}
    </ol>
  );
}
