import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { romanize } from '../lib/hangul.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { SpeakerIcon } from './Icons.jsx';

/** True when tapping a sound control can't produce Korean speech. */
export function useSilent() {
  const { status } = useSpeech();
  return status === 'no-korean' || status === 'unsupported';
}

/** A short message shown beside a sound control that was tapped while no Korean voice exists. */
export function useTold() {
  const [told, setTold] = useState(false);
  useEffect(() => {
    if (!told) return undefined;
    const t = setTimeout(() => setTold(false), 4000);
    return () => clearTimeout(t);
  }, [told]);
  return [told, () => setTold(true)];
}

export function NoVoice() {
  return (
    <span className="say-off" role="status">
      No Korean voice. <Link to="/settings#voice">Add one</Link>
    </span>
  );
}

/** Round speaker button that reads Korean text aloud. Circles are kept for sound. */
export function SayButton({ text, slow = false, size = 'md', label, className = '' }) {
  const { speak, speaking } = useSpeech();
  const silent = useSilent();
  const [told, tell] = useTold();
  const active = speaking === text;
  const name = label ?? `${slow ? 'Listen slowly to' : 'Listen to'} ${text}`;
  return (
    <span className="say-btn">
      <button
        type="button"
        className={`icon-btn icon-btn--sound icon-btn--${size}${slow ? ' icon-btn--slow' : ''}${active ? ' is-playing' : ''}${silent ? ' is-mute' : ''} ${className}`}
        onClick={(e) => {
          e.stopPropagation();
          if (silent) tell();
          else speak(text, { slow });
        }}
        aria-label={silent ? `${name}: unavailable, no Korean voice on this device` : name}
      >
        {slow ? <span className="icon-btn__word">slow</span> : <SpeakerIcon />}
      </button>
      {told && <NoVoice />}
    </span>
  );
}

/** Normal and slow listen buttons side by side. */
export function SayPair({ text, size = 'md' }) {
  return (
    <span className="say-pair">
      <SayButton text={text} size={size} />
      <SayButton text={text} slow size={size} />
    </span>
  );
}

/** Inline Hangul you can tap to hear. With no Korean voice, a tap shows how it sounds in letters instead. */
export function Say({ text, children, className = '' }) {
  const { speak } = useSpeech();
  const silent = useSilent();
  const [shown, setShown] = useState(false);
  return (
    <>
      <button
        type="button"
        lang="ko"
        className={`say ${className}`}
        onClick={() => (silent ? setShown((s) => !s) : speak(text))}
        aria-expanded={silent ? shown : undefined}
      >
        {children ?? text}
      </button>
      {silent && shown && <span className="say__roman"> [{romanize(text)}]</span>}
    </>
  );
}
