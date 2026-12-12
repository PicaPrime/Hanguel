import { describe, expect, it } from 'vitest';
import { getLesson, lessonItems } from '../data/lessons.js';
import { checkHangul, checkRoman, checkSpeech, explainDifference } from './match.js';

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
