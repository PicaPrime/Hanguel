// Every piece of Korean the app can say aloud, so each one gets a recorded clip.
// Four sources, merged:
//   1. every open syllable, consonant + vowel (가, 꺄, 와…): the charts, the
//      build page and letter practice put these together on the fly;
//   2. Korean values in src/data (lesson words, drills, reading rounds, roadmap);
//   3. Korean string literals written into pages and components;
//   4. every block inside the above (WordBlocks says words one block at a time).
// Korean typed by the learner can't be listed: it falls back to the device voice.
//
//   npm run audio:list            prints the count and characters
//   npm run audio:list -- --all   also prints every text
import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ROOT } from './env.mjs';

const HANGUL = /[가-힣]/;
// A spoken value: Korean with at most spaces and sentence punctuation, nothing else.
const SPOKEN = /^[가-힣][가-힣 .,?!]*$/;

const DATA_FILES = ['lessons.js', 'reading.js', 'roadmap.js'];
const SOURCE_DIRS = ['src/pages', 'src/components'];

export async function collectTexts() {
  const texts = new Set();
  const add = (s) => {
    const text = s.trim();
    if (!SPOKEN.test(text)) return;
    texts.add(text);
    for (const ch of text) if (HANGUL.test(ch)) texts.add(ch);
  };

  // 1. Open syllables.
  const { CHO, JUNG, compose } = await import(pathToFileURL(`${ROOT}src/lib/hangul.js`).href);
  for (const c of CHO) for (const v of JUNG) add(compose(c, v));

  // 2. Data values.
  const seen = new WeakSet();
  const walk = (v) => {
    if (typeof v === 'string') add(v);
    else if (v && typeof v === 'object' && !seen.has(v)) {
      seen.add(v);
      Object.values(v).forEach(walk);
    }
  };
  for (const file of DATA_FILES) {
    const mod = await import(pathToFileURL(`${ROOT}src/data/${file}`).href);
    Object.values(mod).forEach(walk);
  }

  // 3. Literals in pages and components (not the dev-only pages).
  for (const dir of SOURCE_DIRS) {
    for (const file of readdirSync(`${ROOT}${dir}`)) {
      if (!file.endsWith('.jsx')) continue;
      const src = readFileSync(`${ROOT}${dir}/${file}`, 'utf8');
      for (const m of src.matchAll(/(['"`])([^'"`\n]*?[가-힣][^'"`\n]*?)\1/g)) add(m[2]);
    }
  }

  return [...texts].sort((a, b) => a.length - b.length || a.localeCompare(b, 'ko'));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const texts = await collectTexts();
  const chars = texts.reduce((n, t) => n + t.replace(/[ .,?!]/g, '').length, 0);
  console.log(`${texts.length} clips, ${chars} Korean characters in all.`);
  if (process.argv.includes('--all')) console.log(texts.join('\n'));
}
