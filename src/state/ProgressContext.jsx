import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { bumpStreak, grade } from '../lib/srs.js';

const KEY = 'hangeul-study:v1';

const initialState = {
  items: {}, // itemId → { box, due, right, wrong, last }
  streak: null, // { count, last }
  visited: {}, // `${lessonId}:${section}` → true
  last: null, // { lessonId, section }: the lesson page seen most recently
  writing: {}, // `${lessonId}:${char}` → times written on the pad
  readAloud: {}, // `${lessonId}:${syllable}` → true
  settings: {
    voiceURI: '',
    rate: 0.85,
    onDevice: false,
    onScreenKeys: true,
    qwertyMap: true,
    noMic: false,
    noAudio: false,
    practice: null, // the last practice choices: { mode, set, size }
  },
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved) return initialState;
    return { ...initialState, ...saved, settings: { ...initialState.settings, ...saved.settings } };
  } catch {
    return initialState;
  }
}

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked (private mode): progress lasts for this visit only.
    }
  }, [state]);

  const record = useCallback((itemId, correct, opts) => {
    setState((s) => ({
      ...s,
      items: { ...s.items, [itemId]: grade(s.items[itemId], correct, Date.now(), opts) },
      streak: bumpStreak(s.streak),
    }));
  }, []);

  const markVisited = useCallback((lessonId, section) => {
    const k = `${lessonId}:${section}`;
    // `last` remembers where the learner was, so Home can take them back there.
    setState((s) =>
      s.visited[k] && s.last?.lessonId === lessonId && s.last?.section === section
        ? s
        : { ...s, visited: { ...s.visited, [k]: true }, last: { lessonId, section } },
    );
  }, []);

  const addWriting = useCallback((lessonId, char) => {
    const k = `${lessonId}:${char}`;
    setState((s) => ({ ...s, writing: { ...s.writing, [k]: (s.writing[k] ?? 0) + 1 } }));
  }, []);

  const markReadAloud = useCallback((lessonId, syllable) => {
    const k = `${lessonId}:${syllable}`;
    setState((s) => ({ ...s, readAloud: { ...s.readAloud, [k]: true }, streak: bumpStreak(s.streak) }));
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((s) => ({ ...initialState, settings: s.settings }));
  }, []);

  const value = useMemo(
    () => ({ ...state, record, markVisited, addWriting, markReadAloud, updateSettings, resetProgress }),
    [state, record, markVisited, addWriting, markReadAloud, updateSettings, resetProgress],
  );
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}
