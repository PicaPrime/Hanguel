// Trace a letter with a finger, stylus or mouse over a faint model, like the
// writing grid on paper. No handwriting recognition: the point is the motion.
import { useEffect, useRef, useState } from 'react';
import { t, tn } from '../i18n/index.js';
import { strokeCount } from '../lib/shape.js';
import { EraseIcon } from './Icons.jsx';
import LetterShape from './LetterShape.jsx';
import PracticeSquare from './PracticeSquare.jsx';

export default function WritingPad({ letter, count = 0, goal = 5, onWritten }) {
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
  useEffect(clear, [letter]);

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

  const total = strokeCount(letter);

  return (
    <div className="pad">
      <PracticeSquare size="pad" className="pad__square">
        {showModel && (
          <div className="pad__model" aria-hidden="true">
            <LetterShape letter={letter} showNumbers />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="pad__canvas"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          aria-label={tn(
            total,
            'Writing area. Trace {letter} in {n} stroke.',
            'Writing area. Trace {letter} in {n} strokes.',
            { letter },
          )}
          role="img"
        />
      </PracticeSquare>
      <div className="pad__bar">
        <button type="button" className="btn btn--quiet btn--small" onClick={clear}>
          <EraseIcon width={18} height={18} /> {t('Clear')}
        </button>
        <label className="toggle">
          <input type="checkbox" checked={showModel} onChange={(e) => setShowModel(e.target.checked)} />{' '}
          {t('Show model')}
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
          {t('Done, next one')}
        </button>
      </div>
      {/* Paper counts too, and this lets keyboard and switch users count a letter. */}
      {!inked && count < goal && (
        <button type="button" className="link-btn pad__paper" onClick={() => onWritten?.()}>
          {t('I wrote it on paper')}
        </button>
      )}
      <p className="pad__count" aria-live="polite">
        {t('Written {n} of {goal} times.', { n: Math.min(count, goal), goal })}
        {count >= goal && ` ${t('Done with this letter.')}`}
      </p>
    </div>
  );
}
