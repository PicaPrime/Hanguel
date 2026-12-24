// Sign in with Google, so progress is kept in the learner's account and
// shared between the website and the Android app.
import { useState } from 'react';
import { Link } from 'react-router';
import { t, tx } from '../i18n/index.js';
import { useAccount } from '../state/AccountContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';

export default function AccountPanel() {
  const { available, ready, user, email, status, error, signIn, signOut, deleteAccount, syncNow } = useAccount();
  const { name } = useProfile();
  const [confirmOut, setConfirmOut] = useState(false);
  const [busy, setBusy] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletion, setDeletion] = useState(''); // 'done' | 'failed'

  if (!available || !ready) return null;

  if (!user) {
    return (
      <div className="account" id="account">
        {deletion === 'done' && (
          <p className="status-line status-line--good" role="status">
            {t('Your account has been deleted.')}
          </p>
        )}
        <p>
          {t(
            'Sign in with Google to keep your progress in your account and carry it between this website and the Android app.',
          )}{' '}
          {tx('<link>What’s stored, and how to delete it</link>', { link: <Link to="/privacy" /> })}
        </p>
        <button
          type="button"
          className="btn btn--primary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setDeletion('');
            await signIn();
            setBusy(false);
          }}
        >
          {t('Sign in with Google')}
        </button>
        {error && (
          <p className="status-line status-line--bad" role="alert">
            {t('Sign-in didn’t work: {message}', { message: error })}
          </p>
        )}
      </div>
    );
  }

  const statusLine = {
    idle: null,
    syncing: <p className="status-line status-line--wait">{t('Saving to your account…')}</p>,
    synced: <p className="status-line status-line--good">{t('Saved to your account.')}</p>,
    offline: (
      <p className="status-line status-line--bad">
        {t('Can’t reach your account right now. Your progress is safe on this device and is saved when you’re back online.')}
      </p>
    ),
  }[status];

  return (
    <div className="account" id="account">
      <p>{t('Signed in as {name}.', { name: name ? `${name} (${email})` : email })}</p>
      <div aria-live="polite">{statusLine}</div>
      {unsaved && status === 'offline' && (
        <p className="status-line status-line--bad" role="alert">
          {t('You’re still signed in, because signing out now would lose progress that isn’t in your account yet.')}
        </p>
      )}
      {deletion === 'failed' && (
        <p className="status-line status-line--bad" role="alert">
          {t('Your account wasn’t deleted. Check your internet connection and try again.')}
        </p>
      )}
      {confirmDelete ? (
        <div className="confirm" role="alertdialog" aria-labelledby="delete-q">
          <p id="delete-q">
            {t(
              'Delete your account? Your progress, name, goal and photo are erased from your account and this device. This can’t be undone.',
            )}
          </p>
          <button
            type="button"
            className="btn btn--danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setDeletion((await deleteAccount()) ? 'done' : 'failed');
              setBusy(false);
              setConfirmDelete(false);
            }}
          >
            {busy ? t('Deleting…') : t('Delete account')}
          </button>
          <button
            type="button"
            className="btn btn--quiet"
            disabled={busy}
            autoFocus
            onClick={() => setConfirmDelete(false)}
          >
            {t('Keep my account')}
          </button>
        </div>
      ) : confirmOut ? (
        <div className="confirm" role="alertdialog" aria-labelledby="signout-q">
          <p id="signout-q">{t('Sign out? Your progress stays in your account and is removed from this device.')}</p>
          <button
            type="button"
            className="btn btn--danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setUnsaved(!(await signOut()));
              setBusy(false);
              setConfirmOut(false);
            }}
          >
            {t('Sign out')}
          </button>
          <button type="button" className="btn btn--quiet" onClick={() => setConfirmOut(false)}>
            {t('Stay signed in')}
          </button>
        </div>
      ) : (
        <p className="account__actions">
          {status === 'offline' && (
            <button type="button" className="btn btn--quiet btn--small" onClick={syncNow}>
              {t('Try again')}
            </button>
          )}
          <button type="button" className="btn btn--quiet btn--small" onClick={() => setConfirmOut(true)}>
            {t('Sign out…')}
          </button>
          <button
            type="button"
            className="btn btn--quiet btn--small"
            onClick={() => {
              setDeletion('');
              setConfirmDelete(true);
            }}
          >
            {t('Delete account…')}
          </button>
        </p>
      )}
    </div>
  );
}
