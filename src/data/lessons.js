// Lesson content. Lesson 1: Korean introduction and the basic vowels.
// Lesson 2: the compound vowels. Lesson 3: the basic consonants.
// Lesson 4: the double consonants, and reading whole words.

import { localize, t } from '../i18n/index.js';
import { compose, romanize, withIeung } from '../lib/hangul.js';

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
  label: t('Start from {from}, glide quickly into {to}', { from, to }),
});

export const BASIC_VOWELS = localize([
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
]);

export const COMPOUND_VOWELS = localize([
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
]);

// The 14 basic consonants in 가나다 order. `roman` is the
// sound of the practice syllable (consonant + ㅏ), `sound` the consonant's own value.
// `from` is the consonant it was built from by adding strokes; roots have `pictures`.
export const BASIC_CONSONANTS = localize([
  {
    char: 'ㄱ', name: '기역', nameRoman: 'Giyeok', sound: 'g / k', ipa: 'k', guide: 'soft g/k, as in go',
    tip: 'The back of the tongue touches the soft palate. Soft and unaspirated: no puff of air.',
    place: 'Back of the tongue (velar)', pictures: 'the back of the tongue rising to the soft palate',
  },
  {
    char: 'ㄴ', name: '니은', nameRoman: 'Nieun', sound: 'n', ipa: 'n', guide: 'n, as in no',
    tip: 'The tongue tip presses just behind the upper front teeth, like n in no.',
    place: 'Tongue tip (alveolar)', pictures: 'the tongue tip touching the gum ridge',
  },
  {
    char: 'ㄷ', name: '디귿', nameRoman: 'Digeut', sound: 'd / t', ipa: 't', guide: 'soft d/t, as in day',
    tip: 'The tongue tip taps the upper gum ridge firmly. Soft and unaspirated.',
    place: 'Tongue tip (alveolar)', from: 'ㄴ',
  },
  {
    char: 'ㄹ', name: '리을', nameRoman: 'Rieul', sound: 'r / l', ipa: 'ɾ', guide: 'a light flap between r and l',
    tip: 'One light flap of the tongue tip, somewhere between English r and l.',
    place: 'Tongue tip, flapped (liquid)',
  },
  {
    char: 'ㅁ', name: '미음', nameRoman: 'Mieum', sound: 'm', ipa: 'm', guide: 'm, as in mom',
    tip: 'The square shape mirrors closed lips. Hum it like m in mom.',
    place: 'Both lips (bilabial)', pictures: 'closed lips',
  },
  {
    char: 'ㅂ', name: '비읍', nameRoman: 'Bieup', sound: 'b / p', ipa: 'p', guide: 'soft b/p, as in boy',
    tip: 'Both lips press together and release gently. Soft b/p.',
    place: 'Both lips (bilabial)', from: 'ㅁ',
  },
  {
    char: 'ㅅ', name: '시옷', nameRoman: 'Siot', sound: 's', ipa: 's', guide: 's, as in sun',
    tip: 'Air flows gently over the tongue near the teeth. Before ㅣ it sounds like sh: 시 is “shi”.',
    place: 'Teeth (dental)', pictures: 'a tooth',
  },
  {
    char: 'ㅇ', name: '이응', nameRoman: 'Ieung', sound: t('silent'), ipa: '–', guide: 'silent before a vowel',
    tip: 'The circle pictures an open throat. At the start of a syllable it makes no sound, as in Lesson 1.',
    place: 'Throat (open)', pictures: 'an open throat',
  },
  {
    char: 'ㅈ', name: '지읒', nameRoman: 'Jieut', sound: 'j', ipa: 'tɕ', guide: 'soft j, as in jam',
    tip: 'The middle of the tongue touches the hard palate. Soft and unaspirated.',
    place: 'Hard palate (palatal)', from: 'ㅅ',
  },
  {
    char: 'ㅊ', name: '치읓', nameRoman: 'Chieut', sound: 'ch', ipa: 'tɕʰ', guide: 'ch with a puff of air, as in church',
    tip: 'Same tongue position as ㅈ, but with a strong puff of air.',
    place: 'Hard palate (palatal)', from: 'ㅈ',
  },
  {
    char: 'ㅋ', name: '키읔', nameRoman: 'Kieuk', sound: 'k', ipa: 'kʰ', guide: 'k with a puff of air, as in kite',
    tip: 'The aspirated partner of ㄱ: release a crisp burst of air.',
    place: 'Back of the tongue (velar)', from: 'ㄱ',
  },
  {
    char: 'ㅌ', name: '티읕', nameRoman: 'Tieut', sound: 't', ipa: 'tʰ', guide: 't with a puff of air, as in top',
    tip: 'The aspirated partner of ㄷ: a strong puff of air.',
    place: 'Tongue tip (alveolar)', from: 'ㄷ',
  },
  {
    char: 'ㅍ', name: '피읖', nameRoman: 'Pieup', sound: 'p', ipa: 'pʰ', guide: 'p with a puff of air, as in pie',
    tip: 'The aspirated partner of ㅂ: a strong burst of air from the lips.',
    place: 'Both lips (bilabial)', from: 'ㅂ',
  },
  {
    char: 'ㅎ', name: '히읗', nameRoman: 'Hieut', sound: 'h', ipa: 'h', guide: 'h, as in hat',
    tip: 'An open-throat breath sound, like h in hat.',
    place: 'Throat (glottal)', from: 'ㅇ',
  },
]).map((c) => ({ ...c, syllable: compose(c.char, 'ㅏ'), roman: romanize(compose(c.char, 'ㅏ')) }));

