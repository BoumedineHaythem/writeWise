import React, { useState } from 'react';
import Button from '../components/Button';
import FormField from '../components/FormField';
import Card from '../components/Card';
import { api } from '../api/client';
import Corvo from '../components/Corvo';
import styles from './AuthPage.module.css';

function validate(fields, isSignUp) {
  const errors = {};
  if (!fields.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!fields.password) {
    errors.password = 'Password is required.';
  } else if (isSignUp && fields.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }
  if (isSignUp && !fields.name.trim()) {
    errors.name = 'Your name is required.';
  }
  if (isSignUp && !fields.ageGroup) errors.ageGroup = 'Please tell us your age group.';
  if (isSignUp && fields.ageGroup === 'under-15') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.parentEmail)) errors.parentEmail = 'A parent or guardian’s email is needed.';
    if (!fields.parentConsent) errors.parentConsent = 'Your parent or guardian needs to agree.';
  }
  if (isSignUp && !fields.aiConsent) errors.aiConsent = 'Please confirm you understand how your writing is marked.';
  return errors;
}

export default function SignUpPage({ onNavigate, onAuthSuccess }) {
  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
    ageGroup: '',
    parentEmail: '',
    parentConsent: false,
    aiConsent: false,
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState('');

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((current) => current[key] ? { ...current, [key]: '' } : current);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pending) return;
    const errs = validate(fields, true);
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length > 0) return;
    setPending(true);
    try {
      const user = await api.signup(fields.name.trim(), fields.email.trim(), fields.password, {
        ageGroup: fields.ageGroup,
        aiConsent: fields.aiConsent,
        ...(fields.ageGroup === 'under-15' ? { parentEmail: fields.parentEmail.trim(), parentConsent: fields.parentConsent } : {}),
      });
      setSubmitted(true);
      setTimeout(() => onAuthSuccess(user), 1400);
    } catch (err) {
      if (Object.keys(err.fields).length) setErrors(err.fields);
      else setFormError(err.message);
    } finally {
      setPending(false);
    }
  };

  if (submitted) {
    return (
      <div className={styles.centeredPage}>
        <Card className={styles.successCard} role="status" aria-live="polite">
          <span className={styles.successIcon} aria-hidden="true">🎉</span>
          <h2>Your account is ready</h2>
          <p>Welcome to Scrivo! Taking you to your dashboard…</p>
          <div className={styles.spinner} aria-hidden="true" />
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.split}>
      <aside className={styles.aside}>
        <Corvo state="wave" then="idle" size={120} follow hop className="cv-rim" />
        <p className={styles.asideTitle}>Write a little every day, and see exactly what to fix.</p>
        <ul className={styles.asideList} data-reveal-children>
          <li>Prompts for your level and the topics you like</li>
          <li>Every mistake marked on your page, with the rule explained</li>
          <li>Practice built from the words you get wrong</li>
        </ul>
        <p className={styles.asideSample} aria-hidden="true">
          I <span className={styles.asideFix} data-fix="really">realy</span> enjoy writing now.
        </p>
      </aside>

      <div className={styles.formSide}>
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Create your account</h1>
          <p className={styles.authSub}>It takes a minute. Then you can write your first piece.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <FormField
            id="signup-name"
            label="Your name"
            type="text"
            value={fields.name}
            onChange={set('name')}
            placeholder="e.g. Alex"
            error={errors.name}
            required
            autoComplete="name"
          />
          <FormField
            id="signup-email"
            label="Email address"
            type="email"
            value={fields.email}
            onChange={set('email')}
            placeholder="you@example.com"
            error={errors.email}
            required
            autoComplete="email"
          />
          <FormField
            id="signup-password"
            label="Password"
            type="password"
            value={fields.password}
            onChange={set('password')}
            placeholder="At least 8 characters"
            error={errors.password}
            required
            autoComplete="new-password"
            hint="Minimum 8 characters."
          />
          <fieldset className={styles.choice} aria-describedby={errors.ageGroup ? 'age-error' : undefined}>
            <legend className={styles.choiceLegend}>How old are you?</legend>
            <label className={styles.radio}>
              <input type="radio" name="ageGroup" value="15-or-older" checked={fields.ageGroup === '15-or-older'} onChange={set('ageGroup')} />
              15 or older
            </label>
            <label className={styles.radio}>
              <input type="radio" name="ageGroup" value="under-15" checked={fields.ageGroup === 'under-15'} onChange={set('ageGroup')} />
              Under 15
            </label>
            {errors.ageGroup && (
              <p id="age-error" className={styles.fieldError} role="alert">
                {errors.ageGroup}
              </p>
            )}
          </fieldset>

          {fields.ageGroup === 'under-15' && (
            <div className={styles.parent}>
              <p className={styles.parentNote}>
                If you are under 15, a parent or guardian needs to agree before you use Scrivo.
              </p>
              <FormField
                id="signup-parent-email"
                label="Parent or guardian’s email"
                type="email"
                value={fields.parentEmail}
                onChange={set('parentEmail')}
                placeholder="parent@example.com"
                error={errors.parentEmail}
                required
                autoComplete="off"
              />
              <label className={styles.check}>
                <input type="checkbox" checked={fields.parentConsent} onChange={set('parentConsent')} />
                <span>My parent or guardian has read how Scrivo uses my writing and agrees that I can use it.</span>
              </label>
              {errors.parentConsent && (
                <p className={styles.fieldError} role="alert">
                  {errors.parentConsent}
                </p>
              )}
            </div>
          )}

          <label className={styles.check}>
            <input type="checkbox" checked={fields.aiConsent} onChange={set('aiConsent')} />
            <span>
              I understand that my writing is sent to Google&apos;s Gemini AI to be marked, so I won&apos;t include personal
              details in it.{' '}
              <button type="button" className={styles.linkBtn} onClick={() => onNavigate('privacy')}>
                How we use your writing
              </button>
            </span>
          </label>
          {errors.aiConsent && (
            <p className={styles.fieldError} role="alert">
              {errors.aiConsent}
            </p>
          )}

          {formError && (
            <p className={styles.prototypeNote} role="alert">
              {formError}
            </p>
          )}
          <Button type="submit" fullWidth size="lg" disabled={pending}>
            {pending ? 'Creating account…' : 'Create account'}
          </Button>
          <p className={styles.betaNote}>
            <strong>Scrivo is in beta.</strong> While we test, your account and writing may be reset now and then, and
            the marking can still make mistakes.
          </p>
        </form>

        <p className={styles.switchLink}>
          Already have an account?{' '}
          <button className={styles.linkBtn} onClick={() => onNavigate('login')}>
            Log in
          </button>
        </p>
      </div>
      </div>
    </div>
  );
}
