// Korean sound. Recorded clips come first (src/lib/audio.js): every letter,
// syllable and word the app teaches has one, so sound works on devices with no
// Korean voice. Anything without a clip, such as Korean the learner typed, is
// read by the browser's built-in voice, which is also the learner's choice in Settings.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { audioVoice, clipUrl, hasClip, hasClips } from '../lib/audio.js';
import { useProgress } from '../state/ProgressContext.jsx';

const SpeechContext = createContext(null);
const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;
const hasAudio = typeof window !== 'undefined' && typeof Audio !== 'undefined';

const isKorean = (v) => /^ko([-_]|$)/i.test(v.lang);
// Network/neural voices sound far more natural than the old local ones.
const rank = (v) => (/natural|online|neural/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : 2);

// The speed setting was tuned for device voices, which run fast: 0.85 is its
// default. Recordings are made at a natural pace, so the default plays them at 1×.
const DEFAULT_RATE = 0.85;
const clipRate = (rate, slow) => Math.min(1.5, Math.max(0.5, (slow ? 0.7 : 1) * (rate / DEFAULT_RATE)));

// A moment of silence, played once on the first tap so iOS lets later sounds
// start without a tap of their own (sound after an answer, say).
const SILENCE =
  'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

export function SpeechProvider({ children }) {
  const { settings, updateSettings } = useProgress();
  const [voices, setVoices] = useState([]);
  const [status, setStatus] = useState(hasTTS ? 'checking' : 'unsupported');
  const [speaking, setSpeaking] = useState('');
  const runId = useRef(0);
  const player = useRef(null);
  const finish = useRef(null);

  useEffect(() => {
    if (!hasTTS) return undefined;
    const read = () => {
      const all = window.speechSynthesis.getVoices();
      const ko = all.filter(isKorean).sort((a, b) => rank(a) - rank(b));
      setVoices(ko);
      if (ko.length) setStatus('ready');
      else if (all.length) setStatus('no-korean');
    };
    read();
    window.speechSynthesis.addEventListener('voiceschanged', read);
    // Some browsers never fire voiceschanged when there are no voices at all.
    const timer = setTimeout(() => {
      read();
      setStatus((s) => (s === 'checking' ? 'no-korean' : s));
    }, 2500);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', read);
      clearTimeout(timer);
    };
  }, []);

  // One audio element for every clip, unlocked by the first tap anywhere.
  useEffect(() => {
    if (!hasAudio) return undefined;
    const audio = new Audio();
    audio.preload = 'auto';
    if ('preservesPitch' in audio) audio.preservesPitch = true;
    player.current = audio;
    const unlock = () => {
      if (audio.src) return;
      audio.src = SILENCE;
      audio.play().catch(() => {});
    };
    window.addEventListener('pointerdown', unlock, { once: true, capture: true });
    window.addEventListener('keydown', unlock, { once: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
      audio.pause();
    };
  }, []);

  const voice = useMemo(
    () => voices.find((v) => v.voiceURI === settings.voiceURI) ?? voices[0] ?? null,
    [voices, settings.voiceURI],
  );

  const clipVoice = audioVoice(settings.audioVoice);
  const recorded = hasAudio && settings.voiceSource !== 'device' && hasClips(clipVoice);
  const deviceAudible = status === 'ready';

  const speakDevice = useCallback(
    (text, slow, done) => {
      if (!hasTTS) {
        done(false);
        return;
      }
      const synth = window.speechSynthesis;
      const id = runId.current;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      if (voice) u.voice = voice;
      u.rate = slow ? Math.max(0.4, settings.rate - 0.35) : settings.rate;
      u.onend = () => done(true);
      u.onerror = () => done(false);
      // Chrome drops an utterance queued in the same tick as cancel().
      setTimeout(() => {
        if (runId.current === id) synth.speak(u);
      }, 50);
    },
    [voice, settings.rate],
  );

  /** Say Korean text. Resolves when finished or cut off: true if it was heard. */
  const speak = useCallback(
    (text, { slow = false } = {}) =>
      new Promise((resolve) => {
        if (!text) {
          resolve(false);
          return;
        }
        // Whatever was playing is cut off, and its promise resolves now.
        finish.current?.(false);
        const id = ++runId.current;
        player.current?.pause();
        if (hasTTS) window.speechSynthesis.cancel();
        let over = false;
        const done = (ok) => {
          if (over) return;
          over = true;
          if (runId.current === id) setSpeaking('');
          if (finish.current === done) finish.current = null;
          resolve(ok);
        };
        finish.current = done;
        setSpeaking(text);

        const audio = player.current;
        if (recorded && audio && hasClip(clipVoice, text)) {
          audio.src = clipUrl(clipVoice, text);
          audio.playbackRate = clipRate(settings.rate, slow);
          audio.onended = () => done(true);
          // A clip that won't load or play: the device voice says it instead.
          const fallBack = () => {
            if (runId.current === id && !over) speakDevice(text, slow, done);
          };
          audio.onerror = fallBack;
          // Started straight away, inside the tap, so phones allow it.
          audio.play().catch((err) => (err?.name === 'AbortError' ? done(false) : fallBack()));
          return;
        }
        speakDevice(text, slow, done);
      }),
    [recorded, clipVoice, settings.rate, speakDevice],
  );

  const stop = useCallback(() => {
    runId.current++;
    player.current?.pause();
    if (hasTTS) window.speechSynthesis.cancel();
    finish.current?.(false);
    setSpeaking('');
  }, []);

  /** True when this exact text can be heard: it has a clip, or the device has a Korean voice. */
  const canSay = useCallback(
    (text) => (recorded && hasClip(clipVoice, text)) || deviceAudible,
    [recorded, clipVoice, deviceAudible],
  );

  const value = useMemo(
    () => ({
      supported: hasTTS || recorded,
      status,
      // Whether lesson Korean can be heard at all: from recordings, or a Korean device voice.
      audible: recorded || deviceAudible,
      // The device's own voice, needed only for Korean without a recording.
      deviceAudible,
      recorded,
      canSay,
      voices,
      voice,
      speaking,
      speak,
      stop,
      setVoice: (voiceURI) => updateSettings({ voiceURI }),
    }),
    [status, recorded, deviceAudible, canSay, voices, voice, speaking, speak, stop, updateSettings],
  );
  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>;
}

export function useSpeech() {
  const ctx = useContext(SpeechContext);
  if (!ctx) throw new Error('useSpeech must be used inside <SpeechProvider>');
  return ctx;
}
