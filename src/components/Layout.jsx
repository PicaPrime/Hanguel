import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { ALL_ITEMS, getLesson } from '../data/lessons.js';
import { isDue } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';
import VoiceNotice from './VoiceNotice.jsx';

export default function Layout() {
  const { items } = useProgress();
  const { pathname, hash } = useLocation();
  const due = ALL_ITEMS.filter((i) => isDue(items[i.id])).length;
  const lesson = getLesson(pathname.match(/^\/lesson\/([^/]+)/)?.[1]);

  // New page: start at the top (or at the #section asked for).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="shell">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Hangeul practice, home">
          <span className="brand__mark" lang="ko" aria-hidden="true">
            한
          </span>
          <span className="brand__name">Hangeul practice</span>
        </Link>
        <nav className="topnav" aria-label="Main">
          <NavLink to="/" end>
            Lessons
          </NavLink>
          <NavLink to="/review">
            Review
            {due > 0 && (
              <span className="badge" aria-label={`${due} due`}>
                {due}
              </span>
            )}
          </NavLink>
          <NavLink to="/settings">Voice &amp; settings</NavLink>
        </nav>
      </header>
      <VoiceNotice />
      <main id="main" className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <p>
          {lesson ? `Lesson ${lesson.number} follows ${lesson.source}.` : 'The lessons follow Sadia’s class handouts.'}{' '}
          Progress is saved in this browser only.
        </p>
      </footer>
    </div>
  );
}
