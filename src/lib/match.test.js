import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, BASIC_CONSONANTS, DOUBLE_CONSONANTS, getLesson, lessonItems, letterSay } from '../data/lessons.js';
import { STROKES } from '../data/strokes.js';
import { decompose, romanize, soundAlike } from './hangul.js';
import { checkDictation, checkHangul, checkRoman, checkSpeech, explainDifference } from './match.js';
import { makeQuestion } from './questions.js';

const items = lessonItems(getLesson('1'));
const item = (h) => items.find((i) => i.hangul === h);

describe('typed Hangul', () => {
  it('accepts the word with or without spaces', () => {
    expect(checkHangul('여우', item('여우')).status).toBe('correct');
    expect(checkHangul(' 여 우 ', item('여우')).status).toBe('correct');
  });
  it('accepts a vowel alone or with ㅇ', () => {
    expect(checkHangul('ㅑ', item('ㅑ')).status).toBe('correct');
    expect(checkHangul('야', item('ㅑ')).status).toBe('correct');
  });
  it('explains a wrong vowel', () => {
    const r = checkHangul('어이', item('아이'));
    expect(r.status).toBe('wrong');
    expect(r.detail).toBe('The vowel in the 1st block should be ㅏ, not ㅓ.');
  });
  it('explains a wrong bare vowel', () => {
    expect(checkHangul('ㅓ', item('ㅣ')).detail).toBe('You typed ㅓ [eo]; this one is ㅣ [i].');
  });
  it('explains a vowel left without ㅇ inside a word', () => {
    expect(checkHangul('오ㅣ', item('오이')).detail).toBe('A vowel never stands alone in a word: write 이, not ㅣ.');
  });
  it('treats empty input as empty', () => {
    expect(checkHangul('   ', item('아이')).status).toBe('empty');
  });
});

describe('romanization', () => {
  it('ignores hyphens and case', () => {
    expect(checkRoman('Yeo U', item('여우')).status).toBe('correct');
  });
  it('allows a one-letter slip that is not another syllable, softly', () => {
    const r = checkRoman('yeoyuu', item('여유'));
    expect(r.status).toBe('correct');
    expect(r.soft).toBe(true);
    expect(r.detail).toMatch(/yeo-yu/);
  });
  it('never forgives a slip that changes a vowel, and names the block', () => {
    expect(checkRoman('yeou', item('여유'))).toEqual({
      status: 'wrong',
      detail: 'The 2nd block is “yu” (유), not “u” (우).',
    });
    expect(checkRoman('yoyu', item('요요')).status).toBe('wrong');
  });
  it('explains a wrong single sound', () => {
    expect(checkRoman('o', item('ㅜ')).detail).toBe('It’s “u” (우), not “o” (오).');
  });
  it('rejects a different word', () => {
    expect(checkRoman('o-i', item('아이')).status).toBe('wrong');
  });
});

describe('speech', () => {
  it('accepts any matching alternative', () => {
    expect(checkSpeech(['아', '아이'], item('아이')).status).toBe('correct');
  });
  it('accepts digits for number words', () => {
    expect(checkSpeech(['5'], item('오')).status).toBe('correct');
    expect(checkSpeech(['2'], item('이')).status).toBe('correct');
  });
  it('reports a close miss with what was heard', () => {
    const r = checkSpeech(['어이'], item('아이'));
    expect(r.status).toBe('close');
    expect(r.heard).toBe('어이');
    expect(r.heardRoman).toBe('eo-i');
  });
  it('handles silence', () => {
    expect(checkSpeech([], item('아이')).status).toBe('empty');
  });
});

describe('explainDifference', () => {
  it('notes a different number of blocks', () => {
    expect(explainDifference('아이', '아')).toMatch(/2 blocks/);
  });
});

