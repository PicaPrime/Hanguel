import { useState } from 'react';
import { Link } from 'react-router';
import { t } from '../i18n/index.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { CloseIcon } from './Icons.jsx';

const KEY = 'hangeul-voice-notice';

/** Says once, quietly, that the device can't speak Korean, with a way to fix it. Can be put away. */
export default function VoiceNotice() {
  // Recordings cover the lessons, so a missing device voice only matters without them.
  const { status, recorded } = useSpeech();
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === 'hidden';
    } catch {
      return false;
    }
  });
  if (hidden || recorded || (status !== 'no-korean' && status !== 'unsupported')) return null;
  const hide = () => {
    setHidden(true);
    try {
      sessionStorage.setItem(KEY, 'hidden');
    } catch {
      // Not stored: it comes back on the next page load, which is harmless.
    }
  };
  return (
    <div className="notice" role="status">
      <p>
        {status === 'unsupported'
          ? t('This browser can’t play speech.')
          : t('No Korean voice on this device, so sound is off.')}{' '}
        <Link to="/settings#voice">{t('Add one')}</Link>
      </p>
      <button type="button" className="notice__close" onClick={hide} aria-label={t('Hide this message')}>
        <CloseIcon width={18} height={18} />
      </button>
    </div>
  );
}
