// Lesson content. Lesson 1 follows Sadia's "Class 01: Korean Introduction & Basic
// Vowels" handout. Lesson 2 follows the compound-vowel pages at the end of the same
// handout. Extra words come from the "First Hangul words" practice page.

import { withIeung } from '../lib/hangul.js';

// Mouth shapes drawn by <MouthShape>: wide, relaxed, round, pursed, flat, smile.
const MOUTH = {
  ㅏ: { shapes: ['wide'], label: 'Wide open (입 크게)' },
  ㅓ: { shapes: ['relaxed'], label: 'Relaxed open (편안하게 열기)' },
  ㅗ: { shapes: ['round'], label: 'Small rounded lips (작게 동그랗게)' },
  ㅜ: { shapes: ['pursed'], label: 'Tight pursed, rounded lips (좁게 오므려 동그랗게)' },
  ㅡ: { shapes: ['flat'], label: 'Flat, stretched lips (입술 수평으로 펴기)' },
  ㅣ: { shapes: ['smile'], label: 'Wide smile, stretched lips (넓게 미소 짓기)' },
};

const glide = (from, to) => ({
  shapes: [...MOUTH[from].shapes, ...MOUTH[to].shapes],
  label: `Start from ${from}, glide quickly into ${to}`,
});

export const BASIC_VOWELS = [
  {
    char: 'ㅏ', roman: 'a', ipa: 'a', orientation: 'vertical', guide: 'father / ah',
    tip: 'Open your mouth wide and say a clear “ah”.', mouth: MOUTH.ㅏ,
  },
  {
    char: 'ㅑ', roman: 'ya', ipa: 'ja', orientation: 'vertical', guide: 'yard',
    tip: 'One extra stroke on ㅏ. Blend “i + a” smoothly.', mouth: glide('ㅣ', 'ㅏ'),
  },
  {
    char: 'ㅓ', roman: 'eo', ipa: 'ʌ', orientation: 'vertical', guide: 'bus / song',
    tip: 'Relax your lips, slightly narrower than ㅏ, and say “uh/aw”.', mouth: MOUTH.ㅓ,
  },
  {
    char: 'ㅕ', roman: 'yeo', ipa: 'jʌ', orientation: 'vertical', guide: 'yawn / young',
    tip: 'One extra stroke on ㅓ. Blend “i + eo” smoothly.', mouth: glide('ㅣ', 'ㅓ'),
  },
  {
    char: 'ㅗ', roman: 'o', ipa: 'o', orientation: 'horizontal', guide: 'oh / go',
    tip: 'Round your lips into a small circle and say “oh”.', mouth: MOUTH.ㅗ,
  },
  {
    char: 'ㅛ', roman: 'yo', ipa: 'jo', orientation: 'horizontal', guide: 'yo-yo',
    tip: 'One extra stroke on ㅗ. Blend “i + o” smoothly.', mouth: glide('ㅣ', 'ㅗ'),
  },
  {
    char: 'ㅜ', roman: 'u', ipa: 'u', orientation: 'horizontal', guide: 'do / zoo / moon',
    tip: 'Push rounded lips forward and say “oo”.', mouth: MOUTH.ㅜ,
  },
  {
    char: 'ㅠ', roman: 'yu', ipa: 'ju', orientation: 'horizontal', guide: 'you',
    tip: 'One extra stroke on ㅜ. Blend “i + u” smoothly.', mouth: glide('ㅣ', 'ㅜ'),
  },
  {
    char: 'ㅡ', roman: 'eu', ipa: 'ɨ', orientation: 'horizontal', guide: 'taken (teeth closed, unrounded)',
    tip: 'Spread your lips flat, like a slight smile, with your teeth close together.', mouth: MOUTH.ㅡ,
  },
  {
    char: 'ㅣ', roman: 'i', ipa: 'i', orientation: 'vertical', guide: 'teeth / see',
    tip: 'Bring your tongue forward and say a crisp “ee”.', mouth: MOUTH.ㅣ,
  },
];

