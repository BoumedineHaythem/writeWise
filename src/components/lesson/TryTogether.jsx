import React, { useState } from 'react';
import Button from '../Button';
import { isCorrectFix, isCorrectOrder } from '../../data/lessonModel';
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
  const [text, setText] = useState(exercise.sentence);
  const [state, setState] = useState('idle'); // 'idle' | 'right' | 'wrong' | 'shown'
  const check = () => setState(isCorrectFix(exercise, text) ? 'right' : 'wrong');
  return (
    <div>
      <p className={styles.question}>{exercise.instruction}</p>
      <label className={styles.srOnly} htmlFor="fix-input">
        Your corrected sentence
      </label>
      <textarea
        id="fix-input"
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

/** "Try it together": a small guided exercise with instant feedback. */
export default function TryTogether({ exercise }) {
  if (exercise.kind === 'choose') return <Choose exercise={exercise} />;
  if (exercise.kind === 'fix') return <Fix exercise={exercise} />;
  if (exercise.kind === 'order') return <Order exercise={exercise} />;
  return null;
}
