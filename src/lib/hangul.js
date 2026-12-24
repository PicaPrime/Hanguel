// Hangul utilities: compose and split syllable blocks, assemble keystrokes
// into blocks (the way a Korean keyboard does), and compare two words jamo by jamo.

const S_BASE = 0xac00;
const S_LAST = 0xd7a3;
const V_COUNT = 21;
const T_COUNT = 28;
const N_COUNT = V_COUNT * T_COUNT;

export const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
export const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
export const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

// Vowels typed as two keys on a standard (dubeolsik) keyboard.
const VOWEL_PAIRS = { 'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ', 'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ', 'ㅡㅣ': 'ㅢ' };
const FINAL_PAIRS = {
  'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ', 'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ',
  'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ', 'ㅂㅅ': 'ㅄ',
};
const SPLIT = Object.fromEntries(
  [...Object.entries(VOWEL_PAIRS), ...Object.entries(FINAL_PAIRS)].map(([pair, joined]) => [joined, [...pair]]),
);

export const isSyllable = (ch) => {
  const c = ch.charCodeAt(0);
  return c >= S_BASE && c <= S_LAST;
};
export const isConsonant = (ch) => {
  const c = ch.charCodeAt(0);
  return c >= 0x3131 && c <= 0x314e;
};
export const isVowel = (ch) => {
  const c = ch.charCodeAt(0);
  return c >= 0x314f && c <= 0x3163;
};
export const isJamo = (ch) => isConsonant(ch) || isVowel(ch);
export const isHangul = (ch) => isSyllable(ch) || isJamo(ch);

export function compose(cho, jung, jong = '') {
  const l = CHO.indexOf(cho);
  const v = JUNG.indexOf(jung);
  const t = JONG.indexOf(jong);
  if (l < 0 || v < 0 || t < 0) return null;
  return String.fromCharCode(S_BASE + l * N_COUNT + v * T_COUNT + t);
}

export function decompose(ch) {
  if (!ch || !isSyllable(ch)) return null;
  const s = ch.charCodeAt(0) - S_BASE;
  return {
    cho: CHO[Math.floor(s / N_COUNT)],
    jung: JUNG[Math.floor((s % N_COUNT) / T_COUNT)],
    jong: JONG[s % T_COUNT],
  };
}

/** The silent-ㅇ syllable for a vowel: ㅏ → 아. */
export const withIeung = (vowel) => compose('ㅇ', vowel) ?? vowel;

// Vowels most speakers today say the same way (Lesson 2 says so), so no one can tell them apart by ear.
const SAME_SOUND = { ㅔ: 'ㅐ', ㅖ: 'ㅒ', ㅚ: 'ㅙ', ㅞ: 'ㅙ' };

/** Text with same-sounding vowels made equal: two texts that sound alike give the same result. */
export const soundAlike = (text) =>
  [...text]
    .map((ch) => {
      const p = decompose(ch);
      if (p) return compose(p.cho, SAME_SOUND[p.jung] ?? p.jung, p.jong);
      return SAME_SOUND[ch] ?? ch;
    })
    .join('');

/** Vertical vowels take ㅇ on the left; horizontal and mixed ones put it on top. */
export function vowelOrientation(vowel) {
  if ('ㅏㅐㅑㅒㅓㅔㅕㅖㅣ'.includes(vowel)) return 'vertical';
  if ('ㅗㅛㅜㅠㅡ'.includes(vowel)) return 'horizontal';
  return 'mixed';
}

/** Split text into the keys you would press on a Korean keyboard. */
export function disassemble(text) {
  const keys = [];
  for (const ch of text.normalize('NFC')) {
    const parts = decompose(ch);
    if (parts) {
      keys.push(parts.cho, ...(SPLIT[parts.jung] ?? [parts.jung]));
      if (parts.jong) keys.push(...(SPLIT[parts.jong] ?? [parts.jong]));
    } else if (isJamo(ch)) {
      keys.push(...(SPLIT[ch] ?? [ch]));
    } else {
      keys.push(ch);
    }
  }
  return keys;
}

/** Build syllable blocks from a list of keys, like a Korean keyboard does while you type. */
export function assemble(keys) {
  let out = '';
  let cur = null; // { cho, jung: [], jong: [] }

  const join = (parts, table) => (parts.length === 2 ? table[parts.join('')] : parts[0] ?? '');
  const flush = () => {
    if (!cur) return;
    const jung = join(cur.jung, VOWEL_PAIRS);
    const jong = join(cur.jong, FINAL_PAIRS);
    if (cur.cho && jung) out += compose(cur.cho, jung, jong);
    else out += (cur.cho ?? '') + jung;
    cur = null;
  };
  const start = (cho, jung) => {
    cur = { cho, jung: jung ? [jung] : [], jong: [] };
  };

  for (const k of keys) {
    if (isConsonant(k)) {
      if (!cur) start(k);
      else if (!cur.cho || !cur.jung.length) {
        flush();
        start(k);
      } else if (!cur.jong.length && JONG.includes(k)) cur.jong = [k];
      else if (cur.jong.length === 1 && FINAL_PAIRS[cur.jong[0] + k]) cur.jong.push(k);
      else {
        flush();
        start(k);
      }
    } else if (isVowel(k)) {
      if (!cur) start(null, k);
      else if (cur.cho && !cur.jung.length) cur.jung = [k];
      else if (cur.jong.length) {
        const moved = cur.jong.pop();
        flush();
        start(moved, k);
      } else if (cur.jung.length === 1 && VOWEL_PAIRS[cur.jung[0] + k]) cur.jung.push(k);
      else {
        flush();
        start(null, k);
      }
    } else {
      flush();
      out += k;
    }
  }
  flush();
  return out;
}

