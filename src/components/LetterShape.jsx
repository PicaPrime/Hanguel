// A letter or an open syllable standing still, for use inside a practice square.
// The moving version, stroke by stroke, is <StrokeOrder> on the Learn writing page.
import { num, t } from '../i18n/index.js';
import { blockParts, numberPositions, shapeStrokes } from '../lib/shape.js';

export default function LetterShape({ letter, withIeung = false, withVowel, showNumbers = false }) {
  const { initial, vowel } = blockParts(letter, { withIeung, withVowel });
  const strokes = shapeStrokes(letter, { withIeung, withVowel });
  return (
    <div className="strokes">
      <svg
        viewBox="-6 -6 112 112"
        className="strokes__svg"
        role="img"
        aria-label={initial && vowel ? t('{a} and {b}', { a: initial, b: vowel }) : initial || vowel}
      >
        {strokes.map((st, i) => (
          <path
            key={i}
            d={st.d}
            transform={st.transform}
            strokeWidth={st.width}
            className={`strokes__ink${st.initial ? ' strokes__ink--ieung' : ''}`}
          />
        ))}
        {showNumbers &&
          numberPositions(strokes).map((n, i) => (
            <text key={i} x={n.x} y={n.y} className="strokes__num">
              {num(i + 1)}
            </text>
          ))}
      </svg>
    </div>
  );
}
