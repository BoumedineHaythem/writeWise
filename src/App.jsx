import React, { useState, useEffect, lazy, Suspense } from 'react';
import { api, getToken } from './api/client';
import './styles/global.css';
import AppShell from './components/AppShell';
import Corvo from './components/Corvo';
import LandingPage from './pages/LandingPage';

// Every page except the landing page loads when it is first opened, so the first visit downloads less.
const SignUpPage = lazy(() => import('./pages/SignUpPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const WritingWorkspacePage = lazy(() => import('./pages/WritingWorkspacePage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const PracticePage = lazy(() => import('./pages/PracticePage'));
const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const CoursePage = lazy(() => import('./pages/CoursePage'));
const MyStoryPage = lazy(() => import('./pages/MyStoryPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const FlashcardsPage = lazy(() => import('./pages/FlashcardsPage'));
const SessionPage = lazy(() => import('./pages/SessionPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const SharedPiecePage = lazy(() => import('./pages/SharedPiecePage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));

// A shared piece opens straight from its link: /share/<token>
const sharedToken = window.location.pathname.match(/^\/share\/([\w-]+)\/?$/)?.[1] ?? null;
import { LearningProvider } from './context/LearningContext';


/** Shown while a page's code downloads: Corvo reading, after a short delay so quick loads don't flash. */
function PageLoading() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 250);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="page-loading" role="status">
      {show && (
        <>
          <Corvo state="thinking" size={96} />
          <span className="sr-only">Loading…</span>
        </>
      )}
    </div>
  );
}

// Once someone is logged in, fetch the pages they use most while the browser is idle.
const prefetchCommonPages = () => {
  const load = () => {
    import('./pages/DashboardPage');
    import('./pages/WritingWorkspacePage');
    import('./pages/PracticePage');
    import('./pages/ProgressPage');
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 4000 });
  else setTimeout(load, 1500);
};

/**
 * Scrivo frontend.
 * Uses a simple local-state page switcher instead of a router
 * to avoid adding extra dependencies. Accounts and data live in the backend (server/).
 */
