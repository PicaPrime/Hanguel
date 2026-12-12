import { useState } from 'react';
import { Link } from 'react-router';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { CloseIcon } from './Icons.jsx';

const KEY = 'hangeul-voice-notice';

/** Says once, quietly, that the device can't speak Korean, with a way to fix it. Can be put away. */
export default function VoiceNotice() {
  const { status } = useSpeech();
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === 'hidden';
    } catch {
      return false;
    }
  });
  if (hidden || (status !== 'no-korean' && status !== 'unsupported')) return null;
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
          ? 'This browser can’t play speech.'
          : 'No Korean voice on this device, so sound is off.'}{' '}
        <Link to="/settings#voice">Add one</Link>
      </p>
      <button type="button" className="notice__close" onClick={hide} aria-label="Hide this message">
        <CloseIcon width={18} height={18} />
      </button>
    </div>
  );
}
