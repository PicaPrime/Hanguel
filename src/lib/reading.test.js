import { describe, expect, it } from 'vitest';
import { getRound, READING_ROUNDS, readingLetter } from '../data/reading.js';
import { STROKES } from '../data/strokes.js';
import { blockLetters, blockStrokes } from './blocks.js';
import { decompose } from './hangul.js';
import { bounds, fit } from './paths.js';
import { checkReading, nextRound, roundReducer, soundOptions, startRound } from './reading.js';

const allWords = READING_ROUNDS.flatMap((r) => r.words);
const word = (h) => allWords.find((w) => w.hangul === h);
const lettersOf = (text) => [...text].flatMap((b) => blockLetters(b).map((l) => l.char));

describe('reading rounds', () => {
  it('only use letters already taught, and use every new one', () => {
    const met = new Set();
    for (const round of READING_ROUNDS) {
      round.letters.forEach((c) => met.add(c));
      const used = new Set(round.words.flatMap((w) => lettersOf(w.hangul)));
      for (const c of used) expect(met, `round ${round.id}: ${c}`).toContain(c);
      for (const c of round.letters) expect(used, `round ${round.id}: ${c}`).toContain(c);
      expect(round.words[0].hangul).toBe(round.keyword);
    }
  });
  it('teach each letter once, with strokes and a description', () => {
    const all = READING_ROUNDS.flatMap((r) => r.letters);
    expect(new Set(all).size).toBe(all.length);
    for (const c of all) {
      expect(STROKES[c]?.length, c).toBeGreaterThan(0);
      expect(readingLetter(c)).toMatchObject({ id: c, sound: expect.any(String), tip: expect.any(String) });
    }
  });
  it('use no final consonants before level 3', () => {
    for (const r of READING_ROUNDS.filter((x) => x.level.id < 3)) {
      for (const b of r.words.flatMap((w) => [...w.hangul])) expect(decompose(b).jong).toBe('');
    }
  });
  it('accept every word as it is romanized', () => {
    for (const w of allWords) expect(checkReading(w.roman, w), w.hangul).toEqual({ status: 'correct' });
  });
});

describe('checkReading', () => {
  it('accepts the English word and shows the sounds', () => {
    const r = checkReading('Coffee', word('커피'));
    expect(r.status).toBe('correct');
    expect(r.detail).toContain('keo-pi');
    expect(checkReading('kimchi', word('김치')).detail).toContain('gim-chi');
  });
  it('names the block that differs, also with final consonants', () => {
    expect(checkReading('han-gung', word('한국')).detail).toBe('The 2nd block is “guk” (국), not “gung” (궁).');
    expect(checkReading('gichi', word('김치')).detail).toBe('The 1st block is “gim” (김), not “gi” (기).');
    expect(checkReading('seobuseu', word('서비스')).detail).toBe('The 2nd block is “bi” (비), not “bu” (부).');
  });
  it('reports an empty answer', () => {
    expect(checkReading(' ', word('피자')).status).toBe('empty');
  });
});

describe('roundReducer', () => {
  const round = getRound('1');
  const next = (s) => roundReducer(s, { type: 'next', round });
  const answer = (s, correct) => roundReducer(s, { type: 'answer', correct });

  it('goes through every phase in order', () => {
    let s = startRound(round);
    const seen = [s.phase];
    while (s.phase !== 'done') {
      if (s.phase === 'check' || s.phase === 'words') s = answer(s, true);
      s = next(s);
      if (seen.at(-1) !== s.phase) seen.push(s.phase);
    }
    expect(seen).toEqual(['intro', 'letters', 'check', 'keyword', 'words', 'done']);
    expect(s.log).toHaveLength(round.words.length);
  });
  it('asks a missed letter again until it is right', () => {
    let s = { ...startRound(round), phase: 'check' };
    const missed = s.letters[0];
    s = answer(s, false);
    expect(s.letters.at(-1)).toBe(missed);
    s = answer({ ...s, i: s.letters.length - 1 }, false);
    expect(s.letters.filter((c) => c === missed)).toHaveLength(3);
  });
  it('asks a missed word once more only', () => {
    let s = { ...startRound(round), phase: 'words' };
    s = answer(s, false);
    expect(s.words).toHaveLength(round.words.length + 1);
    s = answer({ ...s, i: s.words.length - 1 }, false);
    expect(s.words).toHaveLength(round.words.length + 1);
  });
  it('goes back through the letters to the introduction', () => {
    let s = next(next(startRound(round)));
    expect([s.phase, s.i]).toEqual(['letters', 1]);
    s = roundReducer(roundReducer(s, { type: 'back' }), { type: 'back' });
    expect(s.phase).toBe('intro');
  });
});

describe('soundOptions', () => {
  it('gives four different letters including the answer', () => {
    for (const round of READING_ROUNDS) {
      const opts = soundOptions(round.letters[0], round);
      expect(new Set(opts).size).toBe(4);
      expect(opts).toContain(round.letters[0]);
    }
  });
});

describe('nextRound', () => {
  it('finds the first unfinished round', () => {
    expect(nextRound({}).id).toBe('1');
    expect(nextRound({ 1: {}, 3: {} }).id).toBe('2');
    expect(nextRound(Object.fromEntries(READING_ROUNDS.map((r) => [r.id, {}])))).toBeNull();
  });
});

describe('block drawing', () => {
  it('fits strokes to a box and keeps circles round', () => {
    expect(bounds(fit(STROKES.ㅁ, { x: 10, y: 20, w: 30, h: 40 }))).toEqual({ x: 10, y: 20, w: 30, h: 40 });
    const b = bounds(fit(STROKES.ㅇ, { x: 0, y: 0, w: 20, h: 60 }, { keepRatio: true }));
    expect(Math.abs(b.w - b.h)).toBeLessThan(0.1);
  });
  it('never closes a circle onto its start, which would draw nothing', () => {
    for (const b of ['안', '녕', '울', '원', '한', '호']) {
      for (const { d } of blockStrokes(b).filter((s) => s.d.includes('A'))) {
        const start = d.match(/^M(\S+)/)[1];
        const end = d.match(/A.* (\S+) \S+$/)[1];
        expect(Number(end), b).toBeGreaterThan(Number(start));
      }
    }
  });
  it('keeps every block inside its square, with its letters in writing order', () => {
    for (const b of new Set(allWords.flatMap((w) => [...w.hangul]))) {
      const box = bounds(blockStrokes(b).map((s) => s.d));
      expect(box.x, b).toBeGreaterThanOrEqual(5);
      expect(box.y, b).toBeGreaterThanOrEqual(5);
      expect(box.x + box.w, b).toBeLessThanOrEqual(95);
      expect(box.y + box.h, b).toBeLessThanOrEqual(95);
    }
    expect([...new Set(blockStrokes('한').map((s) => s.part))]).toEqual(['initial', 'vowel', 'final']);
  });
});