// The 5 double (tense) consonants. `doubled` is the basic consonant written twice.
export const DOUBLE_CONSONANTS = localize([
  {
    char: 'ㄲ', name: '쌍기역', nameRoman: 'Ssanggiyeok', sound: 'kk', ipa: 'k͈', guide: 'tight k, like the k in sky',
    tip: 'Close the back of the tongue as for ㄱ, hold it tight for a moment, then let go with no puff of air.',
    place: 'Back of the tongue (velar)', doubled: 'ㄱ',
  },
  {
    char: 'ㄸ', name: '쌍디귿', nameRoman: 'Ssangdigeut', sound: 'tt', ipa: 't͈', guide: 'tight t, like the t in stop',
    tip: 'Press the tongue tip firmly where you say ㄷ, then release it sharply with no puff of air.',
    place: 'Tongue tip (alveolar)', doubled: 'ㄷ',
  },
  {
    char: 'ㅃ', name: '쌍비읍', nameRoman: 'Ssangbieup', sound: 'pp', ipa: 'p͈', guide: 'tight p, like the p in spy',
    tip: 'Squeeze the lips together as for ㅂ, then pop them open with no puff of air.',
    place: 'Both lips (bilabial)', doubled: 'ㅂ',
  },
  {
    char: 'ㅆ', name: '쌍시옷', nameRoman: 'Ssangsiot', sound: 'ss', ipa: 's͈', guide: 'strong, tight s, as in sun said sharply',
    tip: 'A sharper hiss than ㅅ, with the throat tense and the vowel starting at once. Before ㅣ it sounds like a tight sh.',
    place: 'Teeth (dental)', doubled: 'ㅅ',
  },
  {
    char: 'ㅉ', name: '쌍지읒', nameRoman: 'Ssangjieut', sound: 'jj', ipa: 't͈ɕ', guide: 'tight j, with no puff of air',
    tip: 'Tongue position of ㅈ, held tight and released crisply. If you feel breath, it has turned into ㅊ.',
    place: 'Hard palate (palatal)', doubled: 'ㅈ',
  },
]).map((c) => ({ ...c, syllable: compose(c.char, 'ㅏ'), roman: romanize(compose(c.char, 'ㅏ')) }));

const CONSONANT_NAMES = new Map([...BASIC_CONSONANTS, ...DOUBLE_CONSONANTS].map((c) => [c.char, c.name]));

/**
 * What tapping a letter on its own says: a consonant's name (ㄱ is 기역), a vowel with the silent ㅇ (ㅏ is 아).
 * ㅇ itself says nothing: it's taught as silent, so a sound there would contradict the lesson.
 */
