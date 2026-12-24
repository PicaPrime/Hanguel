// Checking typed and spoken answers, with specific feedback instead of a bare "wrong".
import { t, tn } from '../i18n/index.js';
import {
  CHO,
  JUNG,
  ROM_CHO,
  ROM_JONG,
  ROM_JUNG,
  asHeard,
  compareBlocks,
  compose,
  decompose,
  editDistance,
  isConsonant,
  isHangul,
  isVowel,
  jamoSimilarity,
  romanize,
  soundAlike,
  withIeung,
} from './hangul.js';

const SINO_DIGITS = { 0: '영', 1: '일', 2: '이', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구' };

/** Keep only Hangul (and digits), NFC-normalised. */
export const normalizeHangul = (s) => (s ?? '').normalize('NFC').replace(/[^\p{Script=Hangul}0-9]/gu, '');

/** Speech engines often write numbers as digits: 2 → 이, 5 → 오. */
const digitsToHangul = (s) => s.replace(/[0-9]/g, (d) => SINO_DIGITS[d]);

export const normalizeRoman = (s) => (s ?? '').toLowerCase().replace(/[^a-z]/g, '');

/** Every Hangul spelling we accept for an item. */
export function hangulTargets(item) {
  const forms = new Set([item.hangul]);
  if (item.kind !== 'word') forms.add(item.syllable); // ㅏ or 아, ㄱ or 가
  // A final sound has several spellings: 앋, 앗 and 앚 can't be told apart.
  if (item.kind === 'final') for (const x of item.letter.spelled) forms.add(x).add(compose('ㅇ', 'ㅏ', x));
  return [...forms].map(normalizeHangul);
}

const PART_NAMES = { consonant: t('first consonant'), vowel: t('vowel'), final: t('final consonant') };
const ORDINALS = [t('1st'), t('2nd'), t('3rd'), t('4th'), t('5th')];
const ordinal = (n) => ORDINALS[n] ?? t('{n}th', { n: n + 1 });

/** A sentence that says exactly which part of which block differs. */
export function explainDifference(target, attempt) {
  if (!attempt) return '';
  const T = [...target];
  const A = [...attempt];
  if (T.length !== A.length) {
    return tn(
      T.length,
      '“{target}” has {n} block; your answer has {got}.',
      '“{target}” has {n} blocks; your answer has {got}.',
      {
        target,
        got: A.length,
      },
    );
  }
  const notes = compareBlocks(target, attempt)
    .map((b, i) => {
      if (b.ok || !b.wrong?.length) return null;
      return b.wrong
        .map((w) => {
          const values = {
            part: PART_NAMES[w.part],
            nth: ordinal(i),
            want: w.want || t('empty'),
            got: w.got || t('empty'),
          };
          return T.length > 1
            ? t('the {part} in the {nth} block should be {want}, not {got}', values)
            : t('the {part} should be {want}, not {got}', values);
        })
        .join(t(', and '));
    })
    .filter(Boolean);
  if (!notes.length) return '';
  const text = notes.join('; ');
  return t('{text}.', { text: text.charAt(0).toUpperCase() + text.slice(1) });
}

/** Typed Hangul answer. */
export function checkHangul(input, item) {
  const answer = normalizeHangul(input);
  if (!answer) return { status: 'empty' };
  const targets = hangulTargets(item);
  if (targets.includes(answer)) {
    if (item.kind === 'final' && answer !== item.hangul && answer !== item.syllable) {
      return { status: 'correct', detail: t('{answer} makes the same sound as {letter} here.', { answer, letter: item.hangul }) };
    }
    return { status: 'correct' };
  }
  // Vowel items: typing the bare vowel without ㅇ is close but not a full syllable.
  if (item.kind === 'vowel' && answer.length === 1 && decompose(answer)?.jung === item.hangul) {
    return { status: 'correct' };
  }
  const target = item.kind === 'word' ? item.hangul : item.syllable;
  // Double consonants are one key, not the basic letter typed twice.
  const basic = item.letter?.doubled;
  if (basic && answer === basic + basic) {
    return { status: 'wrong', detail: `${item.hangul} is one letter: press Shift and ${basic}, not ${basic} twice.` };
  }
  // Consonant items: a different bare consonant gets named with its sound.
  if ((item.kind === 'consonant' || item.kind === 'final') && answer.length === 1 && isConsonant(answer)) {
    const sound = (c) => (item.kind === 'final' && ROM_JONG[c]) || ROM_CHO[c] || t('silent');
    return {
      status: 'wrong',
      detail: t('You typed {typed} [{typedSound}]; this one is {wanted} [{wantedSound}].', {
        typed: answer,
        typedSound: sound(answer),
        wanted: item.hangul,
        wantedSound: sound(item.hangul),
      }),
    };
  }
  // A bare vowel (ㅓ) is read as its syllable (어) so the difference can be named.
  const asSyllables = [...answer].map((ch) => (isVowel(ch) ? withIeung(ch) : ch)).join('');
  if (item.kind === 'vowel' && answer.length === 1) {
    const got = decompose(asSyllables)?.jung;
    if (got && got !== item.hangul) {
      return {
        status: 'wrong',
        detail: t('You typed {typed} [{typedSound}]; this one is {wanted} [{wantedSound}].', {
          typed: got,
          typedSound: ROM_JUNG[got],
          wanted: item.hangul,
          wantedSound: ROM_JUNG[item.hangul],
        }),
      };
    }
  }
  if (asSyllables === target) {
    const bare = [...answer].find(isVowel);
    return {
      status: 'wrong',
      detail: t('A vowel never stands alone in a word: write {block}, not {bare}.', { block: withIeung(bare), bare }),
    };
  }
  const detail = explainDifference(target, asSyllables);
  if (detail && asHeard(asSyllables) === asHeard(target)) {
    return {
      status: 'wrong',
      detail: `${detail} ${t('The two sound the same, so the spelling has to be learned with the word.')}`,
    };
  }
  if (detail) return { status: 'wrong', detail };
  const T = [...target];
  return {
    status: 'wrong',
    detail:
      T.length > 1
        ? t('Write it as {n} blocks, each a consonant with its vowel: {blocks}.', {
            n: T.length,
            blocks: T.join(' + '),
          })
        : item.kind === 'consonant'
          ? t('Type {letter} on its own, or with ㅏ as one block: {target}.', { letter: item.hangul, target })
          : t('Write ㅇ and the vowel together in one block: {target}.', { target }),
  };
}

/** Typed answer to a sound. A spelling that sounds the same (에 for 애) counts softly: the ear can't tell them apart. */
export function checkDictation(input, item) {
  const r = checkHangul(input, item);
  if (r.status !== 'wrong') return r;
  const heard = soundAlike(normalizeHangul(input));
  if (!hangulTargets(item).some((target) => soundAlike(target) === heard)) return r;
  const word = item.kind === 'word' ? item.hangul : item.syllable;
  return { status: 'correct', soft: true, detail: t('It sounds the same, but here it’s spelled {word}.', { word }) };
}

/** Syllables by their romanization, for a set of final consonants: “yo” → 요. */
const syllablesByRoman = (finals) => {
  const map = new Map();
  for (const jong of finals) {
    for (const cho of CHO) {
      for (const jung of JUNG) {
        const s = compose(cho, jung, jong);
        const r = romanize(s);
        if (!map.has(r)) map.set(r, s);
      }
    }
  }
  return map;
};
const OPEN_SYLLABLES = syllablesByRoman(['']);
// Every final consonant is said like one of these seven.
const ALL_SYLLABLES = syllablesByRoman(['', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅇ']);
const LONGEST_ROMAN = Math.max(...[...ALL_SYLLABLES.keys()].map((r) => r.length));

/**
 * Read a romanized answer as syllables, using the learner's own hyphens or
 * spaces when given, otherwise the split that best matches the target.
 * Returns one { roman, hangul } per block, or null if it can't be read.
 */
function readSyllables(raw, wantRomans, syllables) {
  const n = wantRomans.length;
  const pieces = (raw ?? '')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean);
  const asBlocks = (parts) => parts.map((r) => ({ roman: r, hangul: syllables.get(r) }));
  if (pieces.length === n && pieces.every((p) => syllables.has(p))) return asBlocks(pieces);
  const text = pieces.join('');
  let best = null;
  const walk = (rest, parts) => {
    if (parts.length === n) {
      if (rest) return;
      const misses = parts.filter((p, i) => p !== wantRomans[i]).length;
      if (!best || misses < best.misses) best = { parts: [...parts], misses };
      return;
    }
    for (let len = 1; len <= Math.min(LONGEST_ROMAN, rest.length); len++) {
      const head = rest.slice(0, len);
      if (syllables.has(head)) walk(rest.slice(len), [...parts, head]);
    }
  };
  walk(text, []);
  return best ? asBlocks(best.parts) : null;
}

/**
 * Typed romanization. A slip that turns into another real syllable (yoyu for
 * yo-yo) is a wrong vowel, never a typo, and the answer says which block
 * differs. Other one-letter slips in longer answers count, but only softly.
 */
export function checkRoman(input, item) {
  const answer = normalizeRoman(input);
  if (!answer) return { status: 'empty' };
  const targets = [item.roman, ...(item.romanAlt ?? [])].map(normalizeRoman);
  if (targets.includes(answer)) return { status: 'correct' };

  const word = item.kind === 'word' ? item.hangul : item.syllable;
  const blocks = [...word];
  const wantRomans = blocks.map((b) => romanize(b));
  // Syllables with a final consonant (김) only come into it when the word has one.
  const closed = blocks.some((b) => decompose(b)?.jong);
  const read = readSyllables(input, wantRomans, closed ? ALL_SYLLABLES : OPEN_SYLLABLES);
  if (read) {
    const notes = read
      .map((got, i) => {
        if (got.roman === wantRomans[i]) return null;
        const values = { nth: ordinal(i), want: wantRomans[i], block: blocks[i], got: got.roman, gotBlock: got.hangul };
        return blocks.length > 1
          ? t('The {nth} block is “{want}” ({block}), not “{got}” ({gotBlock}).', values)
          : t('It’s “{want}” ({block}), not “{got}” ({gotBlock}).', values);
      })
      .filter(Boolean);
    if (notes.length) return { status: 'wrong', detail: notes.join(' ') };
  }

  const nearest = Math.min(...targets.map((t) => editDistance(t, answer)));
  if (nearest === 1 && answer.length >= 4) {
    return { status: 'correct', soft: true, detail: t('Watch the spelling: it’s “{roman}”.', { roman: item.roman }) };
  }
  const detail =
    blocks.length > 1
      ? t('Read it one block at a time: {blocks}.', {
          blocks: blocks.map((b, i) => `${b} “${wantRomans[i]}”`).join(', '),
        })
      : t('{word} is written “{roman}”.', { word, roman: wantRomans[0] });
  return { status: 'wrong', detail };
}

/**
 * Spoken answer: the recogniser gives several guesses. Correct if any guess
 * matches; otherwise report the closest guess and how it differs.
 */
export function checkSpeech(alternatives, item) {
  const guesses = (alternatives ?? []).map((a) => digitsToHangul(normalizeHangul(a))).filter(Boolean);
  if (!guesses.length) return { status: 'empty', heard: '' };

  const targets = [...hangulTargets(item), ...(item.speech ?? []).map((s) => digitsToHangul(normalizeHangul(s)))];
  const target = item.kind === 'word' ? item.hangul : item.syllable;
  // 왜 and 외 sound the same, and so do 낮 and 낫, so the recogniser may write either.
  const bySound = (text) => asHeard(soundAlike(text));
  const sounds = targets.map(bySound);
  const hit = guesses.find((g) => sounds.includes(bySound(g)));
  if (hit) return { status: 'correct', heard: hit };

  // Some engines join a repeated word or add filler; accept a guess that contains the word.
  const contains = target.length > 1 && guesses.find((g) => g.length <= target.length + 2 && g.includes(target));
  if (contains) return { status: 'correct', heard: contains };

  const best = guesses.map((g) => ({ g, score: jamoSimilarity(target, g) })).sort((a, b) => b.score - a.score)[0];
  const heard = best.g;
  return {
    status: best.score >= 0.6 ? 'close' : 'wrong',
    heard,
    heardRoman: [...heard].every(isHangul) ? romanize(heard) : '',
    score: best.score,
    detail: explainDifference(target, heard),
  };
}
