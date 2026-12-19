// The "Learn to read" track: a fast way in. Each round teaches a few letters,
// then uses them straight away in real words, most of which an English speaker
// already knows by sound (피자, 커피, 드라마). A round only uses letters from
// itself and the rounds before it; reading.test.js checks this.
import { localize, t } from '../i18n/index.js';
import { compose, romanize, withIeung } from '../lib/hangul.js';
import { BASIC_CONSONANTS, BASIC_VOWELS, COMPOUND_VOWELS } from './lessons.js';

// Letters are described in lessons.js. These replace a lesson tip where it
// leans on a letter or lesson this track hasn't reached.
const TIPS = {
  ㅍ: 'A p with a strong puff of air. Hold your hand in front of your mouth: you should feel it.',
  ㅋ: 'A k with a crisp burst of air from the back of the mouth.',
  ㅌ: 'A t with a strong puff of air.',
  ㅇ: 'Every block has to start with a consonant. When a syllable starts with a vowel, ㅇ fills the empty place and makes no sound.',
  ㅂ: 'Both lips press together and release gently: softer than ㅍ, with no puff of air. It’s spelled b in these rounds.',
  ㄱ: 'Softer than ㅋ, with no puff of air. It lands somewhere between g and k, and it’s spelled g in these rounds.',
  ㄷ: 'Softer than ㅌ, with no puff of air. It lands somewhere between d and t, and it’s spelled d in these rounds.',
  ㄹ: 'One light tap of the tongue tip, somewhere between English r and l. It’s spelled r at the start of a block.',
};

export const DOUBLE_CONSONANTS = localize([
  { char: 'ㄲ', name: '쌍기역', nameRoman: 'Ssang-giyeok', sound: 'kk', guide: 'a tight k, as in sky', tip: 'ㄱ written twice. Tense your throat and let out no air.' },
  { char: 'ㄸ', name: '쌍디귿', nameRoman: 'Ssang-digeut', sound: 'tt', guide: 'a tight t, as in stop', tip: 'ㄷ written twice: the same place, held tighter.' },
  { char: 'ㅃ', name: '쌍비읍', nameRoman: 'Ssang-bieup', sound: 'pp', guide: 'a tight p, as in spy', tip: 'ㅂ written twice. Press your lips firmly, then release without a puff.' },
  { char: 'ㅆ', name: '쌍시옷', nameRoman: 'Ssang-siot', sound: 'ss', guide: 'a tense, hissed s', tip: 'ㅅ written twice: sharper and stronger.' },
  { char: 'ㅉ', name: '쌍지읒', nameRoman: 'Ssang-jieut', sound: 'jj', guide: 'a tight j, with no air', tip: 'ㅈ written twice: the same place, held tighter.' },
]);

const tipFor = (letter) => (TIPS[letter.char] ? t(TIPS[letter.char]) : letter.tip);

const LETTERS = new Map(
  [
    ...[...BASIC_VOWELS, ...COMPOUND_VOWELS].map((v) => ({
      ...v,
      kind: 'vowel',
      sound: v.roman,
      syllable: withIeung(v.char),
    })),
    ...[...BASIC_CONSONANTS, ...DOUBLE_CONSONANTS].map((c) => ({ ...c, kind: 'consonant', syllable: compose(c.char, 'ㅏ') })),
  ].map((l) => [l.char, { ...l, id: l.char, tip: tipFor(l) }]),
);

/** Everything the track says about one letter. */
export const readingLetter = (char) => LETTERS.get(char);

// `also` lists other answers to accept: the usual English spelling of a Korean
// word (hangul for 한글) or a shorter form of the meaning. The English
// meaning is always one of them, so it still counts when meanings are shown in Bangla.
const word = (hangul, meaning, also = []) => ({
  id: `read:${hangul}`,
  kind: 'word',
  hangul,
  syllable: hangul,
  roman: romanize(hangul),
  meaning,
  also: [meaning, ...also],
});