export const COMPOUND_VOWELS = [
  {
    char: 'ㅐ', roman: 'ae', ipa: 'ɛ', parts: ['ㅏ', 'ㅣ'], guide: 'ae, mouth a little wider than ㅔ',
    tip: 'One sound, not a glide. Open slightly wider than for ㅔ.',
    mouth: { shapes: ['relaxed'], label: 'Half open, a little wider than ㅔ' },
  },
  {
    char: 'ㅔ', roman: 'e', ipa: 'e', parts: ['ㅓ', 'ㅣ'], guide: 'eh, as in bed',
    tip: 'One sound, like “e” in bed. Today most speakers say ㅐ and ㅔ the same.',
    mouth: { shapes: ['relaxed'], label: 'Half open, relaxed' },
  },
  {
    char: 'ㅒ', roman: 'yae', ipa: 'jɛ', parts: ['ㅑ', 'ㅣ'], guide: 'yae',
    tip: 'Add a quick “y” before ㅐ.', mouth: { shapes: ['smile', 'relaxed'], label: 'Start from ㅣ, glide into ㅐ' },
  },
  {
    char: 'ㅖ', roman: 'ye', ipa: 'je', parts: ['ㅕ', 'ㅣ'], guide: 'yeh, as in yes',
    tip: 'Add a quick “y” before ㅔ.', mouth: { shapes: ['smile', 'relaxed'], label: 'Start from ㅣ, glide into ㅔ' },
  },
  {
    char: 'ㅘ', roman: 'wa', ipa: 'wa', parts: ['ㅗ', 'ㅏ'], guide: 'wa, as in water',
    tip: 'Start with rounded ㅗ lips, then open into ㅏ.', mouth: glide('ㅗ', 'ㅏ'),
  },
  {
    char: 'ㅙ', roman: 'wae', ipa: 'wɛ', parts: ['ㅗ', 'ㅐ'], guide: 'wae',
    tip: 'Rounded ㅗ lips, then open into ㅐ.', mouth: { shapes: ['round', 'relaxed'], label: 'Start from ㅗ, glide into ㅐ' },
  },
  {
    char: 'ㅚ', roman: 'oe', ipa: 'ø / we', parts: ['ㅗ', 'ㅣ'], guide: 'oe, said like “weh” as in way',
    tip: 'Written ㅗ + ㅣ, but today it is usually said “we”, the same as ㅞ.',
    mouth: { shapes: ['round', 'relaxed'], label: 'Start rounded, open into “e”' }, romanAlt: ['we'],
  },
  {
    char: 'ㅝ', roman: 'wo', ipa: 'wʌ', parts: ['ㅜ', 'ㅓ'], guide: 'wo, as in wonder',
    tip: 'Pursed ㅜ lips, then relax into ㅓ.', mouth: glide('ㅜ', 'ㅓ'),
  },
  {
    char: 'ㅞ', roman: 'we', ipa: 'we', parts: ['ㅜ', 'ㅔ'], guide: 'weh, as in wet',
    tip: 'Pursed ㅜ lips, then open into ㅔ.', mouth: { shapes: ['pursed', 'relaxed'], label: 'Start from ㅜ, glide into ㅔ' },
  },
  {
    char: 'ㅟ', roman: 'wi', ipa: 'y / wi', parts: ['ㅜ', 'ㅣ'], guide: 'wi, as in we',
    tip: 'Pursed ㅜ lips, then spread into ㅣ.', mouth: glide('ㅜ', 'ㅣ'),
  },
  {
    char: 'ㅢ', roman: 'ui', ipa: 'ɰi', parts: ['ㅡ', 'ㅣ'], guide: 'ui, glide eu + ee quickly',
    tip: 'Flat ㅡ, then quickly into ㅣ. Inside a word it is often said like ㅣ.',
    mouth: glide('ㅡ', 'ㅣ'),
  },
];

