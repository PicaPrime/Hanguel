// Animated stroke order for one letter, or for a whole open syllable: a vowel
// with the silent ㅇ, or a consonant with a vowel. The first letter goes beside
// a vertical vowel, above a horizontal one, and over the horizontal stroke of a
// mixed one.
import { useEffect, useState } from 'react';
import { STROKES, strokeStart } from '../data/strokes.js';
import { isVowel, vowelOrientation } from '../lib/hangul.js';
import { ReplayIcon } from './Icons.jsx';

const STROKE_MS = 650;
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

/** Number of strokes in a letter or block. */
export const strokeCount = (letter, opts) =>
  layout(blockParts(letter, opts)).reduce((n, part) => n + (STROKES[part.char]?.length ?? 0), 0);

/**
 * Where each stroke's order number goes. Two strokes that start at the same
 * point (the corner of ㄷ or ㅁ) get their numbers on different sides.
 */
function numberPositions(strokes) {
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

export default function StrokeOrder({
  letter,
  withIeung = false,
  withVowel,
  autoPlay = true,
  showNumbers = true,
  replay = true,
  label,
}) {
  const parts = blockParts(letter, { withIeung, withVowel });
  const strokes = layout(parts).flatMap((part) => (STROKES[part.char] ?? []).map((d) => ({ d, ...part })));
  const numbers = numberPositions(strokes);
  const [run, setRun] = useState(autoPlay ? 1 : 0);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (autoPlay) setRun((r) => r + 1);
  }, [letter, withIeung, withVowel, autoPlay]);

  const animate = run > 0 && !reduced;
  const what = [parts.initial, parts.vowel].filter(Boolean).join(' and ');

  return (
    <div className="strokes">
      <svg
        viewBox="-6 -6 112 112"
        className="strokes__svg"
        role="img"
        aria-label={
          label ?? `Stroke order for ${what}: ${strokes.length} strokes, top to bottom and left to right`
        }
      >
        <g key={run}>
          {strokes.map((st, i) => (
            <g key={i} transform={`translate(${st.tx} ${st.ty}) scale(${st.s})`} strokeWidth={WIDTH / st.s}>
              <path d={st.d} className="strokes__ghost" />
              <path
                d={st.d}
                pathLength={100}
                className={`strokes__ink${st.initial && parts.vowel ? ' strokes__ink--ieung' : ''}`}
                style={
                  animate
                    ? {
                        strokeDasharray: 101,
                        strokeDashoffset: 101,
                        animation: `draw ${STROKE_MS}ms ease-in-out ${i * (STROKE_MS + 150)}ms forwards`,
                      }
                    : undefined
                }
              />
            </g>
          ))}
          {showNumbers &&
            numbers.map((n, i) => (
              <text key={`n${i}`} x={n.x} y={n.y} className="strokes__num">
                {i + 1}
              </text>
            ))}
        </g>
      </svg>
      {replay && (
        <button
          type="button"
          className="icon-btn icon-btn--sm strokes__replay"
          onClick={() => setRun((r) => r + 1)}
          aria-label="Replay the stroke order"
          title="Replay strokes"
        >
          <ReplayIcon width={18} height={18} />
        </button>
      )}
    </div>
  );
}
