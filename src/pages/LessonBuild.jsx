// Put ㅇ and a vowel together, and split any Korean you type into its parts.
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import HangulInput from '../components/HangulInput.jsx';
import PracticeSquare from '../components/PracticeSquare.jsx';
import { Say, SayButton } from '../components/SayButton.jsx';
import StrokeOrder from '../components/StrokeOrder.jsx';
import { decompose, isJamo, romanize, vowelOrientation, withIeung } from '../lib/hangul.js';

const RULE = {
  vertical: 'Vertical vowel, so ㅇ sits on the left.',
  horizontal: 'Horizontal vowel, so ㅇ sits on top.',
  mixed: 'This vowel has a horizontal stroke, so ㅇ sits directly above it.',
};

const GROUP_TITLES = {
  vertical: 'Vertical vowels: ㅇ on the left',
  horizontal: 'Horizontal vowels: ㅇ on top',
  mixed: 'Mixed vowels: ㅇ above the horizontal stroke',
};

export default function LessonBuild() {
  const { lesson, items } = useOutletContext();
  const [vowel, setVowel] = useState(lesson.vowels[0].char);
  const [text, setText] = useState('');
  const syllable = withIeung(vowel);
  const o = vowelOrientation(vowel);
  const v = lesson.vowels.find((x) => x.char === vowel);
  const usedIn = items.filter((i) => i.kind === 'word' && i.hangul.includes(syllable));
  const groups = ['vertical', 'horizontal', 'mixed']
    .map((g) => ({ g, list: lesson.vowels.filter((x) => vowelOrientation(x.char) === g) }))
    .filter((x) => x.list.length);
  const highlight = ['ㅇ', ...lesson.vowels.flatMap((x) => [x.char, ...(x.parts ?? [])])];

  return (
    <div className="build">
      <div className="build__grid">
        <div className="build__pick">
          {groups.map(({ g, list }) => (
            <div key={g}>
              <h3 className="build__group">{GROUP_TITLES[g]}</h3>
              <div className="vowel-keys" role="group" aria-label={GROUP_TITLES[g]}>
                {list.map((x) => (
                  <button
                    key={x.char}
                    type="button"
                    className={x.char === vowel ? 'is-on' : ''}
                    aria-pressed={x.char === vowel}
                    onClick={() => setVowel(x.char)}
                    lang="ko"
                  >
                    {x.char}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="build__result">
          <PracticeSquare size="lg">
            <StrokeOrder vowel={vowel} withIeung />
          </PracticeSquare>
          <p className="build__eq">
            <span lang="ko" className="build__ieung">
              ㅇ
            </span>{' '}
            + <span lang="ko">{vowel}</span> = <strong lang="ko">{syllable}</strong> [{v.roman}]
            <SayButton text={syllable} size="sm" />
          </p>
          <p className="build__rule">{RULE[o]}</p>
          <p className="build__used">
            {usedIn.length ? (
              <>
                Found in:{' '}
                {usedIn.map((w, i) => (
                  <span key={w.id}>
                    {i > 0 && ', '}
                    <Say text={w.hangul} /> ({w.meaning})
                  </span>
                ))}
              </>
            ) : (
              'No word in this lesson uses it yet.'
            )}
          </p>
        </div>
      </div>

      <section className="panel splitter" aria-labelledby="split-title">
        <h3 id="split-title">Split any Korean into its letters</h3>
        <p className="panel__lead">Type a word and see each block broken into consonant, vowel and final consonant.</p>
        <HangulInput value={text} onChange={setText} highlight={highlight} id="split-input" label="Korean to split" />
        {text.trim() && (
          <div className="split" aria-live="polite">
            {[...text].filter((c) => c.trim()).map((c, i) => {
              const p = decompose(c);
              return (
                <div key={i} className="split__block">
                  <Say text={c} className="split__char" />
                  {p ? (
                    <span className="split__parts" lang="ko">
                      <span className={p.cho === 'ㅇ' ? 'split__silent' : ''}>{p.cho}</span> + {p.jung}
                      {p.jong && <> + {p.jong}</>}
                    </span>
                  ) : (
                    <span className="split__parts">{isJamo(c) ? 'a single letter' : 'not Hangul'}</span>
                  )}
                  {p && <span className="split__rom">{romanize(c)}</span>}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
