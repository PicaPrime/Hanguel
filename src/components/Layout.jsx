import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { ALL_ITEMS } from '../data/lessons.js';
import { num, t, tx } from '../i18n/index.js';
import { AUDIO_VOICES, audioVoice, hasClips } from '../lib/audio.js';
import { isDue } from '../lib/srs.js';
import { useAccount } from '../state/AccountContext.jsx';
import { useProgress } from '../state/ProgressContext.jsx';
import Avatar from './Avatar.jsx';
import LanguageSwitch from './LanguageSwitch.jsx';
import VoiceNotice from './VoiceNotice.jsx';

export default function Layout() {
  const { items, settings, updateSettings } = useProgress();
  const account = useAccount();
  const showProfile = account.available && account.ready;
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

  // The full link names take more room in English than in Bangla, and a review count adds more.
  // Rather than guess a width per language, try the full names and use the short ones when the
  // links would wrap or push the language switch off the line. Measured from the full names each
  // time, inside one frame, so nothing flickers and the choice can't flip back and forth.
  const barRef = useRef(null);
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const fit = () => {
      bar.classList.remove('topbar--compact');
      const brand = bar.querySelector('.brand');
      const links = [...bar.querySelectorAll('.topnav > a')];
      const rows = new Set(links.map((a) => a.offsetTop)).size;
      const dropped = bar.querySelector('.lang-switch').offsetTop >= brand.offsetTop + brand.offsetHeight;
      bar.classList.toggle('topbar--compact', rows > 1 || dropped);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(bar);
    return () => watch.disconnect();
  }, [due, showProfile]);

  return (
    <div className="shell">
      <a href="#main" className="skip">
        {t('Skip to content')}
      </a>
      {/* topbar--compact is set by the fit check above, not by React, so this className stays fixed. */}
      <header className="topbar" ref={barRef}>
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
        <div className="topbar__end">
          <LanguageSwitch />
          {showProfile && (
            <NavLink
              to="/profile"
              className="topbar__profile"
              aria-label={account.user ? t('Your profile') : t('Sign in')}
              title={account.user ? t('Your profile') : t('Sign in')}
            >
              <Avatar />
            </NavLink>
          )}
        </div>
      </header>
      <VoiceNotice />
      <main id="main" className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <p>
          {account.user ? t('Progress is saved to your account.') : t('Progress is saved in this browser only.')}
          {showProfile && !account.user && (
            <> {tx('<link>Sign in</link> to keep it on all your devices.', { link: <Link to="/profile" /> })}</>
          )}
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
