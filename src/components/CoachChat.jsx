import React, { useState, useRef, useEffect } from 'react';
import { api } from '../api/client';
import Corvo from './Corvo';
import corvoAvatar from '../assets/corvo/corvo-avatar.svg';
import styles from './CoachChat.module.css';

const STARTERS = [
  'Which mistake should I fix first?',
  'How can I make my writing more interesting?',
  'Can you explain one grammar rule I got wrong?',
];

/** Show **bold** from the model as real bold text; everything else stays plain (no HTML is injected). */
function renderReply(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );
}

/** Ask the AI coach questions about one submitted piece of writing. */
export default function CoachChat({ sessionId }) {
  const [messages, setMessages] = useState([]); // [{role: 'user'|'model', text}]
  const [question, setQuestion] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [talking, setTalking] = useState(false); // Corvo talks for a moment after each reply
  const listRef = useRef(null);

  useEffect(() => {
    if (!talking) return undefined;
    const t = setTimeout(() => setTalking(false), 2400);
    return () => clearTimeout(t);
  }, [talking]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, pending]);

  const ask = async (text) => {
    const q = text.trim();
    if (!q || pending) return;
    setError('');
    setQuestion('');
    const history = messages;
    setMessages([...history, { role: 'user', text: q }]);
    setPending(true);
    try {
      const { answer } = await api.coach(sessionId, q, history);
      setMessages((m) => [...m, { role: 'model', text: answer }]);
      setTalking(true);
    } catch (err) {
      setError(err.message);
      setMessages(history); // let them try the same question again
      setQuestion(q);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className={styles.coach} aria-labelledby="coach-heading">
      <div className={styles.head}>
        <Corvo state={pending ? 'thinking' : talking ? 'talking' : 'idle'} size={64} />
        <div>
          <h3 id="coach-heading" className={styles.title}>Ask your teacher</h3>
          <p className={styles.sub}>Ask about this piece of writing, its mistakes, or how to improve it. The coach can make mistakes.</p>
        </div>
      </div>

      {messages.length > 0 && (
        <div className={styles.messages} ref={listRef} aria-live="polite">
          {messages.map((m, i) =>
            m.role === 'user' ? (
              <p key={i} className={styles.mine}>
                {m.text}
              </p>
            ) : (
              <div key={i} className={styles.theirsRow}>
                <img src={corvoAvatar} alt="" className={styles.avatar} width="28" height="28" />
                <p className={styles.theirs}>{renderReply(m.text)}</p>
              </div>
            )
          )}
          {pending && (
            <div className={styles.theirsRow}>
              <img src={corvoAvatar} alt="" className={styles.avatar} width="28" height="28" />
              <p className={[styles.theirs, styles.typing].join(' ')}>Thinking…</p>
            </div>
          )}
        </div>
      )}

      {messages.length === 0 && (
        <div className={styles.starters}>
          {STARTERS.map((s) => (
            <button key={s} type="button" className={styles.starter} onClick={() => ask(s)} disabled={pending}>
              {s}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <label htmlFor="coach-question" className="sr-only">
          Your question
        </label>
        <input
          id="coach-question"
          className={styles.input}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about a rule or a correction…"
          maxLength={1000}
          autoComplete="off"
        />
        <button type="submit" className={styles.send} disabled={!question.trim() || pending}>
          Ask
        </button>
      </form>
    </section>
  );
}