export const READING_LEVELS = localize([
  {
    id: 1,
    title: 'Words you already know',
    summary: 'A consonant, a vowel, one block. Ten letters are enough for half a café menu.',
    rounds: [
      {
        letters: ['ㅍ', 'ㅣ', 'ㅈ', 'ㅏ'],
        intro: [
          'Hangeul is an alphabet. Its letters aren’t written in a row: they’re packed into square blocks, and each block is one syllable.',
          'Four letters are enough for your first word.',
        ],
        keyword: '피자',
        build: [
          '피자 has two blocks, so it has two syllables: pi, then ja.',
          'ㅣ and ㅏ are tall vowels. A tall vowel stands to the right of its consonant.',
          'Korean has no z, so it borrows the nearest sound it has, and pizza becomes pi-ja.',
        ],
        words: [word('피자', 'pizza'), word('파', 'green onion'), word('자', 'ruler'), word('피', 'blood')],
      },
      {
        letters: ['ㅋ', 'ㅓ', 'ㅇ'],
        intro: ['Three more letters, and one of them is silent.'],
        keyword: '커피',
        build: [
          'ㅓ is a tall vowel too, so 커 is built just like 피: consonant on the left, vowel on the right.',
          'Korean has no f either. The nearest sound is ㅍ, so coffee becomes keo-pi.',
        ],
        words: [
          word('커피', 'coffee'),
          word('파이', 'pie'),
          word('카피', 'copy'),
          word('키', 'height / key', ['height', 'key']),
          word('아이', 'child'),
          word('아파', 'it hurts'),
        ],
      },
      {
        letters: ['ㄴ', 'ㅗ', 'ㅂ'],
        intro: ['So far every vowel has been tall. This round has your first wide one.'],
        keyword: '피아노',
        build: [
          'Look at the last block, 노. ㅗ is wide, so it goes underneath its consonant instead of beside it.',
          'In the middle block, 아, the silent ㅇ holds the consonant’s place.',
        ],
        words: [
          word('피아노', 'piano'),
          word('바나나', 'banana'),
          word('코코아', 'cocoa'),
          word('카지노', 'casino'),
          word('나비', 'butterfly'),
          word('코', 'nose'),
          word('비', 'rain'),
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Out and about',
    summary: 'Eight more letters, and why borrowed words grow extra syllables.',
    rounds: [
      {
        letters: ['ㅅ', 'ㅡ', 'ㄱ'],
        intro: ['Korean never ends a syllable on an s sound. Here’s what it does instead.'],
        keyword: '버스',
        build: [
          'To keep the s in bus, Korean gives ㅅ the lightest vowel it has: ㅡ. So bus becomes beo-seu.',
          'ㅡ is a wide vowel, so it lies underneath ㅅ.',
          'When a borrowed word ends in a faint “eu”, try ignoring it. The English word often appears.',
        ],
        words: [
          word('버스', 'bus'),
          word('가스', 'gas'),
          word('키스', 'kiss'),
          word('보스', 'boss'),
          word('서비스', 'service'),
          word('고기', 'meat'),
          word('사자', 'lion'),
        ],
      },
      {
        letters: ['ㅌ', 'ㅁ'],
        intro: ['Only two new letters this time, and plenty to read with them.'],
        keyword: '토마토',
        build: [
          'Three blocks: to, ma, to. The wide ㅗ sits underneath, and the tall ㅏ stands beside.',
          'The vowel’s long stroke tells you where it goes: standing up, it’s on the right; lying down, it’s below.',
        ],
        words: [
          word('토마토', 'tomato'),
          word('버터', 'butter'),
          word('기타', 'guitar'),
          word('마스크', 'mask'),
          word('파티', 'party'),
          word('모자', 'hat'),
        ],
      },
      {
        letters: ['ㄷ', 'ㄹ', 'ㅜ'],
        intro: ['With these three you can read most borrowed words that have no final consonant.'],
        keyword: '드라마',
        build: [
          'Korean doesn’t run two consonants together, so “dr” gets a ㅡ in between: deu-ra-ma.',
          'A 드라마 is a TV series. K-drama is short for Korean 드라마.',
        ],
        words: [
          word('드라마', 'drama, TV series', ['drama', 'tv series']),
          word('라디오', 'radio'),
          word('주스', 'juice'),
          word('쿠키', 'cookie'),
          word('두부', 'tofu'),
          word('아프리카', 'Africa'),
          word('바다', 'sea'),
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Around Korea',
    summary: 'Blocks with a third letter at the bottom: cities, signs and dinner.',
    rounds: [
      {
        letters: ['ㅎ', 'ㅊ'],
        intro: [
          'Until now each block has had two letters. Many have a third: a final consonant, written at the bottom.',
          'Korean calls it 받침 (batchim), a support, because it sits under the block and holds it up.',
        ],
        keyword: '한국',
        build: [
          'In 한, read the top first, left to right, then drop to the bottom: h, a, n.',
          '국 has a wide vowel, so all three letters stack: g, u, k.',
          'A final consonant is cut short. At the bottom, ㄱ sounds like k and ㄹ sounds like l.',
        ],
        words: [
          word('한국', 'South Korea', ['korea', 'hankuk']),
          word('한글', 'Hangeul, the Korean alphabet', ['hangul', 'korean alphabet']),
          word('서울', 'Seoul'),
          word('부산', 'Busan', ['pusan']),
          word('김치', 'kimchi'),
          word('치킨', 'fried chicken', ['chicken']),
          word('기차', 'train'),
        ],
      },
      {
        letters: ['ㅑ', 'ㅕ'],
        intro: [
          'Add a second short stroke to ㅏ or ㅓ and you add a y: ya, yeo.',
          'And ㅇ has been hiding something: at the bottom of a block it isn’t silent.',
        ],
        keyword: '안녕',
        build: [
          'The ㅇ at the start of 안 is silent, as before: an.',
          'The ㅇ at the bottom of 녕 says ng, as in song: nyeong.',
          'Together they make an-nyeong. Friends say it for both hi and bye.',
        ],
        words: [
          word('안녕', 'hi / bye', ['hi', 'bye', 'hello']),
          word('강남', 'Gangnam, a district of Seoul', ['kangnam']),
          word('공항', 'airport'),
          word('방콕', 'Bangkok'),
          word('평양', 'Pyongyang'),
          word('야구', 'baseball'),
          word('영어', 'English (the language)', ['english']),
        ],
      },
      {
        letters: ['ㅛ', 'ㅠ'],
        intro: ['The same trick with the wide vowels: a second short stroke turns o into yo, and u into yu.'],
        keyword: '뉴욕',
        build: [
          '뉴 is n + yu, with the wide ㅠ underneath.',
          '욕 starts with a silent ㅇ and ends in a cut-short ㄱ: yok.',
          'Say nyu-yok at normal speed and you’re in New York.',
        ],
        words: [
          word('뉴욕', 'New York'),
          word('뉴스', 'news'),
          word('요가', 'yoga'),
          word('컴퓨터', 'computer'),
          word('우유', 'milk'),
          word('비빔밥', 'bibimbap, rice mixed with vegetables'),
          word('불고기', 'bulgogi, marinated grilled beef'),
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Joined and doubled',
    summary: 'Nothing new to draw: every letter here is made of ones you can already read.',
    rounds: [
      {
        letters: ['ㅐ', 'ㅔ'],
        intro: [
          'These two vowels are a letter you know plus ㅣ: ㅏ + ㅣ is ㅐ, and ㅓ + ㅣ is ㅔ.',
          'Most people say them the same way, like the e in bed. Only the spelling tells them apart.',
        ],
        keyword: '택시',
        build: [
          '택 is t + ae with a cut-short ㄱ at the bottom: taek.',
          'ㅅ before ㅣ sounds like sh, so 시 is said “shi”. It’s still spelled si.',
          'ㅅ at the bottom of a block is cut short too, and sounds like t. Watch for it in this round.',
        ],
        words: [
          word('택시', 'taxi'),
          word('호텔', 'hotel'),
          word('카메라', 'camera'),
          word('메뉴', 'menu'),
          word('테니스', 'tennis'),
          word('케이팝', 'K-pop'),
          word('인터넷', 'internet'),
        ],
      },
      {
        letters: ['ㅘ', 'ㅝ', 'ㅟ'],
        intro: [
          'Run ㅗ into ㅏ quickly and you get wa. Korean writes it the same way: ㅘ.',
          'These vowels have a wide part and a tall part, so they wrap around the consonant: below it and to its right.',
        ],
        keyword: '와이파이',
        build: [
          'In 와, the silent ㅇ sits in the corner that ㅘ makes.',
          'The rest you’ve known since round 2: wa-i-pa-i, the word on every café wall.',
        ],
        words: [
          word('와이파이', 'wifi'),
          word('키위', 'kiwi'),
          word('샤워', 'shower'),
          word('타워', 'tower'),
          word('원', 'won, the Korean currency'),
          word('화장실', 'toilet, bathroom', ['toilet', 'bathroom']),
          word('태권도', 'taekwondo'),
        ],
      },
      {
        letters: ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ'],
        intro: [
          'Five consonants can be doubled. The sound gets tighter, with no puff of air, and the pair shares one letter’s space.',
        ],
        keyword: '오빠',
        build: [
          'ㅃ is ㅂ written twice, and the pair goes before the vowel: o-ppa.',
          'A woman calls her older brother 오빠, or an older man she’s close to. K-dramas are full of it.',
        ],
        words: [
          word('오빠', 'older brother (said by a woman)', ['brother', 'older brother']),
          word('아빠', 'dad'),
          word('빵', 'bread'),
          word('딸기', 'strawberry'),
          word('토끼', 'rabbit'),
          word('쌀', 'uncooked rice', ['rice']),
          word('찌개', 'stew'),
          word('떡', 'rice cake'),
        ],
      },
    ],
  },
]);

/** All rounds in order, numbered 1 upwards, each with its level. */
export const READING_ROUNDS = READING_LEVELS.flatMap((level) => level.rounds.map((round) => ({ ...round, level }))).map(
  (round, i) => ({ ...round, id: String(i + 1), number: i + 1 }),
);
export const getRound = (id) => READING_ROUNDS.find((r) => r.id === String(id));

/** Letters met before a round, oldest first. */
export const lettersBefore = (round) =>
  READING_ROUNDS.filter((r) => r.number < round.number).flatMap((r) => r.letters);