export default function App() {
  const [page, setPage] = useState(sharedToken ? 'shared' : 'landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [courseId, setCourseId] = useState(null);
  const [courseLesson, setCourseLesson] = useState(null); // a lesson to open on the course page
  const [sessionId, setSessionId] = useState(null);
  const [workspaceLesson, setWorkspaceLesson] = useState(null); // { courseId, lessonId } when writing for a lesson
  const [startPrompt, setStartPrompt] = useState(null); // the first prompt chosen during onboarding
  const [userLevel, setUserLevel] = useState(null); // beginner | intermediate | advanced, from onboarding
  // true while a saved login token is being checked, so we don't flash the logged-out view
  const [restoring, setRestoring] = useState(() => Boolean(getToken()));

  useEffect(() => {
    if (isLoggedIn) prefetchCommonPages();
  }, [isLoggedIn]);

  // Restore a saved login on page load
  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then((user) => {
        setUserName(user.name);
        setUserLevel(user.level ?? null);
        setIsLoggedIn(true);
        if (!sharedToken) setPage(user.onboarded === false ? 'onboarding' : 'dashboard');
      })
      .catch(() => {})
      .finally(() => setRestoring(false));
  }, []);

  // navigate('course', 'writing-emails') opens one course;
  // navigate('workspace', { courseId, lessonId }) opens the editor with a lesson's task;
  // navigate('workspace') is free writing (each has its own saved draft)
  const navigate = (target, param) => {
    // leaving a shared piece: put the address back to the app's root
    if (window.location.pathname !== '/') window.history.replaceState(null, '', '/');
    // Guard: redirect unauthenticated users away from protected pages
    const protected_ = ['onboarding', 'dashboard', 'workspace', 'courses', 'course', 'explore', 'flashcards', 'practice', 'progress', 'session', 'story'];
    if (protected_.includes(target) && !isLoggedIn) {
      setPage('login');
      return;
    }
    // navigate('story', 'short-story') opens My story for a course whose lessons build one story
    // navigate('course', { courseId, lessonId }) opens the course at one lesson
    if (target === 'course' || target === 'story') {
      setCourseId((typeof param === 'object' ? param?.courseId : param) || null);
      setCourseLesson(typeof param === 'object' ? param?.lessonId ?? null : null);
    }
    if (target === 'session') setSessionId(param || null);
    if (target === 'workspace') setWorkspaceLesson(param?.courseId && param?.lessonId ? param : null);
    // navigate('workspace', { prompt }) starts free writing on that prompt (used once, after onboarding)
    setStartPrompt(target === 'workspace' && typeof param?.prompt === 'string' ? param.prompt : null);
    setPage(target);
    // Scroll to top on page change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (user) => {
    setUserName(user.name);
    setUserLevel(user.level ?? null);
    setIsLoggedIn(true);
    // new accounts meet Corvo and choose a level and goal first
    setPage(user.onboarded === false ? 'onboarding' : 'dashboard');
    window.scrollTo({ top: 0 });
  };

  const handleLogout = () => {
    api.logout().catch(() => {});
    try {
      // a draft belongs to the person who wrote it: the free draft and every lesson draft (ww-draft:<course>/<lesson>)
      Object.keys(window.localStorage)
        .filter((k) => k === 'ww-draft' || k.startsWith('ww-draft:'))
        .forEach((k) => window.localStorage.removeItem(k));
    } catch {
      /* storage unavailable */
    }
    setIsLoggedIn(false);
    setUserName('');
    setPage('landing');
    window.scrollTo({ top: 0 });
  };

  const renderPage = () => {
    switch (page) {
      case 'shared':
        return <SharedPiecePage token={sharedToken} onNavigate={navigate} />;
      case 'landing':
        return <LandingPage onNavigate={navigate} onAuthSuccess={handleAuthSuccess} />;
      case 'signup':
        return <SignUpPage onNavigate={navigate} onAuthSuccess={handleAuthSuccess} />;
      case 'login':
        return <LoginPage onNavigate={navigate} onAuthSuccess={handleAuthSuccess} />;
      case 'onboarding':
        return (
          <OnboardingPage
            userName={userName}
            onDone={(user, start) => {
              setUserLevel(user.level ?? null);
              // "Start writing" opens the editor on the chosen prompt; "Skip" goes to the dashboard
              setWorkspaceLesson(null);
              setStartPrompt(start ? start.prompt : null);
              setPage(start ? 'workspace' : 'dashboard');
              window.scrollTo({ top: 0 });
            }}
          />
        );
      case 'dashboard':
        return <DashboardPage onNavigate={navigate} userName={userName} />;
      case 'workspace':
        // key: a new lesson gets a fresh editor
        return (
          <WritingWorkspacePage
            key={workspaceLesson ? `${workspaceLesson.courseId}/${workspaceLesson.lessonId}` : startPrompt ? `start:${startPrompt}` : 'free'}
            lessonRef={workspaceLesson}
            startPrompt={startPrompt}
            userLevel={userLevel}
            onNavigate={navigate}
          />
        );
      case 'progress':
        return <ProgressPage onNavigate={navigate} />;
      case 'practice':
        return <PracticePage onNavigate={navigate} />;
      case 'courses':
        return <CoursesPage onNavigate={navigate} />;
      case 'story':
        return <MyStoryPage key={courseId} courseId={courseId} onNavigate={navigate} />;
      case 'course':
        // key makes a fresh page (and fresh lesson selection) for each course and lesson
        return (
          <CoursePage key={`${courseId}/${courseLesson ?? ''}`} courseId={courseId} lessonId={courseLesson} onNavigate={navigate} />
        );
      case 'session':
        return <SessionPage key={sessionId} sessionId={sessionId} onNavigate={navigate} />;
      case 'privacy':
        return <PrivacyPage onNavigate={navigate} isLoggedIn={isLoggedIn} onAccountDeleted={handleLogout} />;
      case 'explore':
        return <ExplorePage onNavigate={navigate} />;
      case 'flashcards':
        return <FlashcardsPage onNavigate={navigate} />;
      default:
        return <LandingPage onNavigate={navigate} onAuthSuccess={handleAuthSuccess} />;
    }
  };

  return (
    <LearningProvider isLoggedIn={isLoggedIn}>
      <AppShell
        currentPage={page}
        onNavigate={navigate}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
      >
        {restoring ? null : <Suspense fallback={<PageLoading />}>{renderPage()}</Suspense>}
      </AppShell>
    </LearningProvider>
  );
}