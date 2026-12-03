import React, { useEffect, useRef } from 'react';
import TopNav from './TopNav';
import Logo from './Logo';
import useReveal from '../hooks/useReveal';
import styles from './AppShell.module.css';

export default function AppShell({ currentPage, onNavigate, isLoggedIn, onLogout, children }) {
  const mainRef = useRef(null);
  // scroll reveals for every page ([data-reveal] / [data-reveal-children])
  useReveal(mainRef);

  // Move keyboard focus to main content after every page navigation,
  // and let the new page rise in (skipped for reduced motion).
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    main.focus({ preventScroll: true });
    if (!main.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    main.animate(
      [
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }
    );
  }, [currentPage]);

  return (
    <div className={styles.shell}>
      {/* Skip-to-content link — must be the very first focusable element */}
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>

      <TopNav
        currentPage={currentPage}
        onNavigate={onNavigate}
        isLoggedIn={isLoggedIn}
        onLogout={onLogout}
      />
      <main
        className={styles.main}
        id="main-content"
        tabIndex={-1}
        ref={mainRef}
        aria-label="Main content"
      >
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={['container', styles.footerInner].join(' ')}>
          <div className={styles.footerBrand}>
            <Logo height={34} />
            <p>Write in English, see every mistake marked, and practise the words you get wrong.</p>
          </div>
          {isLoggedIn ? (
            <nav className={styles.footerLinks} aria-label="Footer">
              {[
                ['workspace', 'Write'],
                ['courses', 'Courses'],
                ['explore', 'Explore words'],
                ['practice', 'Practice'],
                ['progress', 'Progress'],
                ['privacy', 'Privacy'],
              ].map(([id, label]) => (
                <button key={id} type="button" onClick={() => onNavigate(id)}>
                  {label}
                </button>
              ))}
              <a href="/how-scrivo-works.html">How Scrivo works</a>
            </nav>
          ) : (
            <nav className={styles.footerLinks} aria-label="Footer">
              <button type="button" onClick={() => onNavigate('signup')}>Create an account</button>
              <button type="button" onClick={() => onNavigate('login')}>Log in</button>
              <button type="button" onClick={() => onNavigate('privacy')}>Privacy</button>
              <a href="/how-scrivo-works.html">How Scrivo works</a>
            </nav>
          )}
          <p className={styles.footerNote}>
            Feedback is generated automatically and can be wrong. Use it as guidance, not as a grade.
          </p>
        </div>
      </footer>
    </div>
  );
}
