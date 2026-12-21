import { describe, expect, it } from 'vitest';
import { forAccount, mergeProgress, sameProgress, withoutProgress } from './sync.js';

const doc = (over = {}) => ({
  items: {},
  streak: null,
  visited: {},
  last: null,
  writing: {},
  saying: {},
  readAloud: {},
  reading: {},
  settings: { rate: 0.85, voiceURI: '', onDevice: false, noMic: false },
  updatedAt: 0,
  settingsAt: 0,
  resetAt: 0,
  ...over,
});

describe('mergeProgress', () => {
  it('keeps the local copy when there is no account copy yet', () => {
    const local = doc({ items: { a: { box: 1, last: 5 } } });
    expect(mergeProgress(local, null)).toBe(local);
  });

  it('keeps answers from both devices, the newest record for each item', () => {
    const phone = doc({ items: { a: { box: 2, right: 2, last: 200 }, b: { box: 1, last: 50 } }, updatedAt: 200 });
    const web = doc({ items: { a: { box: 1, right: 1, last: 100 }, c: { box: 3, last: 80 } }, updatedAt: 100 });
    const merged = mergeProgress(web, phone);
    expect(merged.items).toEqual({
      a: { box: 2, right: 2, last: 200 },
      b: { box: 1, last: 50 },
      c: { box: 3, last: 80 },
    });
    expect(merged.updatedAt).toBe(200);
  });

  it('joins visited pages and keeps the higher counts and scores', () => {
    const a = doc({ visited: { 'l1:learn': true }, writing: { 'l1:ㅏ': 3 }, reading: { r1: { best: 4, total: 10 } } });
    const b = doc({
      visited: { 'l2:learn': true },
      writing: { 'l1:ㅏ': 5, 'l1:ㅓ': 1 },
      reading: { r1: { best: 7, total: 10 }, r2: { best: 2, total: 5 } },
    });
    const merged = mergeProgress(a, b);
    expect(merged.visited).toEqual({ 'l1:learn': true, 'l2:learn': true });
    expect(merged.writing).toEqual({ 'l1:ㅏ': 5, 'l1:ㅓ': 1 });
    expect(merged.reading).toEqual({ r1: { best: 7, total: 10 }, r2: { best: 2, total: 5 } });
  });

  it('takes the streak with the latest day', () => {
    const a = doc({ streak: { count: 5, last: '2026-12-20' } });
    const b = doc({ streak: { count: 1, last: '2026-12-21' } });
    expect(mergeProgress(a, b).streak).toEqual({ count: 1, last: '2026-12-21' });
    expect(mergeProgress(a, doc()).streak).toEqual({ count: 5, last: '2026-12-20' });
  });

  it('takes the place in the lessons from whichever device was used last', () => {
    const a = doc({ last: { lessonId: 'l1', section: 'learn' }, updatedAt: 10 });
    const b = doc({ last: { lessonId: 'l3', section: 'drills' }, updatedAt: 20 });
    expect(mergeProgress(a, b).last).toEqual({ lessonId: 'l3', section: 'drills' });
  });

  it('takes the newer settings, but never another device’s voice', () => {
    const local = doc({ settings: { rate: 0.85, voiceURI: 'phone-voice', onDevice: true, noMic: false }, settingsAt: 10 });
    const remote = doc({ settings: { rate: 1.1, noMic: true }, settingsAt: 20 });
    const merged = mergeProgress(local, remote);
    expect(merged.settings).toEqual({ rate: 1.1, voiceURI: 'phone-voice', onDevice: true, noMic: true });
    expect(merged.settingsAt).toBe(20);
  });

  it('keeps local settings when they are newer', () => {
    const local = doc({ settings: { rate: 0.6, voiceURI: '', onDevice: false, noMic: false }, settingsAt: 30 });
    const remote = doc({ settings: { rate: 1.1, noMic: true }, settingsAt: 20 });
    expect(mergeProgress(local, remote).settings.rate).toBe(0.6);
  });

  it('drops progress saved before a reset on another device', () => {
    const old = doc({ items: { a: { box: 4, last: 50 } }, visited: { 'l1:learn': true }, updatedAt: 50 });
    const reset = doc({ resetAt: 100, updatedAt: 100 });
    const merged = mergeProgress(old, reset);
    expect(merged.items).toEqual({});
    expect(merged.visited).toEqual({});
    expect(merged.resetAt).toBe(100);
    // …in either direction.
    expect(mergeProgress(reset, old).items).toEqual({});
  });

  it('keeps progress made after the reset', () => {
    const after = doc({ items: { a: { box: 1, last: 150 } }, updatedAt: 150 });
    const reset = doc({ resetAt: 100, updatedAt: 100 });
    expect(mergeProgress(after, reset).items).toEqual({ a: { box: 1, last: 150 } });
  });

  it('gives the same result merged again', () => {
    const a = doc({ items: { a: { box: 2, last: 200 } }, updatedAt: 200 });
    const b = doc({ items: { b: { box: 1, last: 100 } }, updatedAt: 100 });
    const once = mergeProgress(a, b);
    expect(sameProgress(mergeProgress(once, b), once)).toBe(true);
  });
});

describe('forAccount', () => {
  it('leaves out this device’s settings and owner', () => {
    const out = forAccount(doc({ owner: 'u1', settings: { rate: 1, voiceURI: 'x', onDevice: true } }));
    expect(out.owner).toBeUndefined();
    expect(out.settings).toEqual({ rate: 1 });
  });
});

describe('withoutProgress', () => {
  it('wipes progress and keeps settings', () => {
    const out = withoutProgress(doc({ owner: 'u1', items: { a: { box: 1 } }, settings: { rate: 1.2 } }));
    expect(out.items).toEqual({});
    expect(out.owner).toBeNull();
    expect(out.settings).toEqual({ rate: 1.2 });
  });
});

describe('sameProgress', () => {
  it('ignores key order', () => {
    expect(sameProgress({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 })).toBe(true);
    expect(sameProgress({ a: 1 }, { a: 2 })).toBe(false);
  });
});
