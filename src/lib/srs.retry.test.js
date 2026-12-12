import { describe, expect, it } from 'vitest';
import { grade, INTERVALS } from './srs.js';

describe('second tries', () => {
  it('a missed item fixed in the same session stays in the first box', () => {
    const now = 1_000_000;
    const missed = grade({ box: 3 }, false, now);
    const retried = grade(missed, true, now + 60_000, { soft: true });
    expect(retried.box).toBe(1);
    expect(retried.due).toBe(now + 60_000 + INTERVALS[1]);
  });
});
