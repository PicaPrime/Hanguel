// The flow of one reading round: one introduction screen, then real words to
// read. The state is plain data, so a refresh can pick a round up where it was.
import { t } from '../i18n/index.js';
import { READING_ROUNDS } from '../data/reading.js';
import { checkRoman, normalizeRoman } from './match.js';

export const PHASES = ['intro', 'words', 'done'];

export const startRound = (round) => ({
  phase: 'intro',
  i: 0, // position in the phase's list
  words: round.words.map((w) => w.id),
  log: [], // { id, correct }, first tries then second tries
});

/** How many screens the current phase has. */
export function phaseLength(state) {
  return state.phase === 'words' ? state.words.length : 1;
}

const enter = (state, phase) => ({ ...state, phase, i: 0 });

/** Move the round on. A missed word comes back once, at the end. */
export function roundReducer(state, action) {
  switch (action.type) {
    case 'next': {
      if (state.i + 1 < phaseLength(state)) return { ...state, i: state.i + 1 };
      const next = PHASES[PHASES.indexOf(state.phase) + 1];
      return next ? enter(state, next) : state;
    }
    case 'answer': {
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
