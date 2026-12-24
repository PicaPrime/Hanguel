import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { t, tx } from '../i18n/index.js';
import { romanize } from '../lib/hangul.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { useProgress } from '../state/ProgressContext.jsx';
import { SpeakerIcon } from './Icons.jsx';
import PracticeSquare from './PracticeSquare.jsx';

/**
 * True when tapping a sound control can't produce Korean speech: `text` has no
 * recording and the device has no Korean voice. Without `text`, true when no
 * Korean can be heard at all. Never silent while the device voice is still loading.
 */
export function useSilent(text) {
  const { status, audible, canSay } = useSpeech();
  if (status === 'checking') return false;
  return text === undefined ? !audible : !canSay(text);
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
  const ref = useRef(null);
  // Beside a control near the right edge, slide left so the page never scrolls sideways.
  useLayoutEffect(() => {
    const over = ref.current.getBoundingClientRect().right + 8 - document.documentElement.clientWidth;
    if (over > 0) ref.current.style.marginLeft = `${-over}px`;
  }, []);
  return (
    <span className="say-off" role="status" ref={ref}>
      {tx('No Korean voice. <link>Add one</link>', { link: <Link to="/settings#voice" /> })}
    </span>
  );
}

/** Round speaker button that reads Korean text aloud. Circles are kept for sound. */
export function SayButton({ text, slow = false, size = 'md', label, className = '' }) {
  const { speak, speaking } = useSpeech();
  const silent = useSilent(text);
  const [told, tell] = useTold();
  if (!text) return null;
  const active = speaking === text;
  const name =
    label ?? (slow ? t('Listen slowly to {label}', { label: text }) : t('Listen to {label}', { label: text }));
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
        aria-label={silent ? t('{name}: unavailable, no Korean voice on this device', { name }) : name}
      >
        {slow ? <span className="icon-btn__word">{t('slow')}</span> : <SpeakerIcon />}
      </button>
      {told && <NoVoice />}
    </span>
  );
}

/** Normal and slow listen buttons side by side. */
export function SayPair({ text, size = 'md' }) {
  if (!text) return null;
  return (
    <span className="say-pair">
      <SayButton text={text} size={size} />
      <SayButton text={text} slow size={size} />
    </span>
  );
}

/** Says a syllable when its key or chip is picked, where the pick itself is the main thing: no voice, no fuss. */
export function useSayPick() {
  const { speak, canSay } = useSpeech();
  const { settings } = useProgress();
  return (text) => {
    if (text && canSay(text) && !settings.noAudio) speak(text);
  };
}

/** A block of Hangul that says `text` when tapped. `onSay` replaces the plain reading of the text. */
export function SayBlock({ as: Tag = 'button', text, label = text, onSay, className = '', children, ...rest }) {
  const { speak, speaking } = useSpeech();
  const silent = useSilent(text);
  const [told, tell] = useTold();
  const name = t('Listen to {label}', { label });
  const say = onSay ?? (() => speak(text));
  return (
    <span className="say-block">
      <Tag
        type="button"
        className={`${className}${speaking === text ? ' is-playing' : ''}`}
        onClick={() => (silent ? tell() : say())}
        aria-label={silent ? t('{name}: unavailable, no Korean voice on this device', { name }) : name}
        {...rest}
      >
        {children}
      </Tag>
      {told && <NoVoice />}
    </span>
  );
}

const SquareButton = (props) => <PracticeSquare as="button" {...props} />;

/**
 * A practice square that says what is written in it when tapped. Takes the same sizes as PracticeSquare.
 * With no `text` (the silent ㅇ) it is a plain square, not a button.
 */
export function SaySquare({ text, label, ...square }) {
  if (!text) return <PracticeSquare {...square} />;
  return <SayBlock as={SquareButton} text={text} label={label} {...square} />;
}

/** Inline Hangul you can tap to hear. With no Korean voice, a tap shows how it sounds in letters instead. */
export function Say({ text, children, className = '' }) {
  const { speak } = useSpeech();
  const silent = useSilent(text);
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
