import React, { useEffect, useRef } from 'react';
import TopNav from './TopNav';
import Logo from './Logo';
import styles from './AppShell.module.css';

export default function AppShell({ currentPage, onNavigate, isLoggedIn, onLogout, children }) {
  const mainRef = useRef(null);

  // Move keyboard focus to main content after every page navigation
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.focus({ preventScroll: true });
    }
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
            </nav>
          ) : (
            <nav className={styles.footerLinks} aria-label="Footer">
              <button type="button" onClick={() => onNavigate('signup')}>Create an account</button>
              <button type="button" onClick={() => onNavigate('login')}>Log in</button>
              <button type="button" onClick={() => onNavigate('privacy')}>Privacy</button>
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
