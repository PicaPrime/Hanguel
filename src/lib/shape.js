// The shape of one letter, or of a whole open syllable: a vowel with the silent
// ㅇ, or a consonant with a vowel. The first letter goes beside a vertical vowel,
// above a horizontal one, and over the horizontal stroke of a mixed one.
import { STROKES, strokeStart } from '../data/strokes.js';
import { isVowel, vowelOrientation } from './hangul.js';

const WIDTH = 6;

/** Place a first letter (drawn centred on 50,50) at a centre point with a given scale. */
const initialAt = (char, cx, cy, s) => ({ char, tx: cx - 50 * s, ty: cy - 50 * s, s, initial: true });

/** The two letters of the block: { initial, vowel }, either of which may be missing. */
export function blockParts(letter, { withIeung = false, withVowel } = {}) {
  if (isVowel(letter)) return { initial: withIeung ? 'ㅇ' : null, vowel: letter };
  return { initial: letter, vowel: withVowel ?? null };
}

function layout({ initial, vowel }) {
  if (!vowel) return [{ char: initial, tx: 0, ty: 0, s: 1 }];
  if (!initial) return [{ char: vowel, tx: 0, ty: 0, s: 1 }];
  const o = vowelOrientation(vowel);
  if (o === 'vertical') return [initialAt(initial, 22, 50, 0.46), { char: vowel, tx: 28, ty: 5, s: 0.9 }];
  if (o === 'horizontal') return [initialAt(initial, 50, 20, 0.42), { char: vowel, tx: 10, ty: 18, s: 0.8 }];
  // Mixed: the first letter sits directly above the horizontal part (the first stroke).
  const first = STROKES[vowel][0];
  const start = strokeStart(first);
  const h = first.match(/H\s*([\d.]+)/);
  const cx = h ? (start.x + Number(h[1])) / 2 : start.x;
  return [initialAt(initial, cx, start.y - 17, 0.36), { char: vowel, tx: 0, ty: 0, s: 1 }];
}

/** Every stroke in writing order: { d, tx, ty, s, width, transform, initial }. */
export const shapeStrokes = (letter, opts) =>
  layout(blockParts(letter, opts)).flatMap((part) =>
    (STROKES[part.char] ?? []).map((d) => ({
      d,
      ...part,
      width: WIDTH / part.s,
      transform: `translate(${part.tx} ${part.ty}) scale(${part.s})`,
    })),
  );

/** Number of strokes in a letter or block. */
export const strokeCount = (letter, opts) => shapeStrokes(letter, opts).length;

/**
 * Where each stroke's order number goes. Two strokes that start at the same
 * point (the corner of ㄷ or ㅁ) get their numbers on different sides.
 */
export function numberPositions(strokes) {
  const placed = [];
  return strokes.map((st) => {
    const p = strokeStart(st.d);
    const x = st.tx + p.x * st.s;
    const y = st.ty + p.y * st.s;
    const clash = placed.some((q) => Math.abs(q.x - x) < 4 && Math.abs(q.y - y) < 4);
    placed.push({ x, y });
    if (!clash) return { x: x - 8, y: y - 3 };
    const goesDown = /^M\s*[\d.]+\s+[\d.]+\s*V/.test(st.d);
    return goesDown ? { x: x - 9, y: y + 10 } : { x: x + 2, y: y - 5 };
  });
}