export const letterSay = (char) => (char === 'ㅇ' ? '' : (CONSONANT_NAMES.get(char) ?? withIeung(char)));

// Words: hangul, roman, meaning, source ('core' | 'extra'), optional romanAlt, note, speech (extra accepted transcripts).
const LESSON1_WORDS = localize([
  { hangul: '아이', roman: 'a-i', meaning: 'child, kid', source: 'core' },
  { hangul: '오이', roman: 'o-i', meaning: 'cucumber', source: 'core', speech: ['5이'] },
  { hangul: '우유', roman: 'u-yu', meaning: 'milk', source: 'core' },
  { hangul: '여우', roman: 'yeo-u', meaning: 'fox', source: 'core' },
  { hangul: '이', roman: 'i', meaning: 'teeth / the number two (2)', source: 'core', speech: ['2', '이빨'] },
  { hangul: '오', roman: 'o', meaning: 'the number five (5)', source: 'core', speech: ['5'] },
  { hangul: '아우', roman: 'a-u', meaning: 'younger sibling / a howling sound', source: 'core' },
  { hangul: '여유', roman: 'yeo-yu', meaning: 'spare time, room to relax', source: 'extra' },
  { hangul: '이유', roman: 'i-yu', meaning: 'reason', source: 'extra' },
  { hangul: '유아', roman: 'yu-a', meaning: 'infant, toddler', source: 'extra' },
  { hangul: '우아', roman: 'u-a', meaning: 'elegance, graceful', source: 'extra' },
  { hangul: '아야', roman: 'a-ya', meaning: 'ouch!', source: 'extra' },
  { hangul: '요요', roman: 'yo-yo', meaning: 'yo-yo (the toy)', source: 'extra' },
  { hangul: '이야', roman: 'i-ya', meaning: 'wow! (when amazed)', source: 'extra' },
]);

const LESSON2_WORDS = localize([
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
]);

// Only basic consonants and basic vowels, and no final consonants yet.
const LESSON3_WORDS = localize([
  { hangul: '가수', roman: 'ga-su', meaning: 'singer', source: 'core' },
  { hangul: '나무', roman: 'na-mu', meaning: 'tree, wood', source: 'core' },
  { hangul: '다리', roman: 'da-ri', meaning: 'leg / bridge', source: 'core' },
  { hangul: '바다', roman: 'ba-da', meaning: 'sea, ocean', source: 'core' },
  { hangul: '사자', roman: 'sa-ja', meaning: 'lion', source: 'core' },
  { hangul: '모자', roman: 'mo-ja', meaning: 'hat, cap', source: 'core' },
  { hangul: '포도', roman: 'po-do', meaning: 'grape', source: 'core' },
  { hangul: '하마', roman: 'ha-ma', meaning: 'hippopotamus', source: 'core' },
  { hangul: '아기', roman: 'a-gi', meaning: 'baby', source: 'extra' },
  { hangul: '고기', roman: 'go-gi', meaning: 'meat', source: 'extra' },
  { hangul: '나비', roman: 'na-bi', meaning: 'butterfly', source: 'extra' },
  { hangul: '우리', roman: 'u-ri', meaning: 'we, us, our', source: 'extra' },
  { hangul: '두부', roman: 'du-bu', meaning: 'tofu', source: 'extra' },
  { hangul: '바지', roman: 'ba-ji', meaning: 'trousers', source: 'extra' },
  { hangul: '기차', roman: 'gi-cha', meaning: 'train', source: 'extra' },
  { hangul: '치마', roman: 'chi-ma', meaning: 'skirt', source: 'extra' },
  { hangul: '커피', roman: 'keo-pi', meaning: 'coffee', source: 'extra' },
  { hangul: '코', roman: 'ko', meaning: 'nose', source: 'extra' },
  { hangul: '토마토', roman: 'to-ma-to', meaning: 'tomato', source: 'extra' },
  { hangul: '하나', roman: 'ha-na', meaning: 'one (native Korean number)', source: 'extra', speech: ['1'] },
  { hangul: '어머니', roman: 'eo-meo-ni', meaning: 'mother', source: 'extra' },
  { hangul: '아버지', roman: 'a-beo-ji', meaning: 'father', source: 'extra' },
]);

