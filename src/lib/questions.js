// Turns practice items into questions. Each question type practises one
// direction of input or output: reading, listening, typing or speaking.
import { t } from '../i18n/index.js';
import { soundAlike } from './hangul.js';

export const QUESTION_TYPES = {
  'listen-pick': { label: t('Listen and choose'), needs: ['audio'] },
  'read-meaning': { label: t('Read and choose'), needs: [] },
  'meaning-type': { label: t('Type it in Hangeul'), needs: [] },
  dictation: { label: t('Listen and type'), needs: ['audio'] },
  romanize: { label: t('Type the sound'), needs: [] },
  speak: { label: t('Say it'), needs: ['mic'] },
};

export const PRACTICE_MODES = [
  {
    id: 'mixed',
    title: t('Mixed'),
    description: t('Reading, listening, typing and speaking in one session.'),
    types: ['listen-pick', 'read-meaning', 'meaning-type', 'dictation', 'romanize', 'speak'],
  },
  {
    id: 'text',
    title: t('Read and type'),
    description: t('No sound needed. Good for a quiet bus ride.'),
    types: ['read-meaning', 'meaning-type', 'romanize'],
  },
  {
    id: 'listen',
    title: t('Listen'),
    description: t('Hear a word, then pick it or type it.'),
    types: ['listen-pick', 'dictation'],
  },
  {
    id: 'speak',
    title: t('Speak'),
    description: t('Read the Hangeul out loud and get checked.'),
    types: ['speak'],
  },
];

const shuffle = (arr) =>
  arr
    .map((v) => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]);

/** Up to n options including the answer, drawn from items of the same kind. */
function options(item, pool, n = 4) {
  const same = pool.filter((p) => p.kind === item.kind && p.id !== item.id && p.hangul !== item.hangul);
  const others = same.length >= n - 1 ? same : pool.filter((p) => p.id !== item.id);
  return shuffle([item, ...shuffle(others).slice(0, n - 1)]);
}

/**
 * Build one question. `allowed` lists the question types the learner can do
 * right now (mode, mic and sound availability already applied).
 */
export function makeQuestion(item, pool, allowed, avoid = []) {
  // Avoid the previous question's type, and the type this item was last asked in, when there's a choice.
  const skip = [avoid].flat().filter(Boolean);
  let types = [...allowed];
  for (const t of skip) if (types.length > 1) types = types.filter((x) => x !== t);
  const type = types[Math.floor(Math.random() * types.length)];
  const q = { id: `${item.id}#${Math.random().toString(36).slice(2, 7)}`, type, item };
  if (type === 'listen-pick') {
    // 애 and 에 sound the same, so they can't both be on offer.
    const sound = soundAlike(item.syllable);
    q.options = options(item, pool.filter((p) => p.id === item.id || soundAlike(p.syllable) !== sound));
  }
  if (type === 'read-meaning') q.options = options(item, pool);
  return q;
}
