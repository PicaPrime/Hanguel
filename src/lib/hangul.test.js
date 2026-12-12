import { describe, expect, it } from 'vitest';
import {
  assemble, backspaceKey, compareBlocks, compose, decompose, disassemble,
  jamoSimilarity, romanize, typeKey, vowelOrientation, withIeung,
} from './hangul.js';

const typeAll = (keys) => keys.reduce((text, k) => typeKey(text, k), '');

describe('compose and decompose', () => {
  it('round-trips a syllable', () => {
    expect(compose('ㅎ', 'ㅏ', 'ㄴ')).toBe('한');
    expect(decompose('글')).toEqual({ cho: 'ㄱ', jung: 'ㅡ', jong: 'ㄹ' });
  });
  it('adds the silent ㅇ', () => {
    expect(['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'].map(withIeung).join('')).toBe('아야어여오요우유으이');
    expect(withIeung('ㅘ')).toBe('와');
  });
  it('knows where ㅇ goes', () => {
    expect(vowelOrientation('ㅏ')).toBe('vertical');
    expect(vowelOrientation('ㅜ')).toBe('horizontal');
    expect(vowelOrientation('ㅘ')).toBe('mixed');
  });
});

describe('keyboard assembly', () => {
  it('types lesson words key by key', () => {
    expect(typeAll(['ㅇ', 'ㅏ', 'ㅇ', 'ㅣ'])).toBe('아이');
    expect(typeAll(['ㅇ', 'ㅜ', 'ㅇ', 'ㅠ'])).toBe('우유');
    expect(typeAll(['ㅇ', 'ㅕ', 'ㅇ', 'ㅜ'])).toBe('여우');
  });
  it('builds compound vowels from two keys', () => {
    expect(typeAll(['ㅇ', 'ㅗ', 'ㅏ'])).toBe('와');
    expect(typeAll(['ㅇ', 'ㅡ', 'ㅣ'])).toBe('의');
    expect(typeAll(['ㅇ', 'ㅗ', 'ㅣ', 'ㅇ', 'ㅜ', 'ㅓ', 'ㅇ', 'ㅛ'])).toBe('외워요');
  });
  it('moves a final consonant to the next block when a vowel follows', () => {
    expect(typeAll(['ㅎ', 'ㅏ', 'ㄴ'])).toBe('한');
    expect(typeAll(['ㅎ', 'ㅏ', 'ㄴ', 'ㄱ', 'ㅡ', 'ㄹ'])).toBe('한글');
    expect(typeAll(['ㄷ', 'ㅏ', 'ㄹ', 'ㄱ'])).toBe('닭');
    expect(typeAll(['ㄷ', 'ㅏ', 'ㄹ', 'ㄱ', 'ㅣ'])).toBe('달기');
  });
  it('keeps lone letters as they are', () => {
    expect(assemble(['ㅏ'])).toBe('ㅏ');
    expect(assemble(['ㄱ', 'ㄴ'])).toBe('ㄱㄴ');
    expect(typeAll(['ㅇ', 'ㅏ', ' ', 'ㅇ', 'ㅣ'])).toBe('아 이');
  });
  it('backspace removes one key at a time', () => {
    expect(backspaceKey('와')).toBe('오');
    expect(backspaceKey('오')).toBe('ㅇ');
    expect(backspaceKey('한')).toBe('하');
    expect(backspaceKey('ㅇ')).toBe('');
  });
  it('disassembles into keystrokes', () => {
    expect(disassemble('왜')).toEqual(['ㅇ', 'ㅗ', 'ㅐ']);
    expect(disassemble('닭')).toEqual(['ㄷ', 'ㅏ', 'ㄹ', 'ㄱ']);
  });
});

describe('comparison', () => {
  it('scores similarity on jamo', () => {
    expect(jamoSimilarity('아이', '아이')).toBe(1);
    expect(jamoSimilarity('아이', '어이')).toBeCloseTo(0.75);
  });
  it('points to the wrong vowel', () => {
    const [first, second] = compareBlocks('아이', '어이');
    expect(first.ok).toBe(false);
    expect(first.wrong).toEqual([{ part: 'vowel', want: 'ㅏ', got: 'ㅓ' }]);
    expect(second.ok).toBe(true);
  });
  it('romanizes letter by letter', () => {
    expect(romanize('여우')).toBe('yeo-u');
    expect(romanize('한글')).toBe('han-geul');
    expect(romanize('ㅏ')).toBe('a');
  });
});
