import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { t } from '../i18n/index.js';
import { useAccount } from '../state/AccountContext.jsx';

/** Log in from any page. Once signed in it opens the account section of the settings, which has sign-out. */
export default function AccountButton() {
  const { available, ready, user, name, email, signIn } = useAccount();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (user) {
    return (
      <Link
        to="/settings#account"
        className="btn btn--quiet btn--small"
        title={t('Signed in as {name}.', { name: name || email })}
      >
        {t('Account')}
      </Link>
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
