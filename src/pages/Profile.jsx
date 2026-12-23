import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import AccountPanel from '../components/AccountPanel.jsx';
import Avatar from '../components/Avatar.jsx';
import { ALL_ITEMS, getLesson, isLetterItem } from '../data/lessons.js';
import { t, tn } from '../i18n/index.js';
import { currentStreak, stage } from '../lib/srs.js';
import { useAccount } from '../state/AccountContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { useProgress } from '../state/ProgressContext.jsx';

export default function Profile() {
  const { available, ready, user } = useAccount();
  const { status, refresh } = useProfile();

  // It may have been changed on another device since the app opened.
  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!ready) return null;

  return (
    <div className="settings">
      <h1>{t('Your profile')}</h1>
      {user && status === 'error' && (
        <div className="account">
          <p className="status-line status-line--bad" role="alert">
            {t('Your profile couldn’t be loaded, so it can’t be changed right now.')}
          </p>
          <button type="button" className="btn btn--quiet btn--small" onClick={refresh}>
            {t('Try again')}
          </button>
        </div>
      )}
      {user && (
        <>
          <Photo />
          <Details />
        </>
      )}
      <Progress />
      <section className="panel" aria-labelledby="account-title">
        <h2 id="account-title">{t('Account')}</h2>
        {available ? <AccountPanel /> : <p>{t('Accounts aren’t turned on in this version of the app.')}</p>}
      </section>
    </div>
  );
}

function Photo() {
  const { status, ownPhoto, googlePhoto, savePhoto, removePhoto } = useProfile();
  const picker = useRef(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // 'saved' | 'unreadable' | 'failed'

  const run = async (change) => {
    setBusy(true);
    setResult(null);
    try {
      setResult((await change()) === false ? 'unreadable' : 'saved');
    } catch {
      setResult('failed');
    }
    setBusy(false);
  };

  return (
    <section className="panel" aria-labelledby="photo-title">
      <h2 id="photo-title">{t('Photo')}</h2>
      <div className="profile-photo">
        <Avatar size="lg" />
        <div className="account">
          <div className="account__actions">
            <button
              type="button"
              className="btn btn--quiet"
              disabled={busy || status !== 'ready'}
              onClick={() => picker.current.click()}
            >
              {ownPhoto ? t('Change photo') : t('Choose a photo')}
            </button>
            {ownPhoto && (
              <button
                type="button"
                className="btn btn--quiet"
                disabled={busy || status !== 'ready'}
                onClick={() => run(removePhoto)}
              >
                {googlePhoto ? t('Use my Google photo') : t('Remove photo')}
              </button>
            )}
          </div>
          <input
            ref={picker}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const [file] = e.target.files;
              e.target.value = ''; // so the same file can be picked again
              if (file) run(() => savePhoto(file));
            }}
          />
          <p className="note">{t('The middle of the picture is used. Only you can see your photo.')}</p>
          <div aria-live="polite">
            {busy && <p className="status-line status-line--wait">{t('Saving photo…')}</p>}
            {result === 'saved' && <p className="status-line status-line--good">{t('Photo saved.')}</p>}
            {result === 'unreadable' && (
              <p className="status-line status-line--bad">
                {t('This file can’t be opened as a picture. Choose a JPG, PNG or WebP photo.')}
              </p>
            )}
            {result === 'failed' && (
              <p className="status-line status-line--bad">
                {t('Your photo wasn’t saved. Check your internet connection and try again.')}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Details() {
  const { status, name, goal, saveDetails } = useProfile();
  // Only what the learner has typed, so a refresh in the background can't wipe it.
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'failed'
  const values = { name, goal, ...draft };
  const changed = values.name !== name || values.goal !== goal;

  const edit = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    setSaving('idle');
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving('saving');
    try {
      await saveDetails(values);
      setDraft({});
      setSaving('saved');
    } catch {
      setSaving('failed');
    }
  };

  return (
    <section className="panel" aria-labelledby="details-title">
      <h2 id="details-title">{t('About you')}</h2>
      <form className="profile-form" onSubmit={save}>
        <p className="field">
          <label htmlFor="profile-name">{t('Name')}</label>
          <input
            id="profile-name"
            type="text"
            autoComplete="name"
            maxLength={60}
            value={values.name}
            onChange={(e) => edit({ name: e.target.value })}
          />
        </p>
        <p className="field">
          <label htmlFor="profile-goal">{t('Why you’re learning Korean')}</label>
          <textarea
            id="profile-goal"
            rows={3}
            maxLength={300}
            value={values.goal}
            onChange={(e) => edit({ goal: e.target.value })}
          />
        </p>
        <button
          type="submit"
          className="btn btn--primary"
          disabled={!changed || saving === 'saving' || status !== 'ready'}
        >
          {t('Save profile')}
        </button>
        <div aria-live="polite">
          {saving === 'saving' && <p className="status-line status-line--wait">{t('Saving profile…')}</p>}
          {saving === 'saved' && <p className="status-line status-line--good">{t('Profile saved.')}</p>}
          {saving === 'failed' && (
            <p className="status-line status-line--bad">
              {t('Your profile wasn’t saved. Check your internet connection and try again.')}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

function Progress() {
  const { items, streak, last } = useProgress();
  const days = currentStreak(streak);
  const letters = ALL_ITEMS.filter(isLetterItem);
  const words = ALL_ITEMS.filter((i) => !isLetterItem(i));
  const known = (list) => list.filter((i) => stage(items[i.id]) === 'known').length;
  const lesson = last && getLesson(last.lessonId);

  return (
    <section className="panel" aria-labelledby="progress-title">
      <h2 id="progress-title">{t('Your progress')}</h2>
      <dl className="profile-stats">
        <div>
          <dt>{t('Practice streak')}</dt>
          <dd>{days > 0 ? tn(days, '{n} day in a row.', '{n} days in a row.') : t('Practise today to start one.')}</dd>
        </div>
        <div>
          <dt>{t('Letters')}</dt>
          <dd>{t('{known} of {total} known', { known: known(letters), total: letters.length })}</dd>
        </div>
        <div>
          <dt>{t('Words')}</dt>
          <dd>{t('{known} of {total} known', { known: known(words), total: words.length })}</dd>
        </div>
      </dl>
      {lesson && (
        <Link to={`/lesson/${lesson.id}/${last.section}`} className="btn btn--quiet">
          {t('Continue lesson {number}', { number: lesson.number })}
        </Link>
      )}
    </section>
  );
}
