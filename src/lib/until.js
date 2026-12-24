import { tn } from '../i18n/index.js';

/** A wait in words: "10 minutes", "3 days". */
export function untilText(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return tn(Math.max(1, min), '{n} minute', '{n} minutes');
  const h = Math.round(min / 60);
  if (h < 36) return tn(h, '{n} hour', '{n} hours');
  const d = Math.round(h / 24);
  return tn(d, '{n} day', '{n} days');
}
