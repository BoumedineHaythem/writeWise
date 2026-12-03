import React, { useState } from 'react';
import { api } from '../api/client';
import styles from './SharePiece.module.css';

const linkFor = (token) => `${window.location.origin}/share/${token}`;

/** Share one piece with a teacher or study partner through a private link. */
export default function SharePiece({ sessionId, initialShare }) {
  const [share, setShare] = useState(initialShare || null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const toggle = async (on) => {
    setPending(true);
    setError('');
    try {
      const out = on ? await api.sharePiece(sessionId) : await api.unsharePiece(sessionId);
      setShare(out.share);
      setCopied(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(linkFor(share.token));
      setCopied(true);
    } catch {
      setError('Copy did not work here. Select the link and copy it yourself.');
    }
  };

  return (
    <section className={styles.box} aria-labelledby="share-heading">
      <h3 id="share-heading" className={styles.title}>
        Share with a teacher
      </h3>
      {share ? (
        <>
          <p className={styles.text}>Anyone with this link can read this piece and its feedback, and leave you a comment.</p>
          <div className={styles.linkRow}>
            <input className={styles.link} readOnly value={linkFor(share.token)} aria-label="Link to this piece" onFocus={(e) => e.target.select()} />
            <button type="button" className={styles.copy} onClick={copy}>
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
          <button type="button" className={styles.off} onClick={() => toggle(false)} disabled={pending}>
            Turn off the link
          </button>
        </>
      ) : (
        <>
          <p className={styles.text}>
            Get a private link for a teacher or study partner. They can read this piece and its feedback, and leave you a
            comment. Only your first name is shown.
          </p>
          <button type="button" className={styles.create} onClick={() => toggle(true)} disabled={pending}>
            {pending ? 'Creating…' : 'Create a link'}
          </button>
        </>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
