// Korean text-to-speech with the browser's built-in voices.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '../state/ProgressContext.jsx';

const SpeechContext = createContext(null);
const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;

const isKorean = (v) => /^ko([-_]|$)/i.test(v.lang);
// Network/neural voices sound far more natural than the old local ones.
const rank = (v) => (/natural|online|neural/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : 2);

export function SpeechProvider({ children }) {
  const { settings, updateSettings } = useProgress();
  const [voices, setVoices] = useState([]);
  const [status, setStatus] = useState(hasTTS ? 'checking' : 'unsupported');
  const [speaking, setSpeaking] = useState('');
  const runId = useRef(0);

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

  const voice = useMemo(
    () => voices.find((v) => v.voiceURI === settings.voiceURI) ?? voices[0] ?? null,
    [voices, settings.voiceURI],
  );

  /** Speak Korean text. Resolves when finished (or interrupted). */
  const speak = useCallback(
    (text, { slow = false } = {}) =>
      new Promise((resolve) => {
        if (!hasTTS || !text) {
          resolve(false);
          return;
        }
        const synth = window.speechSynthesis;
        const id = ++runId.current;
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR';
        if (voice) u.voice = voice;
        u.rate = slow ? Math.max(0.4, settings.rate - 0.35) : settings.rate;
        const done = (ok) => {
          if (runId.current === id) setSpeaking('');
          resolve(ok);
        };
        u.onend = () => done(true);
        u.onerror = () => done(false);
        setSpeaking(text);
        // Chrome drops an utterance queued in the same tick as cancel().
        setTimeout(() => {
          if (runId.current === id) synth.speak(u);
        }, 50);
      }),
    [voice, settings.rate],
  );

  const stop = useCallback(() => {
    runId.current++;
    if (hasTTS) window.speechSynthesis.cancel();
    setSpeaking('');
  }, []);

  const value = useMemo(
    () => ({
      supported: hasTTS,
      status,
      // True only when a Korean voice exists: without one, speech is silent or read in the wrong language.
      audible: status === 'ready',
      voices,
      voice,
      speaking,
      speak,
      stop,
      setVoice: (voiceURI) => updateSettings({ voiceURI }),
    }),
    [status, voices, voice, speaking, speak, stop, updateSettings],
  );
  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>;
}

export function useSpeech() {
  const ctx = useContext(SpeechContext);
  if (!ctx) throw new Error('useSpeech must be used inside <SpeechProvider>');
  return ctx;
}
