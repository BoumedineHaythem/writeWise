import React, { useState } from 'react';
import Button from '../components/Button';
import { api } from '../api/client';
import styles from './PrivacyPage.module.css';

/** How Scrivo uses your writing and data, in plain language. */
export default function PrivacyPage({ onNavigate, isLoggedIn, onAccountDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const deleteAccount = async () => {
    if (
      !window.confirm(
        'Delete your account? This permanently removes your account, everything you have written, your feedback and your practice. It cannot be undone.'
      )
    )
      return;
    setDeleting(true);
    setError('');
    try {
      await api.deleteAccount();
      onAccountDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  return (
    <div className={styles.page}>
      <article className={['container', styles.inner].join(' ')}>
        <h1 className={styles.title}>How we use your writing</h1>
        <p className={styles.lead}>
          Scrivo keeps what you need to learn: your writing, its feedback and your practice. To mark your writing, the
          text is sent to an AI service run by Google.
        </p>

        <section data-reveal>
          <h2>What we keep</h2>
          <ul>
            <li>Your name, email address and a scrambled (hashed) version of your password.</li>
            <li>Your age group, and a parent or guardian&apos;s email if you are under 15.</li>
            <li>Everything you submit: your writing, your plan, your revisions and the feedback on them.</li>
            <li>Your practice: saved words, flashcards, and what you got right on which day.</li>
          </ul>
          <p>
            This is stored on the Scrivo server so you can come back to it. Unfinished drafts stay in your own browser
            until you submit them, and they are cleared when you log out.
          </p>
        </section>

        <section data-reveal>
          <h2>Where your writing goes</h2>
          <p>
            When you ask for feedback, a writing prompt, or help from the coach, the text is sent to Google&apos;s Gemini
            AI. This version of Scrivo uses Google&apos;s free Gemini service. Google&apos;s terms for the free service
            allow it to use the text it receives to improve its products, and people at Google may read it.
          </p>
          <p className={styles.callout}>
            So please don&apos;t write personal details in your pieces: no full names, addresses, phone numbers, or
            anything private about you or other people.
          </p>
          <p>If the AI can&apos;t be reached, a simpler checker on the Scrivo server marks your writing instead.</p>
        </section>

        <section data-reveal>
          <h2>If you are under 15</h2>
          <p>
            A parent or guardian must agree before you use Scrivo. We ask for their email address when you create your
            account.
          </p>
        </section>

        <section data-reveal>
          <h2>Deleting your data</h2>
          <p>You can delete your account at any time. This permanently removes everything listed above.</p>
          {isLoggedIn ? (
            <>
              <Button variant="secondary" onClick={deleteAccount} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Delete my account'}
              </Button>
              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}
            </>
          ) : (
            <p>Log in first, then come back to this page.</p>
          )}
        </section>

        <p className={styles.back}>
          <button type="button" onClick={() => onNavigate(isLoggedIn ? 'dashboard' : 'landing')}>
            Back to Scrivo
          </button>
        </p>
      </article>
    </div>
  );
}
