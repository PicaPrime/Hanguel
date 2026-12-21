// Merging two copies of a learner's progress: this device's and the account's
// copy in the database. Each device keeps working offline, so both copies can
// have new answers; merging keeps the newest of each piece instead of letting
// one copy overwrite the other. Pure functions, so they are tested on their own.

/** Settings that describe this device, not the learner: they never leave it. */
export const DEVICE_SETTINGS = ['voiceURI', 'onDevice'];

/** Fields that only make sense on this device, never stored in the account. */
const LOCAL_FIELDS = ['owner'];

const PROGRESS_DEFAULTS = {
  items: {},
  streak: null,
  visited: {},
  last: null,
  writing: {},
  saying: {},
  readAloud: {},
  reading: {},
};

const keys = (a, b) => new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})]);

/** Per key, keep the value `pick` prefers. */
const mergeMap = (a, b, pick) =>
  Object.fromEntries(
    [...keys(a, b)].map((k) => {
      const x = a?.[k];
      const y = b?.[k];
      return [k, x === undefined ? y : y === undefined ? x : pick(x, y)];
    }),
  );

// A review record: the one answered most recently is the current one.
const newerItem = (x, y) => {
  if ((x.last ?? 0) !== (y.last ?? 0)) return (x.last ?? 0) > (y.last ?? 0) ? x : y;
  return (x.right ?? 0) + (x.wrong ?? 0) >= (y.right ?? 0) + (y.wrong ?? 0) ? x : y;
};

// Dates are YYYY-MM-DD, so they compare as text.
const newerStreak = (x, y) => {
  if (!x || !y) return x ?? y ?? null;
  if (x.last !== y.last) return x.last > y.last ? x : y;
  return x.count >= y.count ? x : y;
};

const betterRound = (x, y) => ({ best: Math.max(x.best ?? 0, y.best ?? 0), total: Math.max(x.total ?? 0, y.total ?? 0) });

/** A copy as it counts after the latest reset: progress saved before it is gone. */
function sinceReset(doc, resetAt) {
  if (!doc) return null;
  return (doc.updatedAt ?? 0) >= resetAt ? doc : { ...doc, ...PROGRESS_DEFAULTS };
}

/**
 * Merge this device's progress with the account's copy. `local` wins where
 * the two can't be told apart by time, and always for this device's settings.
 */
export function mergeProgress(local, remote) {
  if (!remote) return local;
  const resetAt = Math.max(local.resetAt ?? 0, remote.resetAt ?? 0);
  const a = sinceReset(local, resetAt);
  const b = sinceReset(remote, resetAt);
  const aNewer = (a.updatedAt ?? 0) >= (b.updatedAt ?? 0);
  const settingsFromA = (a.settingsAt ?? 0) >= (b.settingsAt ?? 0);
  const shared = settingsFromA ? a.settings : { ...a.settings, ...b.settings };
  const deviceOnly = Object.fromEntries(DEVICE_SETTINGS.filter((k) => k in (a.settings ?? {})).map((k) => [k, a.settings[k]]));

  return {
    ...a,
    items: mergeMap(a.items, b.items, newerItem),
    streak: newerStreak(a.streak, b.streak),
    visited: { ...b.visited, ...a.visited },
    readAloud: { ...b.readAloud, ...a.readAloud },
    writing: mergeMap(a.writing, b.writing, Math.max),
    saying: mergeMap(a.saying, b.saying, Math.max),
    reading: mergeMap(a.reading, b.reading, betterRound),
    // Where the learner was: whichever device they used last.
    last: aNewer ? (a.last ?? b.last ?? null) : (b.last ?? a.last ?? null),
    settings: { ...shared, ...deviceOnly },
    settingsAt: Math.max(a.settingsAt ?? 0, b.settingsAt ?? 0),
    updatedAt: Math.max(a.updatedAt ?? 0, b.updatedAt ?? 0),
    resetAt,
  };
}

/** The copy that goes to the account: no device settings, nothing device-only. */
export function forAccount(state) {
  const out = { ...state, settings: { ...state.settings } };
  LOCAL_FIELDS.forEach((k) => delete out[k]);
  DEVICE_SETTINGS.forEach((k) => delete out.settings[k]);
  return out;
}

/** This device's progress wiped, for signing out or for someone else's account. Settings stay. */
export const withoutProgress = (state) => ({ ...state, ...PROGRESS_DEFAULTS, owner: null, updatedAt: 0, resetAt: 0 });

// JSON with keys in a fixed order, so copies built in a different order still compare equal.
const stable = (value) =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]]))
      : v,
  );

/** True when the two copies hold the same thing, this device's own fields included. */
export const sameProgress = (a, b) => stable(a) === stable(b);
