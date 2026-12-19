// Where each letter sits inside a syllable block, including a final consonant
// at the bottom. Strokes come back in writing order, tagged with the part they
// belong to, so a block can be drawn with its letters told apart.
import { STROKES } from '../data/strokes.js';
import { decompose, vowelOrientation } from './hangul.js';
import { fit } from './paths.js';

const box = (x1, y1, x2, y2) => ({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 });

// Boxes for [first consonant, vowel, final consonant] by the vowel's direction.
const OPEN = {
  vertical: [box(11, 28, 45, 72), box(62, 10, 86, 90)],
  horizontal: [box(28, 12, 72, 46), box(10, 58, 90, 82)],
  mixed: [box(16, 12, 52, 36), box(8, 10, 92, 90)],
};
const CLOSED = {
  vertical: [box(13, 12, 46, 46), box(62, 7, 84, 54), box(28, 65, 78, 92)],
  horizontal: [box(30, 8, 70, 30), box(10, 39, 90, 54), box(26, 67, 76, 93)],
  mixed: [box(22, 6, 48, 21), box(8, 9, 92, 63), box(28, 74, 78, 94)],
};

/** The letters of a block in writing order: [{ char, part }]. A lone letter comes back as it is. */
export function blockLetters(block) {
  const p = decompose(block);
  if (!p) return [{ char: block, part: 'letter' }];
  return [
    { char: p.cho, part: 'initial' },
    { char: p.jung, part: 'vowel' },
    ...(p.jong ? [{ char: p.jong, part: 'final' }] : []),
  ];
}

// Double consonants need a little more width to keep their two halves apart.
const widen = (b) => box(b.x - 4, b.y, b.x + b.w + 4, b.y + b.h);
const isDouble = (char) => 'ㄲㄸㅃㅆㅉ'.includes(char);
// Letters with a circle keep their shape instead of stretching to the box.
const isRound = (char) => 'ㅇㅎ'.includes(char);

/** Every stroke of a block: [{ d, char, part }]. */
export function blockStrokes(block) {
  const letters = blockLetters(block);
  if (letters.length === 1) return (STROKES[block] ?? []).map((d) => ({ d, ...letters[0] }));
  const boxes = (letters.length === 3 ? CLOSED : OPEN)[vowelOrientation(letters[1].char)];
  return letters.flatMap((letter, i) => {
    const strokes = STROKES[letter.char];
    if (!strokes) return [];
    const space = isDouble(letter.char) ? widen(boxes[i]) : boxes[i];
    return fit(strokes, space, { keepRatio: isRound(letter.char) }).map((d) => ({ d, ...letter }));
  });
}
