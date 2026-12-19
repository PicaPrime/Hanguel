// The app's languages. English is written in the code and doubles as the key;
// bn.js holds the Bangla for each key and is only downloaded when it's chosen.
//
// The language is settled before any page code runs (see main.jsx), and changing
// it reloads the page. So t() is a plain function: it works in data files and
// helpers as well as components, and needs no context or hooks.
import { cloneElement, createElement, Fragment } from 'react';

const KEY = 'hangeul-lang';

/** `name` is written in the language itself, so whoever needs it can find it. */
export const LANGUAGES = [
  { id: 'en', name: 'English', short: 'EN' },
  { id: 'bn', name: 'বাংলা', short: 'বাংলা' },
];

const BANGLA_FONT = 'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap';

function savedLanguage() {
  try {
    return localStorage.getItem(KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en'; // no storage: private mode, or the tests
  }
}

let lang = 'en';
let messages = {};

export const currentLanguage = () => lang;

/** Use a dictionary straight away. Data files read it as they load, so call this before importing them. */
export function setMessages(id, dictionary) {
  lang = id;
  messages = dictionary;
}

/** Get the chosen language ready. If its text can't be downloaded, the app opens in English. */
export async function loadLanguage() {
  if (savedLanguage() !== 'bn') return;
  try {
    setMessages('bn', (await import('./bn.js')).default);
  } catch {
    return;
  }
  document.documentElement.lang = 'bn';
  document.title = t('Hangeul practice');
  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = BANGLA_FONT;
  document.head.append(font);
}

export function setLanguage(id) {
  if (id === lang) return;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    return; // no storage: the choice couldn't be kept past the reload
  }
  window.location.reload();
}

/** A number in the language's own digits: 12 → ১২. */
export const num = (n) => (lang === 'bn' ? String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : String(n));

const show = (value) => (typeof value === 'number' ? num(value) : (value ?? ''));

/** Translate a line of text. `{name}` is filled in from `values`. */
export function t(text, values) {
  const line = messages[text] ?? text;
  return values ? line.replace(/\{(\w+)\}/g, (_, name) => show(values[name])) : line;
}

/** Translate a line that depends on a count, filled in as `{n}`. */
export const tn = (n, one, other, values) => t(n === 1 ? one : other, { ...values, n });

/**
 * Translate a line with elements in it. `{name}` places a value or an element,
 * and `<name>text</name>` puts translated text inside an element, so a language
 * can move both to wherever its grammar wants them:
 *   tx('Open <link>Review</link> first.', { link: <Link to="/review" /> })
 */
export const tx = (text, values = {}) => createElement(Fragment, null, ...parts(messages[text] ?? text, values));

function parts(line, values) {
  const out = [];
  let from = 0;
  for (const m of line.matchAll(/\{(\w+)\}|<(\w+)>(.*?)<\/\2>/g)) {
    if (m.index > from) out.push(line.slice(from, m.index));
    out.push(m[1] ? show(values[m[1]]) : cloneElement(values[m[2]], undefined, ...parts(m[3], values)));
    from = m.index + m[0].length;
  }
  if (from < line.length) out.push(line.slice(from));
  return out;
}

// The fields of lesson and reading data that hold text for the learner.
export const TEXT_FIELDS = [
  'title',
  'summary',
  'goals',
  'intro',
  'build',
  'meaning',
  'guide',
  'tip',
  'label',
  'short',
  'note',
  'place',
  'pictures',
  'nameRoman',
  'what',
  'why',
  'ready',
  'does',
  'description',
];

/** Translate the text fields of a piece of data, however deep they are. The rest is left alone. */
export function localize(data) {
  if (lang === 'en') return data;
  const walk = (value, isText) => {
    if (typeof value === 'string') return isText ? t(value) : value;
    if (Array.isArray(value)) return value.map((v) => walk(v, isText));
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, TEXT_FIELDS.includes(k))]));
    }
    return value;
  };
  return walk(data, false);
}
