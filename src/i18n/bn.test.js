// Every line the app can show has a Bangla version, and each version keeps the
// placeholders and links of its English one.
import { readdirSync, readFileSync } from 'node:fs';
import { parseAst } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import bn from './bn.js';
import { num, setMessages, t, tn } from './index.js';

const sources = readdirSync('src', { recursive: true })
  .map((f) => `src/${f.replaceAll('\\', '/')}`)
  .filter((f) => /\.jsx?$/.test(f) && !/\.test\.js$|^src\/i18n\//.test(f));

/** The first argument of t() and tx(), and the two forms given to tn(). */
function keysIn(file) {
  const keys = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const name = node.type === 'CallExpression' && node.callee.name;
    const texts = { t: node.arguments?.slice(0, 1), tx: node.arguments?.slice(0, 1), tn: node.arguments?.slice(1, 3) }[
      name
    ];
    texts?.forEach((arg) => arg.type === 'Literal' && keys.push(arg.value));
    Object.values(node).forEach(walk);
  };
  walk(parseAst(readFileSync(file, 'utf8'), { lang: 'jsx' }));
  return keys;
}

// Data files translate their text as they load, so loading them asks for every key.
const asked = new Set();
beforeAll(async () => {
  setMessages('bn', new Proxy(bn, { get: (dict, key) => (asked.add(key), dict[key]) }));
  await Promise.all([
    import('../data/lessons.js'),
    import('../data/reading.js'),
    import('../data/roadmap.js'),
    import('../data/appMap.js'),
  ]);
  sources.flatMap(keysIn).forEach((key) => asked.add(key));
});
afterAll(() => setMessages('en', {}));

// Data inside other data is passed through twice, so lines already in Bangla come by too.
const inEnglish = () => [...asked].filter((key) => /[A-Za-z]/.test(key) && !/[\u0980-\u09ff]/.test(key));
const slots = (line) => (line.match(/\{\w+\}|<\/?\w+>/g) ?? []).sort().join(' ');

describe('the Bangla version', () => {
  it('has every line', () => {
    expect(inEnglish().filter((key) => !bn[key])).toEqual([]);
  });

  it('has no lines the app no longer uses', () => {
    expect(Object.keys(bn).filter((key) => !asked.has(key))).toEqual([]);
  });

  it('keeps every placeholder and link', () => {
    expect(Object.entries(bn).filter(([key, line]) => slots(key) !== slots(line))).toEqual([]);
  });

  it('writes numbers in Bangla digits', () => {
    expect(num(120)).toBe('১২০');
    expect(t('{n} of {total}', { n: 3, total: 10 })).toMatch(/৩.*১০|১০.*৩/);
    expect(tn(2, '{n} day', '{n} days')).toContain('২');
    expect(Object.values(bn).filter((line) => /[0-9]/.test(line))).toEqual([]);
  });
});
