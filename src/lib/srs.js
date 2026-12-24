// Spaced repetition with Leitner boxes. A right answer to an item that is new or
// due moves it up a box and pushes its next review further out; a wrong answer
// sends it back to box 1. A right answer before the item is due is extra practice:
// it can't move the item up, so nothing becomes "known" by repeating it in one sitting.

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Box → wait before the next review.
export const INTERVALS = { 1: 10 * 60 * 1000, 2: DAY, 3: 3 * DAY, 4: 7 * DAY, 5: 16 * DAY };
export const MAX_BOX = 5;
export const KNOWN_BOX = 3;

export const emptyRecord = () => ({ box: 0, due: 0, right: 0, wrong: 0, last: 0 });

/** Update one item's record after an answer. `soft` = right, but with help (no box jump). */
export function grade(record, correct, now = Date.now(), { soft = false } = {}) {
  const r = { ...emptyRecord(), ...record };
  const early = r.box > 0 && r.due > now;
  if (correct && early) {
    r.right += 1;
    r.last = now;
    // Keep the review where it was, but never so soon that the learner has only just seen it.
    r.due = Math.max(r.due, now + INTERVALS[1]);
    return r;
  }
  if (correct) {
    r.right += 1;
    r.box = soft ? Math.max(1, r.box) : Math.min(MAX_BOX, r.box + 1);
  } else {
    r.wrong += 1;
    r.box = 1;
  }
  r.last = now;
  r.due = now + INTERVALS[r.box];
  return r;
}

export const isDue = (record, now = Date.now()) => !!record && record.box > 0 && record.due <= now;

/** 'new' | 'learning' | 'known' — drives the progress squares. */
export function stage(record) {
  if (!record || record.box === 0) return 'new';
  return record.box >= KNOWN_BOX ? 'known' : 'learning';
}

/**
 * Pick items for a session: due items first, then weak ones, then new ones,
 * then anything else, shuffled within each group.
 */
export function pickSession(items, records, size, now = Date.now()) {
  const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  const due = [];
  const weak = [];
  const fresh = [];
  const rest = [];
  for (const item of items) {
    const r = records[item.id];
    if (isDue(r, now)) due.push(item);
    else if (!r || r.box === 0) fresh.push(item);
    else if (r.box < KNOWN_BOX) weak.push(item);
    else rest.push(item);
  }
  return [...shuffle(due), ...shuffle(weak), ...shuffle(fresh), ...shuffle(rest)].slice(0, size);
}

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Daily streak: practising on consecutive days. */
export function bumpStreak(streak, now = new Date()) {
  const today = todayKey(now);
  if (streak?.last === today) return streak;
  const yesterday = todayKey(new Date(now.getTime() - DAY));
  return { count: streak?.last === yesterday ? streak.count + 1 : 1, last: today };
}

export function currentStreak(streak, now = new Date()) {
  if (!streak) return 0;
  const yesterday = todayKey(new Date(now.getTime() - DAY));
  return streak.last === todayKey(now) || streak.last === yesterday ? streak.count : 0;
}