describe('double consonants and words (lesson 4)', () => {
  const l4 = lessonItems(getLesson('4'));
  const c = (h) => l4.find((i) => i.hangul === h);
  it('practises each double consonant as its syllable with ㅏ', () => {
    expect(['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ'].map((x) => c(x).syllable).join('')).toBe('까따빠싸짜');
    expect(c('ㅉ').roman).toBe('jja');
    expect(checkHangul('ㄲ', c('ㄲ')).status).toBe('correct');
    expect(checkHangul('까', c('ㄲ')).status).toBe('correct');
  });
  it('explains a basic letter typed once or twice', () => {
    expect(checkHangul('ㄱ', c('ㄲ')).detail).toBe('You typed ㄱ [g]; this one is ㄲ [kk].');
    expect(checkHangul('ㄱㄱ', c('ㄲ')).detail).toBe('ㄲ is one letter: press Shift and ㄱ, not ㄱ twice.');
  });
  it('keeps plain, tight and aspirated apart in words', () => {
    expect(checkHangul('아바', c('아빠')).detail).toBe('The first consonant in the 2nd block should be ㅃ, not ㅂ.');
    expect(checkRoman('apa', c('아빠')).status).toBe('wrong');
    expect(checkRoman('appa', c('아빠')).status).toBe('correct');
  });
  it('romanizes every word the way the data says', () => {
    for (const w of l4.filter((i) => i.kind === 'word')) expect(romanize(w.hangul)).toBe(w.roman);
  });
  it('shares review words with the lesson that taught them', () => {
    expect(c('나무').id).toBe('3:w:나무');
    expect(c('우유').id).toBe('1:w:우유');
    expect(new Set(ALL_ITEMS.map((i) => i.id)).size).toBe(ALL_ITEMS.length);
    const words = ALL_ITEMS.filter((i) => i.kind === 'word').map((i) => i.hangul);
    expect(new Set(words).size).toBe(words.length);
  });
  it('has a word item behind every worksheet, matching and homework word', () => {
    const l = getLesson('4');
    for (const w of [...l.wordWorksheet, ...l.matchWords, ...l.homework.writeItems.filter((x) => x.length > 1)]) {
      expect(c(w)?.kind, w).toBe('word');
    }
  });
  it('names each consonant with a word that ends in that letter', () => {
    for (const x of [...BASIC_CONSONANTS, ...DOUBLE_CONSONANTS]) {
      expect(decompose(x.name.at(-1)).jong, x.char).toBe(x.doubled ?? x.char);
    }
  });
  it('draws a double consonant as two copies of the basic letter', () => {
    for (const x of DOUBLE_CONSONANTS) {
      expect(STROKES[x.char].length).toBe(2 * STROKES[x.doubled].length);
      for (const d of STROKES[x.char]) expect(d).toMatch(/^M[\d.]+ [\d.]+( [HV][\d.]+| L[\d.]+ [\d.]+)+$/);
    }
  });
});

describe('consonant letters (lesson 3)', () => {
  const l3 = lessonItems(getLesson('3'));
  const c = (h) => l3.find((i) => i.hangul === h);
  it('practises each consonant as its syllable with ㅏ', () => {
    expect(c('ㄱ').syllable).toBe('가');
    expect(c('ㅊ').roman).toBe('cha');
    expect(c('ㅇ').roman).toBe('a');
  });
  it('accepts the consonant alone or with ㅏ', () => {
    expect(checkHangul('ㄱ', c('ㄱ')).status).toBe('correct');
    expect(checkHangul('가', c('ㄱ')).status).toBe('correct');
  });
  it('names a different consonant and its sound', () => {
    expect(checkHangul('ㅋ', c('ㄱ')).detail).toBe('You typed ㅋ [k]; this one is ㄱ [g].');
  });
  it('points to the wrong first consonant in a syllable', () => {
    expect(checkHangul('카', c('ㄱ')).detail).toBe('The first consonant should be ㄱ, not ㅋ.');
  });
  it('keeps plain and aspirated apart when romanizing', () => {
    expect(checkRoman('ga', c('ㄱ')).status).toBe('correct');
    const r = checkRoman('ka', c('ㄱ'));
    expect(r.status).toBe('wrong');
    expect(r.detail).toBe('It’s “ga” (가), not “ka” (카).');
  });
  it('checks spoken consonant syllables and words', () => {
    expect(checkSpeech(['가'], c('ㄱ')).status).toBe('correct');
    expect(checkSpeech(['나무'], l3.find((i) => i.hangul === '나무')).status).toBe('correct');
  });
  it('romanizes every lesson 3 word the way the data says', () => {
    for (const w of l3.filter((i) => i.kind === 'word')) expect(checkRoman(w.roman, w).status).toBe('correct');
  });
});

describe('sounds that can’t be told apart', () => {
  const second = lessonItems(getLesson('2'));
  const find = (h) => second.find((i) => i.hangul === h);

  it('accepts a same-sounding spelling in dictation, and names the right one', () => {
    const r = checkDictation('에', find('ㅐ'));
    expect(r).toMatchObject({ status: 'correct', soft: true });
    expect(r.detail).toContain('애');
    expect(checkDictation('ㅞ', find('ㅚ')).status).toBe('correct');
    expect(checkDictation('아', find('ㅐ')).status).toBe('wrong');
  });
  it('stays strict when the word isn’t given by ear', () => {
    expect(checkHangul('에', find('ㅐ')).status).toBe('wrong');
  });
  it('accepts what the recogniser writes for the same sound', () => {
    expect(checkSpeech(['외'], find('왜')).status).toBe('correct');
    expect(checkSpeech(['와'], find('왜')).status).not.toBe('correct');
  });
  it('never offers two right answers to a sound', () => {
    for (const item of ALL_ITEMS) {
      for (let n = 0; n < 5; n++) {
        const { options } = makeQuestion(item, ALL_ITEMS, ['listen-pick']);
        expect(options).toHaveLength(4);
        expect(options.filter((o) => soundAlike(o.syllable) === soundAlike(item.syllable))).toEqual([item]);
      }
    }
  });
});

describe('tapping a letter', () => {
  it('plays nothing for the silent ㅇ, and something for every other letter', () => {
    expect(letterSay('ㅇ')).toBe('');
    for (const c of [...BASIC_CONSONANTS, ...DOUBLE_CONSONANTS]) if (c.char !== 'ㅇ') expect(letterSay(c.char)).toBe(c.name);
    expect(letterSay('ㅏ')).toBe('아');
  });
});