// Written three times each and read aloud: eight blocks, then twelve words.
const HOMEWORK4 = [
  '가', '까', '고', '꼬', '누', '미', '빠', '쓰', '나비', '나무',
  '바다', '모자', '구두', '우유', '아빠', '오빠', '토끼', '꼬리', '쓰기', '어머니',
];

// New words only. Words met in earlier lessons are listed in the lesson's `reviewWords`.
const LESSON4_WORDS = localize([
  { hangul: '아빠', roman: 'a-ppa', meaning: 'dad, daddy', source: 'core' },
  { hangul: '오빠', roman: 'o-ppa', meaning: 'older brother (said by a woman or girl)', source: 'core' },
  { hangul: '누나', roman: 'nu-na', meaning: 'older sister (said by a man or boy)', source: 'core' },
  { hangul: '아저씨', roman: 'a-jeo-ssi', meaning: 'mister, middle-aged man', source: 'core' },
  { hangul: '꼬리', roman: 'kko-ri', meaning: 'tail', source: 'core' },
  { hangul: '토끼', roman: 'to-kki', meaning: 'rabbit', source: 'core' },
  { hangul: '오리', roman: 'o-ri', meaning: 'duck', source: 'core' },
  { hangul: '뿌리', roman: 'ppu-ri', meaning: 'root (of a plant)', source: 'core' },
  { hangul: '구두', roman: 'gu-du', meaning: 'dress shoes', source: 'core' },
  { hangul: '쓰기', roman: 'sseu-gi', meaning: 'writing', source: 'core' },
  { hangul: '찌개', roman: 'jji-gae', meaning: 'Korean stew', source: 'core', note: 'Uses ㅐ from Lesson 2.' },
  { hangul: '가짜', roman: 'ga-jja', meaning: 'fake, not real', source: 'core' },
  { hangul: '또', roman: 'tto', meaning: 'again', source: 'extra' },
  { hangul: '머리띠', roman: 'meo-ri-tti', meaning: 'headband', source: 'extra' },
  { hangul: '코끼리', roman: 'ko-kki-ri', meaning: 'elephant', source: 'extra' },
  { hangul: '꼬마', roman: 'kko-ma', meaning: 'little kid', source: 'extra' },
  { hangul: '비싸다', roman: 'bi-ssa-da', meaning: 'to be expensive', source: 'extra' },
  { hangul: '짜다', roman: 'jja-da', meaning: 'to be salty', source: 'extra' },
]);

