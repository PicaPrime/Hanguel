// A letter written stroke by stroke over a faint copy of itself. It plays once
// when it mounts, so give it a new `key` to play it again. With reduced motion
// the strokes appear one after another without being drawn (see base.css).
import { num, tn } from '../i18n/index.js';
import { numberPositions, shapeStrokes } from '../lib/shape.js';

const STROKE_MS = 650;
const PAUSE_MS = 150;

export default function StrokeOrder({ letter }) {
  const strokes = shapeStrokes(letter);
  return (
    <div className="strokes">
      <svg
        viewBox="-6 -6 112 112"
        className="strokes__svg"
        role="img"
        aria-label={tn(
          strokes.length,
          '{letter} being written in {n} stroke',
          '{letter} being written in {n} strokes',
          {
            letter,
          },
        )}
      >
        {strokes.map((st, i) => (
          <g key={i} strokeWidth={st.width}>
            <path d={st.d} className="strokes__ghost" />
            <path
              d={st.d}
              pathLength={100}
              className="strokes__ink"
              style={{
                strokeDasharray: 101,
                strokeDashoffset: 101,
                animation: `draw ${STROKE_MS}ms ease-in-out ${PAUSE_MS + i * (STROKE_MS + PAUSE_MS)}ms forwards`,
              }}
            />
          </g>
        ))}
        {numberPositions(strokes).map((n, i) => (
          <text key={i} x={n.x} y={n.y} className="strokes__num">
            {num(i + 1)}
          </text>
        ))}
      </svg>
    </div>
  );
}
