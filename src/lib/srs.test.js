import { describe, expect, it } from 'vitest';
import { grade, INTERVALS, stage } from './srs.js';

const MIN = 60_000;
const now = 1_000_000;

describe('moving up a box', () => {
  it('repeating an item in one sitting never makes it known', () => {
    let r;
    for (let i = 0; i < 40; i++) r = grade(r, true, now + i * 3 * MIN);
    expect(r.right).toBe(40);
    expect(r.box).toBe(1);
    expect(stage(r)).toBe('learning');
  });

  it('is known once remembered at each review, the last on a later day', () => {
    let r = grade(undefined, true, now);
    expect(r.box).toBe(1);
    r = grade(r, true, r.due);
    expect([r.box, stage(r)]).toEqual([2, 'learning']);
    r = grade(r, true, r.due);
    expect([r.box, stage(r)]).toEqual([3, 'known']);
    expect(r.last - now).toBeGreaterThanOrEqual(INTERVALS[2]);
  });

  it('early practice leaves the next review where it was', () => {
    const r = { box: 3, due: now + INTERVALS[3], right: 3, wrong: 0, last: now };
    const early = grade(r, true, now + 60 * MIN);
    expect([early.box, early.due]).toEqual([3, r.due]);
    expect(grade(r, true, now + 60 * MIN, { soft: true }).due).toBe(r.due);
  });

  it('a miss still sends an item back, due or not', () => {
    const r = { box: 4, due: now + INTERVALS[4], right: 4, wrong: 0, last: now };
    const missed = grade(r, false, now + MIN);
    expect([missed.box, missed.due]).toEqual([1, now + MIN + INTERVALS[1]]);
  });
});