export const LESSONS = localize([
  {
    id: '1',
    number: 1,
    title: 'Korean introduction & basic vowels',
    korean: '한글 소개 및 기본 모음 10개',
    summary: 'Where Hangeul comes from, the 10 basic vowels, and the silent ㅇ that turns a vowel into a syllable.',
    goals: [
      'Understand the history, philosophy and structure of Hangeul (한글).',
      'Recognise, pronounce and write the 10 basic vowels in the right stroke order.',
      'Combine the silent placeholder ㅇ with vowels to form syllables and read basic words.',
    ],
    letterKind: 'vowel',
    letters: BASIC_VOWELS,
    words: LESSON1_WORDS,
    drills: [
      { id: 'A', title: 'Drill set A', note: 'Vowels in order', items: ['아', '야', '어', '여', '오', '요', '우', '유', '으', '이'] },
      { id: 'B', title: 'Drill set B', note: 'Vowels in reverse', items: ['이', '으', '유', '우', '요', '오', '여', '어', '야', '아'] },
      { id: 'C', title: 'Word drill A', note: 'Tongue twister', items: ['우유', '여우', '아이', '야'] },
      { id: 'D', title: 'Word drill B', note: 'Tongue twister', items: ['오이', '아이', '오이', '유'] },
    ],
    homework: {
      sayTimes: 5,
      readAloud: ['아', '어', '오', '우', '으', '이'],
    },
  },
  {
    id: '2',
    number: 2,
    title: 'Compound vowels',
    korean: '이중모음',
    summary: 'Eleven vowels made by joining two basic vowels, and where ㅇ goes when a vowel has both kinds of stroke.',
    goals: [
      'See how two basic vowels join into one of the 11 compound vowels.',
      'Place the silent ㅇ above the horizontal stroke of a mixed vowel.',
      'Read and say everyday words such as 왜, 와, 예 and 위.',
    ],
    letterKind: 'vowel',
    letters: COMPOUND_VOWELS,
    words: LESSON2_WORDS,
    drills: [
      { id: 'A', title: 'Drill set A', note: 'Compound vowels in order', items: ['애', '에', '얘', '예', '와', '왜', '외', '워', '웨', '위', '의'] },
      { id: 'B', title: 'Word drill', note: 'Short questions and answers', items: ['왜요', '예', '와요', '위에'] },
    ],
    homework: {
      sayTimes: 5,
      readAloud: ['애', '에', '와', '워', '위', '의'],
    },
  },
  {
    id: '3',
    number: 3,
    title: 'Basic consonants',
    korean: '기본 자음',
    summary: 'The 14 basic consonants, how their shapes picture the mouth, and how a consonant and a vowel snap into one block.',
    goals: [
      'Recognise, pronounce and write all 14 basic consonants, from ㄱ to ㅎ.',
      'Hear the difference between plain consonants (ㄱ ㄷ ㅂ ㅈ) and their aspirated partners (ㅋ ㅌ ㅍ ㅊ).',
      'Combine a consonant and a vowel to read and write open syllables such as 가, 나, 다, 라, 마, 바, 사.',
    ],
    letterKind: 'consonant',
    letters: BASIC_CONSONANTS,
    words: LESSON3_WORDS,
    drills: [
      {
        id: 'A', title: 'Drill set A', note: 'Consonants in 가나다 order',
        items: ['가', '나', '다', '라', '마', '바', '사', '아', '자', '차', '카', '타', '파', '하'],
      },
      { id: 'B', title: 'Drill set B', note: 'Plain, then with a puff of air', items: ['가', '카', '다', '타', '바', '파', '자', '차'] },
      { id: 'C', title: 'Word drill A', note: 'Everyday words', items: ['가수', '나무', '다리', '바다'] },
      { id: 'D', title: 'Word drill B', note: 'Animals and things', items: ['사자', '모자', '포도', '하마'] },
    ],
    // Worksheet: build each block from its letters.
    worksheet: [['ㄱ', 'ㅏ'], ['ㄴ', 'ㅏ'], ['ㄷ', 'ㅗ'], ['ㅁ', 'ㅜ'], ['ㅂ', 'ㅏ'], ['ㅅ', 'ㅣ']],
    homework: {
      sayTimes: 5,
      readAloud: ['가', '나', '다', '라', '마', '바', '사'],
    },
  },
  {
    id: '4',
    number: 4,
    title: 'Double consonants & reading words',
    korean: '쌍자음과 단어 읽기',
    summary: 'The 5 double consonants, the two ways a block is laid out, and how blocks join into words you can read.',
    goals: [
      'Recognise, pronounce and write the 5 double consonants ㄲ ㄸ ㅃ ㅆ ㅉ.',
      'Tell side-by-side blocks (가, 까) from top-to-bottom blocks (고, 꼬) by looking at the vowel.',
      'Join blocks from left to right to read, write and say everyday words such as 나무, 아빠 and 토끼.',
    ],
    letterKind: 'consonant',
    letters: DOUBLE_CONSONANTS,
    words: LESSON4_WORDS,
    // Practised here too, sharing their progress with the lesson that introduced them.
    reviewWords: ['나비', '모자', '우유', '포도', '아기', '나무', '바다', '고기', '사자', '치마', '바지', '어머니', '아버지'],
    // The builder offers the basic consonants as well, with all ten basic vowels.
    buildWithBasics: true,
    drills: [
      { id: 'A', title: 'Drill set A', note: 'Plain, then tight', items: ['가', '까', '다', '따', '바', '빠', '사', '싸', '자', '짜'] },
      {
        id: 'B', title: 'Drill set B', note: 'Plain, tight, then with a puff of air',
        items: ['가', '까', '카', '다', '따', '타', '바', '빠', '파', '자', '짜', '차'],
      },
      { id: 'C', title: 'Word drill A', note: 'Words with basic consonants', items: ['나무', '바다', '구두', '누나', '어머니'] },
      { id: 'D', title: 'Word drill B', note: 'Words with double consonants', items: ['아빠', '토끼', '꼬리', '쓰기', '찌개'] },
    ],
    worksheet: [
      ['ㄱ', 'ㅏ'], ['ㄲ', 'ㅏ'], ['ㄴ', 'ㅗ'], ['ㄸ', 'ㅗ'],
      ['ㅂ', 'ㅜ'], ['ㅃ', 'ㅜ'], ['ㅅ', 'ㅡ'], ['ㅆ', 'ㅡ'],
    ],
    wordWorksheet: ['나무', '바다', '아빠', '토끼', '꼬리', '쓰기'],
    matchWords: ['나무', '아빠', '토끼', '꼬리', '바다'],
    homework: {
      sayTimes: 5,
      writeTimes: 3,
      writeItems: HOMEWORK4,
      readAloud: HOMEWORK4,
    },
  },
]);

