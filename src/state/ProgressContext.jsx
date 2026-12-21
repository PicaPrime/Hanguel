import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { bumpStreak, grade } from '../lib/srs.js';

const KEY = 'hangeul-study:v1';

const initialState = {
  items: {}, // itemId → { box, due, right, wrong, last }
  streak: null, // { count, last }
  visited: {}, // `${lessonId}:${section}` → true
  last: null, // { lessonId, section }: the lesson page seen most recently
  writing: {}, // `${lessonId}:${char}` → times written on the pad (`write:${char}` for letters no lesson teaches)
  saying: {}, // `${lessonId}:${char}` → times said for the homework
  readAloud: {}, // `${lessonId}:${syllable}` → true
  reading: {}, // reading round id → { best, total }: words read first time
  settings: {
    voiceURI: '',
    voiceSource: 'recorded', // 'recorded' clips first, or 'device' for the browser's own voice
    audioVoice: '', // which recorded voice; '' means the default one
    rate: 0.85,
    onDevice: false,
    onScreenKeys: true,
    qwertyMap: true,
    noMic: false,
    noAudio: false,
    hideMap: false, // the app map on the home page
    practice: null, // the last practice choices: { mode, set, size }
  },
  // For syncing with the learner's account (src/lib/sync.js): when anything
  // last changed, when the settings last changed, when progress was last reset,
  // and which account this device's progress belongs to (null: nobody signed in).
  updatedAt: 0,
  settingsAt: 0,
  resetAt: 0,
  owner: null,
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
  const [state, replaceState] = useState(load);

  // Every change the learner makes is stamped, so a merge can tell which copy is newer.
  const setState = useCallback((change) => {
    replaceState((s) => {
      const next = change(s);
      return next === s ? s : { ...next, updatedAt: Date.now() };
    });
  }, []);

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
  }, [setState]);

  const markVisited = useCallback((lessonId, section) => {
    const k = `${lessonId}:${section}`;
    // `last` remembers where the learner was, so Home can take them back there.
    setState((s) =>
      s.visited[k] && s.last?.lessonId === lessonId && s.last?.section === section
        ? s
        : { ...s, visited: { ...s.visited, [k]: true }, last: { lessonId, section } },
    );
  }, [setState]);

  const addWriting = useCallback((lessonId, char) => {
    const k = `${lessonId}:${char}`;
    setState((s) => ({ ...s, writing: { ...s.writing, [k]: (s.writing[k] ?? 0) + 1 } }));
  }, [setState]);

  const addSaying = useCallback((lessonId, char) => {
    const k = `${lessonId}:${char}`;
    setState((s) => ({
      ...s,
      saying: { ...s.saying, [k]: (s.saying[k] ?? 0) + 1 },
      streak: bumpStreak(s.streak),
    }));
  }, [setState]);

  const markReadAloud = useCallback((lessonId, syllable) => {
    const k = `${lessonId}:${syllable}`;
    setState((s) => ({ ...s, readAloud: { ...s.readAloud, [k]: true }, streak: bumpStreak(s.streak) }));
  }, [setState]);

  const finishRound = useCallback((roundId, right, total) => {
    setState((s) => ({
      ...s,
      reading: { ...s.reading, [roundId]: { best: Math.max(right, s.reading[roundId]?.best ?? 0), total } },
      streak: bumpStreak(s.streak),
    }));
  }, [setState]);

  const updateSettings = useCallback((patch) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch }, settingsAt: Date.now() }));
  }, [setState]);

  const resetProgress = useCallback(() => {
    // resetAt tells the account and the learner's other devices to drop what came before.
    setState((s) => ({
      ...initialState,
      settings: s.settings,
      settingsAt: s.settingsAt,
      owner: s.owner,
      resetAt: Date.now(),
    }));
  }, [setState]);

  const value = useMemo(
    () => ({
      ...state,
      record,
      markVisited,
      addWriting,
      addSaying,
      markReadAloud,
      finishRound,
      updateSettings,
      resetProgress,
      // For the account sync only: swaps in a merged copy without stamping it as a new change.
      replaceState,
    }),
    [state, record, markVisited, addWriting, addSaying, markReadAloud, finishRound, updateSettings, resetProgress],
  );
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}
