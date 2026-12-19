// Resizing stroke paths. Strokes are drawn in a 100×100 box with absolute
// M, H, V, L and A commands; moving the numbers instead of using an SVG
// transform keeps the pen width the same at every size.

const commands = (d) =>
  [...d.matchAll(/([MHVLA])([^MHVLA]*)/g)].map(([, cmd, args]) => [cmd, (args.match(/-?[\d.]+/g) ?? []).map(Number)]);

/** The box a set of strokes fills: { x, y, w, h }. */
export function bounds(strokes) {
  const xs = [];
  const ys = [];
  for (const d of strokes) {
    for (const [cmd, a] of commands(d)) {
      if (cmd === 'H') xs.push(a[0]);
      else if (cmd === 'V') ys.push(a[0]);
      else if (cmd === 'A') {
        // The only arcs are full circles drawn from the top.
        const [rx, ry, , , , x, y] = a;
        xs.push(x - rx, x + rx);
        ys.push(y, y + 2 * ry);
      } else {
        xs.push(a[0]);
        ys.push(a[1]);
      }
    }
  }
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

// Circles end a hair (0.01) from where they start, because an arc back to its
// own start draws nothing. Four decimals keep that gap when a letter shrinks.
const round = (n) => Math.round(n * 1e4) / 1e4;

/**
 * Resize strokes to fill `box`. `keepRatio` scales both ways equally and
 * centres the result, so a circle stays a circle. A straight line (ㅣ, ㅡ) has
 * no width or height to stretch and is centred instead.
 */
export function fit(strokes, box, { keepRatio = false } = {}) {
  const b = bounds(strokes);
  const thinX = b.w < 1;
  const thinY = b.h < 1;
  let sx = thinX ? 1 : box.w / b.w;
  let sy = thinY ? 1 : box.h / b.h;
  if (keepRatio) sx = sy = Math.min(sx, sy);
  const dx = box.x + (box.w - b.w * sx) / 2 - b.x * sx;
  const dy = box.y + (box.h - b.h * sy) / 2 - b.y * sy;
  const X = (n) => round(n * sx + dx);
  const Y = (n) => round(n * sy + dy);
  return strokes.map((d) =>
    commands(d)
      .map(([cmd, a]) => {
        if (cmd === 'H') return `H${X(a[0])}`;
        if (cmd === 'V') return `V${Y(a[0])}`;
        if (cmd === 'A') {
          const [rx, ry, rot, large, sweep, x, y] = a;
          return `A${round(rx * sx)} ${round(ry * sy)} ${rot} ${large} ${sweep} ${X(x)} ${Y(y)}`;
        }
        return `${cmd}${X(a[0])} ${Y(a[1])}`;
      })
      .join(' '),
  );
}