/** The five vowels the syllable chart pairs with each consonant. */
export const CHART_VOWELS = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅣ'];

/** “vowel” or “consonant”, for headings and counts. */
export function letterNoun(lesson, plural = false) {
  if (lesson.letterKind === 'vowel') return plural ? t('vowels') : t('vowel');
  return plural ? t('consonants') : t('consonant');
}

export const getLesson = (id) => LESSONS.find((l) => l.id === String(id));

// Practice items: one per letter and one per word. A letter item is practised
// as its open syllable: a vowel with the silent ㅇ (아), a consonant with ㅏ (가).
export const itemId = (lessonId, kind, hangul) => `${lessonId}:${kind}:${hangul}`;

const wordItem = (lesson, w) => ({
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
});

/** A word from an earlier lesson, keeping its own id so progress is shared, not repeated. */
function reviewItem(lesson, hangul) {
  for (const earlier of LESSONS) {
    if (earlier === lesson) break;
    const w = earlier.words.find((x) => x.hangul === hangul);
    if (w) return { ...wordItem(earlier, w), source: 'review' };
  }
  throw new Error(`Lesson ${lesson.id} reviews ${hangul}, which no earlier lesson teaches.`);
}

/** Letters (vowels or consonants) as opposed to words. */
export const isLetterItem = (item) => item.kind !== 'word';

export function lessonItems(lesson) {
  const consonant = lesson.letterKind === 'consonant';
  const letters = lesson.letters.map((v) => ({
    id: itemId(lesson.id, consonant ? 'c' : 'v', v.char),
    kind: consonant ? 'consonant' : 'vowel',
    lessonId: lesson.id,
    hangul: v.char,
    syllable: consonant ? v.syllable : withIeung(v.char),
    roman: v.roman,
    romanAlt: v.romanAlt ?? [],
    // What the sound is, shown after [roman] in answers and choices.
    hint: consonant ? `${v.nameRoman}: ${v.guide}` : t('as in {guide}', { guide: v.guide }),
    meaning: consonant ? `[${v.sound}] ${v.nameRoman}` : `[${v.roman}] ${t('as in {guide}', { guide: v.guide })}`,
    letter: v,
  }));
  const words = lesson.words.map((w) => wordItem(lesson, w));
  const review = (lesson.reviewWords ?? []).map((h) => reviewItem(lesson, h));
  return [...letters, ...words, ...review];
}

/** Every item once: review words belong to the lesson that introduced them. */
export const ALL_ITEMS = LESSONS.flatMap(lessonItems).filter((i) => i.source !== 'review');
export const findItem = (id) => ALL_ITEMS.find((i) => i.id === id);
