// The road from no Korean at all to reading real text, in eight stages. The order
// follows the research in docs/RESEARCH.md. The "ready" checks are our own rule of
// thumb, not a measured threshold, so no stage is locked behind one.

import { localize } from '../i18n/index.js';

// `lesson` and `rounds` are what the app measures progress with. `soon` marks a
// stage no lesson teaches yet, and `beyond` one the app doesn't plan to teach.
export const ROADMAP = localize([
  {
    id: 'basic-vowels',
    title: 'Blocks and basic vowels',
    lesson: '1',
    what: 'How Hangeul packs letters into square blocks, the silent ㅇ, and the ten basic vowels.',
    why: 'A vowel can be said on its own, so you can read aloud from the first day.',
    ready: 'you can read all ten in any order, and write them without looking.',
  },
  {
    id: 'compound-vowels',
    title: 'Compound vowels',
    lesson: '2',
    what: 'The eleven vowels made by joining two you already know.',
    why: 'There are no new shapes to learn, only new pairs.',
    ready: 'you recognise about nine in ten. ㅐ and ㅔ sounding the same is normal: most Koreans say them alike.',
  },
  {
    id: 'basic-consonants',
    title: 'Basic consonants',
    lesson: '3',
    what: 'The 14 basic consonants, and how each one joins a vowel to make a syllable.',
    why: 'With vowels and consonants together you can read hundreds of syllables.',
    ready: 'you can read a syllable you’ve never seen without its English spelling.',
  },
  {
    id: 'real-words',
    title: 'Real words',
    rounds: true,
    what: 'Twelve short rounds of words you can guess, such as pizza, hotel and taxi.',
    why: 'Sounding out new words is the real test of reading. You can also do these beside stages 1 to 3.',
    ready: 'you can sound out about nine in ten words the first time you see them.',
    blocks: '피자',
  },
  {
    id: 'double-consonants',
    title: 'Double consonants',
    lesson: '4',
    what: 'The five tight sounds ㄲ ㄸ ㅃ ㅆ ㅉ, and how they differ from the plain ones.',
    why: 'Each one is a letter you know, written twice.',
    ready: 'you can read and write all five. Hearing the difference often takes longer, so don’t wait for that.',
    blocks: '까따빠싸짜',
    links: [
      { to: '/read/12', label: 'Read them in round 12' },
      { to: '/write?v=ㄲ', label: 'Watch them being written' },
    ],
  },
  {
    id: 'final-consonants',
    title: 'Final consonants',
    korean: '받침',
    lesson: '5',
    what: 'The consonant at the bottom of a block. Many letters can go there, but they make only seven sounds.',
    why: 'You need to read whole blocks first. Everything in the next stage depends on this one.',
    ready: 'you can say why these four blocks sound the same.',
    blocks: '낫낮낯낱',
    links: [{ to: '/read/7', label: 'Meet them in round 7' }],
  },
  {
    id: 'sound-changes',
    title: 'Sound changes',
    soon: true,
    what: 'What happens where two blocks meet. A final consonant can slide into the next block or change its sound. Blocks with two final letters belong here too.',
    why: 'It’s why spoken Korean doesn’t always match the spelling.',
    ready: 'you can read these two the way they’re said.',
    said: [
      { word: '한국어', sound: '한구거', meaning: 'the Korean language' },
      { word: '합니다', sound: '함니다', meaning: 'a polite “do”' },
    ],
  },
  {
    id: 'beyond',
    title: 'Beyond Hangeul',
    beyond: true,
    what: 'Words, sentences, grammar and listening.',
    why: 'Reading a word aloud isn’t the same as knowing what it means. From here you need a Korean course, and this app stays useful for review.',
  },
]).map((stage, i) => ({ ...stage, number: i + 1 }));
