import { describe, expect, it } from 'vitest';
import { centreSquare, firstLetter } from './photo.js';

describe('centreSquare', () => {
  it('cuts the sides off a wide picture and the ends off a tall one', () => {
    expect(centreSquare(400, 200)).toEqual({ x: 100, y: 0, side: 200 });
    expect(centreSquare(300, 1000)).toEqual({ x: 0, y: 350, side: 300 });
  });

  it('keeps a square picture whole', () => {
    expect(centreSquare(64, 64)).toEqual({ x: 0, y: 0, side: 64 });
  });
});

describe('firstLetter', () => {
  it('is the first letter, in capitals', () => {
    expect(firstLetter('  mina kim')).toBe('M');
    expect(firstLetter('한나')).toBe('한');
  });

  it('keeps a Bangla vowel sign with its letter', () => {
    expect(firstLetter('মিনা')).toBe('মি');
  });

  it('is empty without a name', () => {
    expect(firstLetter('  ')).toBe('');
  });
});