/** Add one key to the end of the text. */
export const typeKey = (text, key) => assemble([...disassemble(text), key]);

/** Remove the last key (not the whole block), the way Korean keyboards do. */
export const backspaceKey = (text) => assemble(disassemble(text).slice(0, -1));

/** Levenshtein distance between two arrays or strings. */
export function editDistance(a, b) {
  const A = [...a];
  const B = [...b];
  let prev = Array.from({ length: B.length + 1 }, (_, i) => i);
  for (let i = 1; i <= A.length; i++) {
    const row = [i];
    for (let j = 1; j <= B.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[B.length];
}

/** 0..1 similarity between two Hangul strings, measured on their jamo. */
export function jamoSimilarity(a, b) {
  const A = disassemble(a);
  const B = disassemble(b);
  const longest = Math.max(A.length, B.length);
  if (!longest) return 1;
  return 1 - editDistance(A, B) / longest;
}

/**
 * Compare two words block by block. Returns one entry per target block with
 * which part (first consonant, vowel, final) differs, when the lengths match.
 */
export function compareBlocks(target, attempt) {
  const T = [...target];
  const A = [...attempt];
  return T.map((t, i) => {
    const a = A[i];
    if (a === t) return { target: t, attempt: a, ok: true };
    const tp = decompose(t);
    const ap = a ? decompose(a) : null;
    const wrong = [];
    if (tp && ap) {
      if (tp.cho !== ap.cho) wrong.push({ part: 'consonant', want: tp.cho, got: ap.cho });
      if (tp.jung !== ap.jung) wrong.push({ part: 'vowel', want: tp.jung, got: ap.jung });
      if (tp.jong !== ap.jong) wrong.push({ part: 'final', want: tp.jong, got: ap.jong });
    }
    return { target: t, attempt: a ?? '', ok: false, wrong };
  });
}

export const ROM_CHO = { ㄱ: 'g', ㄲ: 'kk', ㄴ: 'n', ㄷ: 'd', ㄸ: 'tt', ㄹ: 'r', ㅁ: 'm', ㅂ: 'b', ㅃ: 'pp', ㅅ: 's', ㅆ: 'ss', ㅇ: '', ㅈ: 'j', ㅉ: 'jj', ㅊ: 'ch', ㅋ: 'k', ㅌ: 't', ㅍ: 'p', ㅎ: 'h' };
export const ROM_JUNG = { ㅏ: 'a', ㅐ: 'ae', ㅑ: 'ya', ㅒ: 'yae', ㅓ: 'eo', ㅔ: 'e', ㅕ: 'yeo', ㅖ: 'ye', ㅗ: 'o', ㅘ: 'wa', ㅙ: 'wae', ㅚ: 'oe', ㅛ: 'yo', ㅜ: 'u', ㅝ: 'wo', ㅞ: 'we', ㅟ: 'wi', ㅠ: 'yu', ㅡ: 'eu', ㅢ: 'ui', ㅣ: 'i' };
export const ROM_JONG = { '': '', ㄱ: 'k', ㄲ: 'k', ㄳ: 'k', ㄴ: 'n', ㄵ: 'n', ㄶ: 'n', ㄷ: 't', ㄹ: 'l', ㄺ: 'k', ㄻ: 'm', ㄼ: 'l', ㄽ: 'l', ㄾ: 'l', ㄿ: 'p', ㅀ: 'l', ㅁ: 'm', ㅂ: 'p', ㅄ: 'p', ㅅ: 't', ㅆ: 't', ㅇ: 'ng', ㅈ: 't', ㅊ: 't', ㅋ: 'k', ㅌ: 't', ㅍ: 'p', ㅎ: 't' };

// The seven sounds a block can end in, each under the letter that stands for it.
const FINAL_SOUNDS = { k: 'ㄱ', n: 'ㄴ', t: 'ㄷ', l: 'ㄹ', m: 'ㅁ', p: 'ㅂ', ng: 'ㅇ' };

/** The sound a final consonant makes at the bottom of a block: ㅍ → ㅂ, ㅅ → ㄷ. */
export const finalSound = (jong) => FINAL_SOUNDS[ROM_JONG[jong]] ?? '';

/**
 * A word with every final consonant written as it sounds: 낮 → 낟, 앞 → 압. Words that come out the same
 * can't be told apart by ear. A final before a silent ㅇ slides over and keeps its own sound, so it's left alone.
 */
export const asHeard = (text) =>
  [...text]
    .map((ch, i, all) => {
      const p = decompose(ch);
      if (!p?.jong) return ch;
      if (p.jong !== 'ㅇ' && decompose(all[i + 1])?.cho === 'ㅇ') return ch;
      return compose(p.cho, p.jung, finalSound(p.jong));
    })
    .join('');

/** Letter-by-letter romanization (no sound-change rules), blocks joined with hyphens. */
export function romanize(text) {
  return [...text]
    .map((ch) => {
      const p = decompose(ch);
      if (p) return ROM_CHO[p.cho] + ROM_JUNG[p.jung] + ROM_JONG[p.jong];
      return ROM_JUNG[ch] ?? (ch.trim() ? ch : ' ');
    })
    .join('-')
    .replace(/-?\s-?/g, ' ');
}
