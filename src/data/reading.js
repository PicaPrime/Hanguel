// The "Learn to read" track: a fast way in. Each round shows a few letters on
// one screen, then practises them in at least ten real words. Words an English
// speaker already knows by sound (피자, 커피, 드라마) come first. A round only uses
// letters from itself and the rounds before it; reading.test.js checks this.
import { localize } from '../i18n/index.js';
import { compose, romanize, withIeung } from '../lib/hangul.js';
import { BASIC_CONSONANTS, BASIC_VOWELS, COMPOUND_VOWELS, DOUBLE_CONSONANTS } from './lessons.js';

const LETTERS = new Map(
  [
    ...[...BASIC_VOWELS, ...COMPOUND_VOWELS].map((v) => ({
      ...v,
      kind: 'vowel',
      sound: v.roman,
      syllable: withIeung(v.char),
    })),
    ...[...BASIC_CONSONANTS, ...DOUBLE_CONSONANTS].map((c) => ({ ...c, kind: 'consonant', syllable: compose(c.char, 'ㅏ') })),
  ].map((l) => [l.char, { ...l, id: l.char }]),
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
        letters: ['ㅍ', 'ㅣ', 'ㅈ', 'ㅏ', 'ㅇ', 'ㅋ'],
        intro: [
          'Letters are packed into square blocks, and one block is one syllable.',
          'ㅣ and ㅏ stand to the right of the consonant. A block that starts with a vowel sound gets a silent ㅇ.',
        ],
        keyword: '피자',
        words: [
          word('피자', 'pizza'),
          word('파이', 'pie'),
          word('카피', 'copy'),
          word('키', 'height / key', ['height', 'key']),
          word('아이', 'child'),
          word('아파', 'it hurts'),
          word('파', 'green onion'),
          word('자', 'ruler'),
          word('피', 'blood'),
          word('이자', 'interest (on money)', ['interest']),
          word('이', 'tooth / two', ['tooth', 'two']),
        ],
      },
      {
        letters: ['ㅓ', 'ㄴ'],
        intro: [
          'Korean has no f. The nearest sound is ㅍ, so coffee becomes keo-pi.',
        ],
        keyword: '커피',
        words: [
          word('커피', 'coffee'),
          word('파니니', 'panini'),
          word('지니', 'genie'),
          word('나', 'I / me', ['me']),
          word('너', 'you'),
          word('저', 'I / me (polite)', ['me']),
          word('나이', 'age'),
          word('아니', 'no'),
          word('커', 'it’s big', ['big']),
          word('저자', 'author'),
          word('자아', 'self, ego', ['self', 'ego']),
        ],
      },
      {
        letters: ['ㅗ', 'ㅂ'],
        intro: [
          'ㅗ is wide, so it goes underneath its consonant instead of beside it.',
        ],
        keyword: '피아노',
        words: [
          word('피아노', 'piano'),
          word('바나나', 'banana'),
          word('코코아', 'cocoa'),
          word('카지노', 'casino'),
          word('나비', 'butterfly'),
          word('코', 'nose'),
          word('비', 'rain'),
          word('오이', 'cucumber'),
          word('바지', 'trousers', ['pants']),
          word('오너', 'owner'),
          word('오', 'five'),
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
        intro: [
          'ㅡ is a faint “eu” that lies underneath. In borrowed words, try ignoring it: beo-seu is bus.',
        ],
        keyword: '버스',
        words: [
          word('버스', 'bus'),
          word('가스', 'gas'),
          word('키스', 'kiss'),
          word('보스', 'boss'),
          word('서비스', 'service'),
          word('고기', 'meat'),
          word('사자', 'lion'),
          word('아기', 'baby'),
          word('소', 'cow'),
          word('시소', 'seesaw'),
          word('스키', 'ski'),
          word('가지', 'aubergine, eggplant', ['aubergine', 'eggplant']),
        ],
      },
      {
        letters: ['ㅌ', 'ㅁ'],
        intro: [
          'The vowel’s long stroke tells you where it goes: standing up, it’s on the right; lying down, it’s below.',
        ],
        keyword: '토마토',
        words: [
          word('토마토', 'tomato'),
          word('버터', 'butter'),
          word('기타', 'guitar'),
          word('마스크', 'mask'),
          word('파티', 'party'),
          word('모자', 'hat'),
          word('토스트', 'toast'),
          word('스타', 'star, celebrity', ['star']),
          word('어머니', 'mother'),
          word('이마', 'forehead'),
          word('모기', 'mosquito'),
          word('미소', 'smile'),
        ],
      },
      {
        letters: ['ㄷ', 'ㄹ', 'ㅜ'],
        intro: [
          'Korean doesn’t run two consonants together, so “dr” gets a ㅡ in between: deu-ra-ma.',
        ],
        keyword: '드라마',
        words: [
          word('드라마', 'drama, TV series', ['drama', 'tv series']),
          word('라디오', 'radio'),
          word('주스', 'juice'),
          word('쿠키', 'cookie'),
          word('두부', 'tofu'),
          word('아프리카', 'Africa'),
          word('바다', 'sea'),
          word('나무', 'tree, wood', ['tree', 'wood']),
          word('구두', 'dress shoes', ['shoes']),
          word('다리', 'leg / bridge', ['leg', 'bridge']),
          word('우리', 'we, us, our', ['we', 'us', 'our']),
          word('도시', 'city'),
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
          'A block can have a third letter at the bottom. Read it last: 한 is h, a, n.',
          'A final consonant is cut short. At the bottom, ㄱ sounds like k and ㄹ sounds like l.',
        ],
        keyword: '한국',
        words: [
          word('한국', 'South Korea', ['korea', 'hankuk']),
          word('한글', 'Hangeul, the Korean alphabet', ['hangul', 'korean alphabet']),
          word('서울', 'Seoul'),
          word('부산', 'Busan', ['pusan']),
          word('김치', 'kimchi'),
          word('치킨', 'fried chicken', ['chicken']),
          word('기차', 'train'),
          word('치즈', 'cheese'),
          word('하늘', 'sky'),
          word('친구', 'friend'),
          word('집', 'house, home', ['house', 'home']),
          word('사람', 'person'),
        ],
      },
      {
        letters: ['ㅑ', 'ㅕ'],
        intro: [
          'Add a second short stroke to ㅏ or ㅓ and you add a y: ya, yeo.',
          'At the bottom of a block, ㅇ isn’t silent: it says ng, as in song.',
        ],
        keyword: '안녕',
        words: [
          word('안녕', 'hi / bye', ['hi', 'bye', 'hello']),
          word('강남', 'Gangnam, a district of Seoul', ['kangnam']),
          word('공항', 'airport'),
          word('방콕', 'Bangkok'),
          word('평양', 'Pyongyang'),
          word('야구', 'baseball'),
          word('영어', 'English (the language)', ['english']),
          word('여자', 'woman'),
          word('여름', 'summer'),
          word('가방', 'bag'),
          word('약', 'medicine'),
          word('이야기', 'story'),
        ],
      },
      {
        letters: ['ㅛ', 'ㅠ'],
        intro: [
          'The same trick with the wide vowels: a second short stroke turns o into yo, and u into yu.',
        ],
        keyword: '뉴욕',
        words: [
          word('뉴욕', 'New York'),
          word('뉴스', 'news'),
          word('요가', 'yoga'),
          word('컴퓨터', 'computer'),
          word('우유', 'milk'),
          word('비빔밥', 'bibimbap, rice mixed with vegetables'),
          word('불고기', 'bulgogi, marinated grilled beef'),
          word('요리', 'cooking'),
          word('휴지', 'tissue, toilet paper', ['tissue', 'toilet paper']),
          word('학교', 'school'),
          word('유리', 'glass (the material)', ['glass']),
          word('휴가', 'holiday, time off', ['holiday', 'vacation']),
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
          'Most people say ㅐ and ㅔ the same way, like the e in bed.',
          'ㅅ before ㅣ sounds like sh, so 시 is said “shi”. At the bottom of a block, ㅅ sounds like t.',
        ],
        keyword: '택시',
        words: [
          word('택시', 'taxi'),
          word('호텔', 'hotel'),
          word('카메라', 'camera'),
          word('메뉴', 'menu'),
          word('테니스', 'tennis'),
          word('케이팝', 'K-pop'),
          word('인터넷', 'internet'),
          word('케이크', 'cake'),
          word('노래', 'song'),
          word('가게', 'shop', ['store']),
          word('새', 'bird'),
          word('배', 'pear / boat', ['pear', 'boat']),
        ],
      },
      {
        letters: ['ㅘ', 'ㅝ', 'ㅟ'],
        intro: [
          'These vowels have a wide part and a tall part, so they wrap around the consonant: below it and to its right.',
        ],
        keyword: '와이파이',
        words: [
          word('와이파이', 'wifi'),
          word('키위', 'kiwi'),
          word('샤워', 'shower'),
          word('타워', 'tower'),
          word('원', 'won, the Korean currency'),
          word('화장실', 'toilet, bathroom', ['toilet', 'bathroom']),
          word('태권도', 'taekwondo'),
          word('사과', 'apple'),
          word('과자', 'snack'),
          word('전화', 'telephone', ['phone']),
          word('병원', 'hospital'),
          word('귀', 'ear'),
        ],
      },
      {
        letters: ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ'],
        intro: [
          'Five consonants can be doubled. The sound gets tighter, with no puff of air, and the pair shares one letter’s space.',
        ],
        keyword: '오빠',
        words: [
          word('오빠', 'older brother (said by a woman)', ['brother', 'older brother']),
          word('아빠', 'dad'),
          word('빵', 'bread'),
          word('딸기', 'strawberry'),
          word('토끼', 'rabbit'),
          word('쌀', 'uncooked rice', ['rice']),
          word('찌개', 'stew'),
          word('떡', 'rice cake'),
          word('꽃', 'flower'),
          word('코끼리', 'elephant'),
          word('어깨', 'shoulder'),
          word('꼬리', 'tail'),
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
