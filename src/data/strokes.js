// Stroke paths in a 100×100 box, listed in writing order
// (top to bottom, left to right, as the handout teaches).

export const STROKES = {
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
};

/** Where each stroke starts, for the small order numbers. */
export function strokeStart(d) {
  const m = d.match(/M\s*([\d.]+)\s+([\d.]+)/);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : { x: 0, y: 0 };
}
