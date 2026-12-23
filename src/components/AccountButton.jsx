import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { t } from '../i18n/index.js';
import { useAccount } from '../state/AccountContext.jsx';
import Avatar from './Avatar.jsx';

/** Log in from any page. Once signed in it becomes the learner's photo, which opens their profile and sign-out. */
export default function AccountButton() {
  const { available, ready, user, signIn } = useAccount();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (user) {
    return (
      <NavLink to="/profile" className="topbar__profile" aria-label={t('Your profile')} title={t('Your profile')}>
        <Avatar />
      </NavLink>
    );
  }

  return (
    <button
      type="button"
      className="btn btn--quiet btn--small"
      disabled={busy || !ready}
      onClick={async () => {
        // The account section explains what went wrong, or that this copy has no accounts yet.
        if (!available) return navigate('/settings#account');
        setBusy(true);
        const started = await signIn();
        setBusy(false);
        if (!started) navigate('/settings#account');
      }}
    >
      {t('Log in')}
    </button>
  );
}
