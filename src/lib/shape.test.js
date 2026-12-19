import { describe, expect, it } from 'vitest';
import { BASIC_CONSONANTS, BASIC_VOWELS, COMPOUND_VOWELS } from '../data/lessons.js';
import { DOUBLE_CONSONANTS } from '../data/reading.js';
import { numberPositions, shapeStrokes, strokeCount } from './shape.js';

describe('letter shapes', () => {
  it('has strokes and order numbers for all 40 letters on the Learn writing page', () => {
    const all = [...BASIC_VOWELS, ...COMPOUND_VOWELS, ...BASIC_CONSONANTS, ...DOUBLE_CONSONANTS].map((l) => l.char);
    expect(new Set(all).size).toBe(40);
    for (const char of all) {
      const strokes = shapeStrokes(char);
      expect(strokes.length, char).toBeGreaterThan(0);
      expect(numberPositions(strokes)).toHaveLength(strokes.length);
    }
  });

  it('counts the strokes of a whole block, first letter first', () => {
    expect(strokeCount('ㅏ')).toBe(2);
    expect(strokeCount('ㅏ', { withIeung: true })).toBe(3);
    expect(strokeCount('ㄱ', { withVowel: 'ㅏ' })).toBe(3);
    expect(shapeStrokes('ㅏ', { withIeung: true })[0].char).toBe('ㅇ');
  });
});