// Words: hangul, roman, meaning, source ('handout' | 'extra'), optional romanAlt, note, speech (extra accepted transcripts).
const LESSON1_WORDS = [
  { hangul: '아이', roman: 'a-i', meaning: 'child, kid', source: 'handout' },
  { hangul: '오이', roman: 'o-i', meaning: 'cucumber', source: 'handout', speech: ['5이'] },
  { hangul: '우유', roman: 'u-yu', meaning: 'milk', source: 'handout' },
  { hangul: '여우', roman: 'yeo-u', meaning: 'fox', source: 'handout' },
  { hangul: '이', roman: 'i', meaning: 'teeth / the number two (2)', source: 'handout', speech: ['2', '이빨'] },
  { hangul: '오', roman: 'o', meaning: 'the number five (5)', source: 'handout', speech: ['5'] },
  { hangul: '아우', roman: 'a-u', meaning: 'younger sibling / a howling sound', source: 'handout' },
  { hangul: '여유', roman: 'yeo-yu', meaning: 'spare time, room to relax', source: 'extra' },
  { hangul: '이유', roman: 'i-yu', meaning: 'reason', source: 'extra' },
  { hangul: '유아', roman: 'yu-a', meaning: 'infant, toddler', source: 'extra' },
  { hangul: '우아', roman: 'u-a', meaning: 'elegance, graceful', source: 'extra' },
  { hangul: '아야', roman: 'a-ya', meaning: 'ouch!', source: 'extra' },
  { hangul: '요요', roman: 'yo-yo', meaning: 'yo-yo (the toy)', source: 'extra' },
  { hangul: '이야', roman: 'i-ya', meaning: 'wow! (when amazed)', source: 'extra' },
];

const LESSON2_WORDS = [
  { hangul: '왜', roman: 'wae', meaning: 'why', source: 'extra' },
  { hangul: '와', roman: 'wa', meaning: 'wow! / and (casual)', source: 'extra' },
  { hangul: '예', roman: 'ye', meaning: 'yes (polite)', source: 'extra', note: 'Also written 네 (ne) in everyday speech.', speech: ['네'] },
  { hangul: '애', roman: 'ae', meaning: 'kid, child (casual)', source: 'extra' },
  { hangul: '위', roman: 'wi', meaning: 'above, top / stomach', source: 'extra' },
  { hangul: '외', roman: 'oe', meaning: 'outside, other than', source: 'extra', romanAlt: ['we'] },
  { hangul: '얘', roman: 'yae', meaning: 'this kid / hey (to a friend)', source: 'extra' },
  { hangul: '와요', roman: 'wa-yo', meaning: '(someone) comes, polite', source: 'extra' },
  { hangul: '왜요', roman: 'wae-yo', meaning: 'why? (polite)', source: 'extra' },
  { hangul: '와우', roman: 'wa-u', meaning: 'wow!', source: 'extra' },
  { hangul: '에이', roman: 'e-i', meaning: 'aw, come on! / the letter A', source: 'extra' },
  { hangul: '위에', roman: 'wi-e', meaning: 'on top of', source: 'extra' },
  {
    hangul: '이에요', roman: 'i-e-yo', meaning: 'it is … (polite ending)', source: 'extra',
    note: 'Used after a word ending in a consonant sound: 책이에요 = it’s a book.',
  },
  {
    hangul: '예의', roman: 'ye-ui', meaning: 'manners, courtesy', source: 'extra', romanAlt: ['ye-i'],
    note: 'The second 의 is usually said like 이, so it sounds like “ye-i”.',
  },
  { hangul: '의외', roman: 'ui-oe', meaning: 'unexpected, surprising', source: 'extra', romanAlt: ['ui-we'] },
  { hangul: '예외', roman: 'ye-oe', meaning: 'exception', source: 'extra', romanAlt: ['ye-we'] },
  { hangul: '이외', roman: 'i-oe', meaning: 'besides, other than', source: 'extra', romanAlt: ['i-we'] },
  { hangul: '유예', roman: 'yu-ye', meaning: 'postponement, grace period', source: 'extra' },
  { hangul: '우애', roman: 'u-ae', meaning: 'love between brothers and sisters', source: 'extra' },
  { hangul: '의아', roman: 'ui-a', meaning: 'puzzled, doubtful', source: 'extra', note: 'Used as 의아하다 (to be puzzled).' },
  { hangul: '외야', roman: 'oe-ya', meaning: 'outfield (baseball, cricket)', source: 'extra', romanAlt: ['we-ya'] },
  {
    hangul: '외워요', roman: 'oe-wo-yo', meaning: '(I) memorise, learn by heart', source: 'extra', romanAlt: ['we-wo-yo'],
    note: 'Perfect for a student: 단어를 외워요 = I memorise words.',
  },
];

