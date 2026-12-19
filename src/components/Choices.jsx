import { useEffect } from 'react';
import { t } from '../i18n/index.js';
import { CheckIcon, CloseIcon } from './Icons.jsx';

function useNumberKeys(count, onPick, active) {
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= count) onPick(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count, onPick, active]);
}

/**
 * Multiple choice, with number keys. `explain(option)` says what a wrong pick
 * actually is, so a miss teaches something.
 */
export default function Choices({ q, result, onAnswer, render, glyph, explain }) {
  const choose = (i) => {
    const o = q.options[i];
    const correct = o.id === q.item.id;
    onAnswer({ correct, picked: o.id, detail: correct ? '' : explain(o) });
  };
  useNumberKeys(q.options.length, choose, !result);
  return (
    <div className={`choices${glyph ? ' choices--glyph' : ''}`}>
      {q.options.map((o, i) => {
        const state = result
          ? o.id === q.item.id
            ? ' is-right'
            : o.id === result.picked
              ? ' is-wrong'
              : ' is-dim'
          : '';
        return (
          <button key={o.id} type="button" className={`choice${state}`} onClick={() => choose(i)} disabled={!!result}>
            {/* After answering, the key square carries a tick or a cross, so right and wrong don't rest on colour. */}
            {state === ' is-right' || state === ' is-wrong' ? (
              <span className="choice__key choice__key--mark">
                {state === ' is-right' ? <CheckIcon width={16} height={16} /> : <CloseIcon width={16} height={16} />}
                <span className="sr-only">
                  {state === ' is-right' ? `${t('Right answer:')} ` : `${t('Your answer:')} `}
                </span>
              </span>
            ) : (
              <span className="choice__key" aria-hidden="true">
                {i + 1}
              </span>
            )}
            {render(o)}
          </button>
        );
      })}
    </div>
  );
}
