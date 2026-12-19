// On-screen Korean keyboard in the standard 2-set (dubeolsik) layout.
// Keys used in the current lesson are highlighted so beginners find them fast.
import { useState } from 'react';
import { t } from '../i18n/index.js';
import { BackspaceIcon } from './Icons.jsx';

export const QWERTY_TO_JAMO = {
  q: 'ㅂ',
  w: 'ㅈ',
  e: 'ㄷ',
  r: 'ㄱ',
  t: 'ㅅ',
  y: 'ㅛ',
  u: 'ㅕ',
  i: 'ㅑ',
  o: 'ㅐ',
  p: 'ㅔ',
  a: 'ㅁ',
  s: 'ㄴ',
  d: 'ㅇ',
  f: 'ㄹ',
  g: 'ㅎ',
  h: 'ㅗ',
  j: 'ㅓ',
  k: 'ㅏ',
  l: 'ㅣ',
  z: 'ㅋ',
  x: 'ㅌ',
  c: 'ㅊ',
  v: 'ㅍ',
  b: 'ㅠ',
  n: 'ㅜ',
  m: 'ㅡ',
  Q: 'ㅃ',
  W: 'ㅉ',
  E: 'ㄸ',
  R: 'ㄲ',
  T: 'ㅆ',
  O: 'ㅒ',
  P: 'ㅖ',
};

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const jamoFor = (key, shift) => (shift && QWERTY_TO_JAMO[key.toUpperCase()]) || QWERTY_TO_JAMO[key];

export default function HangulKeyboard({ onKey, onBackspace, onSpace, highlight = [] }) {
  const [shift, setShift] = useState(false);
  // Point to Shift when the lesson needs a letter that only appears with it (ㄲ, ㅖ).
  const needsShift = Object.entries(QWERTY_TO_JAMO).some(([k, j]) => k !== k.toLowerCase() && highlight.includes(j));
  const press = (key) => {
    onKey(jamoFor(key, shift));
    setShift(false);
  };
  // Keep focus in the answer box when tapping keys.
  const keep = (e) => e.preventDefault();

  return (
    <div className="kbd" role="group" aria-label={t('Korean keyboard')}>
      {ROWS.map((row, r) => (
        <div className="kbd__row" key={r}>
          {r === 2 && (
            <button
              type="button"
              className={`kbd__key kbd__key--wide${shift ? ' is-on' : ''}${needsShift ? ' is-lesson' : ''}`}
              onMouseDown={keep}
              onClick={() => setShift((s) => !s)}
              aria-pressed={shift}
              aria-label={t('Shift: double consonants and ㅒ ㅖ')}
            >
              ⇧
            </button>
          )}
          {row.map((key) => {
            const jamo = jamoFor(key, shift);
            return (
              <button
                type="button"
                key={key}
                className={`kbd__key${highlight.includes(jamo) ? ' is-lesson' : ''}`}
                onMouseDown={keep}
                onClick={() => press(key)}
                aria-label={jamo}
                lang="ko"
              >
                <span className="kbd__jamo">{jamo}</span>
                <span className="kbd__latin" aria-hidden="true">
                  {key}
                </span>
              </button>
            );
          })}
          {r === 2 && (
            <button
              type="button"
              className="kbd__key kbd__key--wide"
              onMouseDown={keep}
              onClick={onBackspace}
              aria-label={t('Delete last letter')}
            >
              <BackspaceIcon />
            </button>
          )}
        </div>
      ))}
      <div className="kbd__row">
        <button type="button" className="kbd__key kbd__key--space" onMouseDown={keep} onClick={onSpace}>
          {t('space')}
        </button>
      </div>
    </div>
  );
}
