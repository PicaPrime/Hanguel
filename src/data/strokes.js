// Stroke paths in a 100×100 box, listed in writing order
// (top to bottom, left to right, the standard order).

const SINGLE = {
  ㅇ: ['M50 22 A28 28 0 1 0 50.01 22'], // one stroke, anticlockwise from the top
  ㅏ: ['M48 10 V90', 'M48 48 H74'],
  ㅑ: ['M48 10 V90', 'M48 36 H74', 'M48 62 H74'],
  ㅓ: ['M26 48 H52', 'M52 10 V90'],
  ㅕ: ['M26 36 H52', 'M26 62 H52', 'M52 10 V90'],
  ㅗ: ['M50 34 V62', 'M12 62 H88'],
  ㅛ: ['M38 34 V62', 'M62 34 V62', 'M12 62 H88'],
  ㅜ: ['M12 40 H88', 'M50 40 V70'],
  ㅠ: ['M12 40 H88', 'M38 40 V70', 'M62 40 V70'],
  ㅡ: ['M12 50 H88'],
  ㅣ: ['M50 10 V90'],
  ㅐ: ['M40 10 V90', 'M40 48 H60', 'M66 10 V90'],
  ㅔ: ['M22 48 H44', 'M44 10 V90', 'M68 10 V90'],
  ㅒ: ['M40 10 V90', 'M40 36 H60', 'M40 62 H60', 'M66 10 V90'],
  ㅖ: ['M22 36 H44', 'M22 62 H44', 'M44 10 V90', 'M68 10 V90'],
  ㅘ: ['M34 40 V66', 'M8 66 H60', 'M72 10 V90', 'M72 50 H92'],
  ㅙ: ['M30 40 V66', 'M6 66 H54', 'M62 10 V90', 'M62 50 H76', 'M84 10 V90'],
  ㅚ: ['M34 40 V66', 'M8 66 H60', 'M76 10 V90'],
  ㅝ: ['M8 42 H60', 'M34 42 V74', 'M60 56 H76', 'M76 10 V90'],
  ㅞ: ['M6 42 H52', 'M29 42 V74', 'M52 56 H64', 'M64 10 V90', 'M86 10 V90'],
  ㅟ: ['M8 42 H62', 'M35 42 V74', 'M78 10 V90'],
  ㅢ: ['M8 60 H62', 'M78 10 V90'],

  // Basic consonants (Lesson 3), drawn a little smaller than the box so they
  // can be scaled down beside or above a vowel.
  ㄱ: ['M22 22 H76 V80'],
  ㄴ: ['M26 20 V78 H80'],
  ㄷ: ['M24 22 H78', 'M24 22 V78 H80'],
  ㄹ: ['M22 18 H76 V48', 'M22 48 H76', 'M22 48 V80 H80'],
  ㅁ: ['M24 22 V78', 'M24 22 H76 V78', 'M24 78 H76'],
  ㅂ: ['M26 18 V80', 'M74 18 V80', 'M26 48 H74', 'M26 80 H74'],
  ㅅ: ['M50 18 L20 80', 'M43 32 L80 80'],
  ㅈ: ['M22 22 H76 L24 80', 'M51 50 L80 80'],
  ㅊ: ['M38 12 H62', 'M22 28 H76 L24 84', 'M51 55 L80 84'],
  ㅋ: ['M22 22 H76 V80', 'M22 50 H76'],
  ㅌ: ['M24 20 H78', 'M24 50 H76', 'M24 20 V80 H80'],
  ㅍ: ['M20 22 H80', 'M38 22 V78', 'M62 22 V78', 'M16 78 H84'],
  ㅎ: ['M40 10 H60', 'M22 28 H78', 'M50 42 A21 21 0 1 0 50.01 42'],
};

/** Squeeze a straight-line path (M, H, V, L) sideways: x becomes x·scale + shift. */
function squeeze(d, scale, shift) {
  const fit = (x) => Number((Number(x) * scale + shift).toFixed(2));
  return d
    .replace(/([ML])\s*([\d.]+)\s+([\d.]+)/g, (_, cmd, x, y) => `${cmd}${fit(x)} ${y}`)
    .replace(/H\s*([\d.]+)/g, (_, x) => `H${fit(x)}`);
}

/** Double consonants (Lesson 4): the basic letter twice, narrower, left one first. */
const twin = (char) => [
  ...SINGLE[char].map((d) => squeeze(d, 0.64, -6)),
  ...SINGLE[char].map((d) => squeeze(d, 0.64, 42)),
];

export const STROKES = {
  ...SINGLE,
  ㄲ: twin('ㄱ'),
  ㄸ: twin('ㄷ'),
  ㅃ: twin('ㅂ'),
  ㅆ: twin('ㅅ'),
  ㅉ: twin('ㅈ'),
};

/** Where each stroke starts, for the small order numbers. */
export function strokeStart(d) {
  const m = d.match(/M\s*([\d.]+)\s+([\d.]+)/);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : { x: 0, y: 0 };
}
