import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { ALL_ITEMS } from '../data/lessons.js';
import { num, t, tx } from '../i18n/index.js';
import { AUDIO_VOICES, audioVoice, hasClips } from '../lib/audio.js';
import { isDue } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';
import LanguageSwitch from './LanguageSwitch.jsx';
import VoiceNotice from './VoiceNotice.jsx';

export default function Layout() {
  const { items, settings, updateSettings } = useProgress();
  // Recorded clips are published with the app, so their credit shows whenever they exist.
  const clipVoice = audioVoice(settings.audioVoice);
  const credit = hasClips(clipVoice) ? AUDIO_VOICES[clipVoice].credit : null;
  const { pathname, hash, key } = useLocation();
  const due = ALL_ITEMS.filter((i) => isDue(items[i.id])).length;

  // New page: start at the top (or at the #section asked for, again if its link is used twice).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, hash && key]);

  // The map and the lessons are two parts of the home page, so only one is marked as current.
  const onMap = pathname === '/' && hash === '#map';
  const onLessons = pathname === '/' && !onMap;

  return (
    <div className="shell">
      <a href="#main" className="skip">
        {t('Skip to content')}
      </a>
      <header className="topbar">
        <Link to="/" className="brand" aria-label={t('Hangeul practice, home')}>
          <span className="brand__mark" lang="ko" aria-hidden="true">
            한
          </span>
          <span className="brand__name">{t('Hangeul practice')}</span>
        </Link>
        <nav className="topnav" aria-label={t('Main')}>
          <Link
            to="/#map"
            className={onMap ? 'active' : undefined}
            aria-current={onMap ? 'true' : undefined}
            onClick={() => updateSettings({ hideMap: false })}
          >
            <span className="topnav__long">{t('App map')}</span>
            <span className="topnav__short">{t('Map')}</span>
          </Link>
          <Link
            to="/#lessons"
            className={onLessons ? 'active' : undefined}
            aria-current={onLessons ? 'true' : undefined}
          >
            {t('Lessons')}
          </Link>
          <NavLink to="/read">
            <span className="topnav__long">{t('Learn to read')}</span>
            <span className="topnav__short">{t('Read')}</span>
          </NavLink>
          <NavLink to="/write">
            <span className="topnav__long">{t('Learn writing')}</span>
            <span className="topnav__short">{t('Write')}</span>
          </NavLink>
          <NavLink to="/review">
            {t('Review')}
            {due > 0 && (
              <span className="badge" aria-label={t('{n} due', { n: due })}>
                {num(due)}
              </span>
            )}
          </NavLink>
          <NavLink to="/roadmap">{t('Roadmap')}</NavLink>
          <NavLink to="/settings">
            <span className="topnav__long">{t('Voice & settings')}</span>
            <span className="topnav__short">{t('Settings')}</span>
          </NavLink>
        </nav>
        <LanguageSwitch />
      </header>
      <VoiceNotice />
      <main id="main" className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <p>
          {t('Progress is saved in this browser only.')}
          {credit && (
            <>
              {' '}
              {tx('Korean voice ({name}) by {link}.', {
                name: AUDIO_VOICES[clipVoice].label,
                link: (
                  <a href={credit.url} target="_blank" rel="noreferrer">
                    {credit.name}
                  </a>
                ),
              })}
            </>
          )}
        </p>
      </footer>
    </div>
  );
}
