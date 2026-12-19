// The flow of one reading round: meet the letters, check their sounds, see the
// keyword built, then read real words. The state is plain data, so a refresh
// can pick a round up where it was.
import { t } from '../i18n/index.js';
import { lettersBefore, READING_ROUNDS } from '../data/reading.js';
import { checkRoman, normalizeRoman } from './match.js';

export const PHASES = ['intro', 'letters', 'check', 'keyword', 'words', 'done'];
const REVIEW_LETTERS = 3; // earlier letters mixed into each sound check

const shuffle = (arr) =>
  arr
    .map((v) => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]);

export function startRound(round) {
  const review = shuffle(lettersBefore(round)).slice(0, REVIEW_LETTERS);
  return {
    phase: 'intro',
    i: 0, // position in the phase's list
    letters: shuffle([...round.letters, ...review]), // what the sound check asks
    words: round.words.map((w) => w.id),
    log: [], // words only: { id, correct }, first tries then second tries
  };
}

/** How many screens the current phase has. */
export function phaseLength(state, round) {
  if (state.phase === 'letters') return round.letters.length;
  if (state.phase === 'check') return state.letters.length;
  if (state.phase === 'words') return state.words.length;
  return 1;
}

const enter = (state, phase) => ({ ...state, phase, i: 0 });

/**
 * Move the round on. A missed letter is asked again until it's right; a missed
 * word comes back once, at the end.
 */
export function roundReducer(state, action) {
  switch (action.type) {
    case 'next': {
      if (state.i + 1 < phaseLength(state, action.round)) return { ...state, i: state.i + 1 };
      const next = PHASES[PHASES.indexOf(state.phase) + 1];
      return next ? enter(state, next) : state;
    }
    case 'back': {
      if (state.i > 0) return { ...state, i: state.i - 1 };
      return state.phase === 'letters' ? enter(state, 'intro') : state;
    }
    case 'answer': {
      if (state.phase === 'check') {
        return action.correct ? state : { ...state, letters: [...state.letters, state.letters[state.i]] };
      }
      const id = state.words[state.i];
      const firstTry = !state.log.some((l) => l.id === id);
      return {
        ...state,
        log: [...state.log, { id, correct: action.correct }],
        words: !action.correct && firstTry ? [...state.words, id] : state.words,
      };
    }
    case 'restart':
      return startRound(action.round);
    default:
      return state;
  }
}

/** Four letters to choose from: ones already met, topped up from later rounds. */
export function soundOptions(answer, round) {
  const met = shuffle([...lettersBefore(round), ...round.letters].filter((c) => c !== answer));
  const later = READING_ROUNDS.filter((r) => r.number > round.number).flatMap((r) => r.letters);
  return shuffle([answer, ...[...met, ...later].slice(0, 3)]);
}

/**
 * Check how a word was read. Typing the English word (coffee for 커피) also
 * counts, because the only way there is to read it; the answer then shows the
 * sounds as written.
 */
export function checkReading(input, word) {
  const exact = checkRoman(input, word);
  if (exact.status === 'empty' || (exact.status === 'correct' && !exact.soft)) return exact;
  const known = word.also.map(normalizeRoman);
  if (known.includes(normalizeRoman(input))) {
    return {
      status: 'correct',
      detail: t('You recognised the word. Block by block it’s “{roman}”.', { roman: word.roman }),
    };
  }
  return exact;
}

/** The first round not finished yet, or null when all are done. */
export const nextRound = (reading) => READING_ROUNDS.find((r) => !reading[r.id]) ?? null;
