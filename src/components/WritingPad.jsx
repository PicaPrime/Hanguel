// Trace a letter with a finger, stylus or mouse over a faint model, like the
// handout's writing grid. No handwriting recognition: the point is the motion.
import { useEffect, useRef, useState } from 'react';
import { EraseIcon } from './Icons.jsx';
import PracticeSquare from './PracticeSquare.jsx';
import StrokeOrder, { blockParts, strokeCount } from './StrokeOrder.jsx';

export default function WritingPad({ letter, withIeung, withVowel, count = 0, goal = 5, onWritten }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [inked, setInked] = useState(false);
  const [showModel, setShowModel] = useState(true);

  const ctx = () => canvasRef.current?.getContext('2d');

  const fit = () => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const size = c.clientWidth;
    c.width = size * dpr;
    c.height = size * dpr;
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(6, size * 0.055);
    g.strokeStyle = getComputedStyle(c).color;
    setInked(false);
  };

  useEffect(() => {
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, []);

  const clear = () => {
    const c = canvasRef.current;
    ctx()?.clearRect(0, 0, c.width, c.height);
    setInked(false);
  };

  // New letter, fresh page.
  useEffect(clear, [letter, withIeung, withVowel]);

  const point = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const g = ctx();
    g.beginPath();
    g.moveTo(...point(e));
    g.lineTo(...point(e));
    g.stroke();
    setInked(true);
  };
  const move = (e) => {
    if (!drawing.current) return;
    const g = ctx();
    g.lineTo(...point(e));
    g.stroke();
  };
  const up = () => {
    drawing.current = false;
  };

  const total = strokeCount(letter, { withIeung, withVowel });
  const parts = blockParts(letter, { withIeung, withVowel });
  const what = [parts.initial, parts.vowel].filter(Boolean).join(' and ');

  return (
    <div className="pad">
      <PracticeSquare size="pad" className="pad__square">
        {showModel && (
          <div className="pad__model" aria-hidden="true">
            <StrokeOrder
              letter={letter}
              withIeung={withIeung}
              withVowel={withVowel}
              autoPlay={false}
              showNumbers
              replay={false}
            />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="pad__canvas"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          aria-label={`Writing area. Trace ${what} in ${total} strokes.`}
          role="img"
        />
      </PracticeSquare>
      <div className="pad__bar">
        <button type="button" className="btn btn--quiet btn--small" onClick={clear}>
          <EraseIcon width={18} height={18} /> Clear
        </button>
        <label className="toggle">
          <input type="checkbox" checked={showModel} onChange={(e) => setShowModel(e.target.checked)} /> Show model
        </label>
        <button
          type="button"
          className="btn btn--primary btn--small"
          disabled={!inked}
          onClick={() => {
            onWritten?.();
            clear();
          }}
        >
          Done, next one
        </button>
      </div>
      {/* The handout's homework is on paper; this also lets keyboard and switch users count it. */}
      {!inked && count < goal && (
        <button type="button" className="link-btn pad__paper" onClick={() => onWritten?.()}>
          I wrote it on paper
        </button>
      )}
      <p className="pad__count" aria-live="polite">
        Written {Math.min(count, goal)} of {goal} times{count >= goal ? '. Homework done for this letter.' : ''}
      </p>
    </div>
  );
}
