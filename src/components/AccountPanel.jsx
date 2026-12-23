// Sign in with Google, so progress is kept in the learner's account and
// shared between the website and the Android app.
import { useState } from 'react';
import { t } from '../i18n/index.js';
import { useAccount } from '../state/AccountContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';

export default function AccountPanel() {
  const { available, ready, user, email, status, error, signIn, signOut, syncNow } = useAccount();
  const { name } = useProfile();
  const [confirmOut, setConfirmOut] = useState(false);
  const [busy, setBusy] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  if (!available || !ready) return null;

  if (!user) {
    return (
      <div className="account" id="account">
        <p>
          {t(
            'Sign in with Google to keep your progress in your account and carry it between this website and the Android app.',
          )}
        </p>
        <button
          type="button"
          className="btn btn--primary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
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
      {confirmOut ? (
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
        </p>
      )}
    </div>
  );
}