export const LESSONS = [
  {
    id: '1',
    number: 1,
    title: 'Korean introduction & basic vowels',
    korean: '한글 소개 및 기본 모음 10개',
    source: 'Sadia’s Class 01 handout',
    summary: 'Where Hangeul comes from, the 10 basic vowels, and the silent ㅇ that turns a vowel into a syllable.',
    goals: [
      'Understand the history, philosophy and structure of Hangeul (한글).',
      'Recognise, pronounce and write the 10 basic vowels in the right stroke order.',
      'Combine the silent placeholder ㅇ with vowels to form syllables and read basic words.',
    ],
    vowels: BASIC_VOWELS,
    words: LESSON1_WORDS,
    drills: [
      { id: 'A', title: 'Drill set A', note: 'Vowels in order', items: ['아', '야', '어', '여', '오', '요', '우', '유', '으', '이'] },
      { id: 'B', title: 'Drill set B', note: 'Vowels in reverse', items: ['이', '으', '유', '우', '요', '오', '여', '어', '야', '아'] },
      { id: 'C', title: 'Word drill A', note: 'Tongue twister', items: ['우유', '여우', '아이', '야'] },
      { id: 'D', title: 'Word drill B', note: 'Tongue twister', items: ['오이', '아이', '오이', '유'] },
    ],
    homework: {
      writeTimes: 5,
      readAloud: ['아', '어', '오', '우', '으', '이'],
    },
  },
  {
    id: '2',
    number: 2,
    title: 'Compound vowels',
    korean: '이중모음',
    source: 'the Lesson 02 pages of Sadia’s Class 01 handout',
    summary: 'Eleven vowels made by joining two basic vowels, and where ㅇ goes when a vowel has both kinds of stroke.',
    goals: [
      'See how two basic vowels join into one of the 11 compound vowels.',
      'Place the silent ㅇ above the horizontal stroke of a mixed vowel.',
      'Read and say everyday words such as 왜, 와, 예 and 위.',
    ],
    vowels: COMPOUND_VOWELS,
    words: LESSON2_WORDS,
    drills: [
      { id: 'A', title: 'Drill set A', note: 'Compound vowels in order', items: ['애', '에', '얘', '예', '와', '왜', '외', '워', '웨', '위', '의'] },
      { id: 'B', title: 'Word drill', note: 'Short questions and answers', items: ['왜요', '예', '와요', '위에'] },
    ],
    homework: {
      writeTimes: 5,
      readAloud: ['애', '에', '와', '워', '위', '의'],
    },
  },
];

export const getLesson = (id) => LESSONS.find((l) => l.id === String(id));

// Practice items: one per vowel and one per word.
export const itemId = (lessonId, kind, hangul) => `${lessonId}:${kind}:${hangul}`;

export function lessonItems(lesson) {
  const vowels = lesson.vowels.map((v) => ({
    id: itemId(lesson.id, 'v', v.char),
    kind: 'vowel',
    lessonId: lesson.id,
    hangul: v.char,
    syllable: withIeung(v.char),
    roman: v.roman,
    romanAlt: v.romanAlt ?? [],
    meaning: `[${v.roman}] as in ${v.guide}`,
    vowel: v,
  }));
  const words = lesson.words.map((w) => ({
    id: itemId(lesson.id, 'w', w.hangul),
    kind: 'word',
    lessonId: lesson.id,
    hangul: w.hangul,
    syllable: w.hangul,
    roman: w.roman,
    romanAlt: w.romanAlt ?? [],
    meaning: w.meaning,
    note: w.note,
    speech: w.speech ?? [],
    source: w.source,
  }));
  return [...vowels, ...words];
}

export const ALL_ITEMS = LESSONS.flatMap(lessonItems);
export const findItem = (id) => ALL_ITEMS.find((i) => i.id === id);
