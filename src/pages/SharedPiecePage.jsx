import React, { useEffect, useState } from 'react';
import Button from '../components/Button';
import MarkedText from '../components/MarkedText';
import { api } from '../api/client';
import { formatDate } from '../hooks/useProgress';
import styles from './SharedPiecePage.module.css';

/** A piece shared by a learner, read by a teacher or study partner (no login). */
export default function SharedPiecePage({ token, onNavigate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .sharedPiece(token)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [token]);

  const send = async (e) => {
    e.preventDefault();
    setPending(true);
    setFormError('');
    try {
      const { comments } = await api.commentOnShared(token, name, text);
      setData((d) => ({ ...d, comments }));
      setText('');
      setSent(true);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setPending(false);
    }
  };

  if (error) {
    return (
      <div className={styles.page}>
        <div className={['container', styles.inner].join(' ')}>
          <h1 className={styles.title}>This link doesn&apos;t work any more</h1>
          <p className={styles.muted}>{error}</p>
          <Button variant="secondary" onClick={() => onNavigate('landing')}>
            Go to Scrivo
          </Button>
        </div>
      </div>
    );
  }
  if (!data) return <p className={['container', styles.loading].join(' ')}>Opening the shared piece…</p>;

  const { piece, comments } = data;
  const fb = piece.feedback;

  return (
    <div className={styles.page}>
      <div className={['container', styles.inner].join(' ')}>
        <header>
          <p className={styles.kicker}>
            Shared by {piece.author} · {formatDate(piece.createdAt)} · {piece.wordCount} words
          </p>
          <h1 className={styles.prompt}>{piece.prompt}</h1>
        </header>

        <div className={styles.grid} data-reveal-children>
          <div>
            <div className={styles.sheet}>
              <MarkedText text={piece.text} corrections={fb.corrections} selected={selected} onSelect={setSelected} />
            </div>
            {piece.revision && (
              <p className={styles.muted}>
                {piece.author} revised this piece and fixed {piece.revision.correct} of {piece.revision.total} marked mistakes
                on their own.
              </p>
            )}
          </div>

          <aside className={styles.side}>
            <section>
              <h2 className={styles.h2}>Scrivo feedback</h2>
              {fb.source === 'rules' && <p className={styles.muted}>Marked by the basic checker, not the AI coach.</p>}
              <p>{fb.overallComment}</p>
              {fb.strengths.length > 0 && (
                <ul className={styles.list} data-reveal-children>
                  {fb.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              )}
              <p className={styles.next}>
                <strong>Next time: </strong>
                {fb.nextStep}
              </p>
              <p className={styles.muted}>Feedback is generated automatically and can be wrong.</p>
            </section>

            <section aria-labelledby="comments-heading">
              <h2 id="comments-heading" className={styles.h2}>
                Comments
              </h2>
              {comments.length === 0 && <p className={styles.muted}>No comments yet.</p>}
              {comments.map((c) => (
                <blockquote key={c.id} className={styles.comment}>
                  <p>{c.text}</p>
                  <cite>{c.name}</cite>
                </blockquote>
              ))}

              <form className={styles.form} onSubmit={send} noValidate>
                <label className={styles.label}>
                  Your name
                  <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. Ms Chen" />
                </label>
                <label className={styles.label}>
                  Your comment for {piece.author}
                  <textarea
                    className={styles.input}
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      setSent(false);
                    }}
                    rows={4}
                    maxLength={1500}
                  />
                </label>
                {formError && (
                  <p className={styles.error} role="alert">
                    {formError}
                  </p>
                )}
                {sent && (
                  <p className={styles.sent} role="status">
                    Sent. {piece.author} will see it on their piece.
                  </p>
                )}
                <Button type="submit" disabled={pending || !name.trim() || !text.trim()}>
                  {pending ? 'Sending…' : 'Send comment'}
                </Button>
              </form>
            </section>
          </aside>
        </div>

        <p className={styles.muted}>Only people with this link can see this piece. {piece.author} can turn the link off at any time.</p>
      </div>
    </div>
  );
}
