// Animated stroke order for a vowel, optionally with the silent ㅇ placed
// beside it (vertical vowels) or above it (horizontal and mixed vowels).
import { useEffect, useState } from 'react';
import { STROKES, strokeStart } from '../data/strokes.js';
import { vowelOrientation } from '../lib/hangul.js';
import { ReplayIcon } from './Icons.jsx';

const STROKE_MS = 650;
const WIDTH = 6;

/** Place ㅇ (whose path is centred on 50,50) at a centre point with a given scale. */
const ieungAt = (cx, cy, s) => ({ char: 'ㅇ', tx: cx - 50 * s, ty: cy - 50 * s, s, ieung: true });

function layout(vowel, withIeung) {
  if (!withIeung) return [{ char: vowel, tx: 0, ty: 0, s: 1 }];
  const o = vowelOrientation(vowel);
  if (o === 'vertical') return [ieungAt(22, 50, 0.46), { char: vowel, tx: 28, ty: 5, s: 0.9 }];
  if (o === 'horizontal') return [ieungAt(50, 20, 0.42), { char: vowel, tx: 10, ty: 18, s: 0.8 }];
  // Mixed: ㅇ sits directly above the horizontal part (the first stroke).
  const first = STROKES[vowel][0];
  const start = strokeStart(first);
  const h = first.match(/H\s*([\d.]+)/);
  const cx = h ? (start.x + Number(h[1])) / 2 : start.x;
  return [ieungAt(cx, start.y - 17, 0.36), { char: vowel, tx: 0, ty: 0, s: 1 }];
}

export default function StrokeOrder({
  vowel,
  withIeung = false,
  autoPlay = true,
  showNumbers = true,
  replay = true,
  label,
}) {
  const strokes = layout(vowel, withIeung).flatMap((part) =>
    (STROKES[part.char] ?? []).map((d) => ({ d, ...part })),
  );
  const [run, setRun] = useState(autoPlay ? 1 : 0);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (autoPlay) setRun((r) => r + 1);
  }, [vowel, withIeung, autoPlay]);

  const animate = run > 0 && !reduced;

  return (
    <div className="strokes">
      <svg
        viewBox="-6 -6 112 112"
        className="strokes__svg"
        role="img"
        aria-label={
          label ??
          `Stroke order for ${withIeung ? 'ㅇ and ' : ''}${vowel}: ${strokes.length} strokes, top to bottom and left to right`
        }
      >
        <g key={run}>
          {strokes.map((st, i) => (
            <g key={i} transform={`translate(${st.tx} ${st.ty}) scale(${st.s})`} strokeWidth={WIDTH / st.s}>
              <path d={st.d} className="strokes__ghost" />
              <path
                d={st.d}
                pathLength={100}
                className={`strokes__ink${st.ieung ? ' strokes__ink--ieung' : ''}`}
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
            strokes.map((st, i) => {
              const p = strokeStart(st.d);
              return (
                <text
                  key={`n${i}`}
                  x={st.tx + p.x * st.s}
                  y={st.ty + p.y * st.s}
                  dx={-8}
                  dy={-3}
                  className="strokes__num"
                >
                  {i + 1}
                </text>
              );
            })}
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
