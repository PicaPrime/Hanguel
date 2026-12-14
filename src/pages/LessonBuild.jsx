// Put a first letter and a vowel together, and split any Korean you type into its parts.
// Vowel lessons build ㅇ + vowel; the consonant lesson builds consonant + vowel and
// adds the handout's Part A worksheet.
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import HangulInput from '../components/HangulInput.jsx';
import PracticeSquare from '../components/PracticeSquare.jsx';
import { Say, SayButton } from '../components/SayButton.jsx';
import StrokeOrder from '../components/StrokeOrder.jsx';
import { BASIC_VOWELS, CHART_VOWELS } from '../data/lessons.js';
import { compose, decompose, isJamo, romanize, vowelOrientation, withIeung } from '../lib/hangul.js';
import { explainDifference, normalizeHangul } from '../lib/match.js';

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

function Keys({ label, list, value, onPick }) {
  return (
    <div className="vowel-keys" role="group" aria-label={label}>
      {list.map((x) => (
        <button
          key={x}
          type="button"
          className={x === value ? 'is-on' : ''}
          aria-pressed={x === value}
          onClick={() => onPick(x)}
          lang="ko"
        >
          {x}
        </button>
      ))}
    </div>
  );
}

function FoundIn({ items, syllable }) {
  const usedIn = items.filter((i) => i.kind === 'word' && i.hangul.includes(syllable));
  return (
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
  );
}

function VowelBuilder({ lesson, items }) {
  const [vowel, setVowel] = useState(lesson.letters[0].char);
  const syllable = withIeung(vowel);
  const v = lesson.letters.find((x) => x.char === vowel);
  const groups = ['vertical', 'horizontal', 'mixed']
    .map((g) => ({ g, list: lesson.letters.filter((x) => vowelOrientation(x.char) === g).map((x) => x.char) }))
    .filter((x) => x.list.length);

  return (
    <div className="build__grid">
      <div className="build__pick">
        {groups.map(({ g, list }) => (
          <div key={g}>
            <h3 className="build__group">{GROUP_TITLES[g]}</h3>
            <Keys label={GROUP_TITLES[g]} list={list} value={vowel} onPick={setVowel} />
          </div>
        ))}
      </div>

      <div className="build__result">
        <PracticeSquare size="lg">
          <StrokeOrder letter={vowel} withIeung />
        </PracticeSquare>
        <p className="build__eq">
          <span lang="ko" className="build__ieung">
            ㅇ
          </span>{' '}
          + <span lang="ko">{vowel}</span> = <strong lang="ko">{syllable}</strong> [{v.roman}]
          <SayButton text={syllable} size="sm" />
        </p>
        <p className="build__rule">{RULE[vowelOrientation(vowel)]}</p>
        <FoundIn items={items} syllable={syllable} />
      </div>
    </div>
  );
}

function ConsonantBuilder({ lesson, items, consonant, vowel, onConsonant, onVowel }) {
  const syllable = compose(consonant, vowel);
  const vertical = vowelOrientation(vowel) === 'vertical';
  const byOrientation = (o) => BASIC_VOWELS.filter((x) => x.orientation === o).map((x) => x.char);

  return (
    <div className="build__grid">
      <div className="build__pick">
        <h3 className="build__group">Pick a consonant</h3>
        <Keys label="Consonants" list={lesson.letters.map((x) => x.char)} value={consonant} onPick={onConsonant} />
        <h3 className="build__group">Vertical vowels go on the right</h3>
        <Keys label="Vertical vowels" list={byOrientation('vertical')} value={vowel} onPick={onVowel} />
        <h3 className="build__group">Horizontal vowels go underneath</h3>
        <Keys label="Horizontal vowels" list={byOrientation('horizontal')} value={vowel} onPick={onVowel} />
      </div>

      <div className="build__result">
        <PracticeSquare size="lg">
          <StrokeOrder letter={consonant} withVowel={vowel} />
        </PracticeSquare>
        <p className="build__eq">
          <span lang="ko" className="build__ieung">
            {consonant}
          </span>{' '}
          + <span lang="ko">{vowel}</span> = <strong lang="ko">{syllable}</strong> [{romanize(syllable)}]
          <SayButton text={syllable} size="sm" />
        </p>
        <p className="build__rule">
          {vertical
            ? `${vowel} is a vertical vowel, so it sits on the right of ${consonant}.`
            : `${vowel} is a horizontal vowel, so it sits underneath ${consonant}.`}
          {consonant === 'ㅇ' && ' ㅇ is silent here.'}
        </p>
        <p className="syllables build__row" lang="ko">
          <span className="sr-only">The {consonant} row of the chart: </span>
          {CHART_VOWELS.map((x) => (
            <Say key={x} text={compose(consonant, x)} />
          ))}
        </p>
        <FoundIn items={items} syllable={syllable} />
      </div>
    </div>
  );
}

/** Part A of the handout: build each block from its parts, then hear it. */
function Worksheet({ rows, highlight, onShow }) {
  const [at, setAt] = useState(0);
  const [value, setValue] = useState('');
  const [done, setDone] = useState([]);
  const [msg, setMsg] = useState(null);
  const [cons, vowel] = rows[at];
  const want = compose(cons, vowel);
  const solved = done.includes(at);

  const pick = (i) => {
    setAt(i);
    setValue('');
    setMsg(null);
    onShow(...rows[i]);
  };
  const check = () => {
    const got = normalizeHangul(value);
    if (!got) {
      setMsg({ ok: false, text: 'Type the block first.' });
      return;
    }
    if (got === want) {
      setDone((d) => [...new Set([...d, at])]);
      setMsg({ ok: true, text: `Right: ${want} is read “${romanize(want)}”.` });
      return;
    }
    const detail = explainDifference(want, got);
    setMsg({ ok: false, text: detail || `Put ${cons} and ${vowel} together in one block.` });
  };

  return (
    <section className="panel worksheet" aria-labelledby="ws-title">
      <h3 id="ws-title">Handout Part A: build and write</h3>
      <p className="panel__lead">
        Combine each consonant and vowel into one square block. {done.length} of {rows.length} done.
      </p>
      <div className="chips" role="group" aria-label="Worksheet rows">
        {rows.map(([c, v], i) => (
          <button
            key={i}
            type="button"
            lang="ko"
            className={`chip${i === at ? ' is-on' : ''}${done.includes(i) ? ' is-done' : ''}`}
            aria-pressed={i === at}
            onClick={() => pick(i)}
          >
            {c} + {v}
            {done.includes(i) && <span className="sr-only"> (done)</span>}
          </button>
        ))}
      </div>
      <p className="worksheet__ask">
        <span lang="ko">
          {cons} + {vowel}
        </span>{' '}
        = ?
      </p>
      <HangulInput
        id="worksheet-input"
        label={`Block for ${cons} plus ${vowel}`}
        value={value}
        onChange={(v) => {
          setValue(v);
          setMsg(null);
        }}
        onSubmit={check}
        highlight={highlight}
      />
      <div className="answer__actions">
        {solved && at < rows.length - 1 && (
          <button type="button" className="btn btn--quiet" onClick={() => pick(at + 1)}>
            Next block
          </button>
        )}
        <button type="button" className="btn btn--primary" onClick={check}>
          Check
        </button>
      </div>
      {msg && (
        <p className={`note${msg.ok ? '' : ' note--error'}`} role="status">
          {msg.text} {msg.ok && <SayButton text={want} size="sm" />}
        </p>
      )}
      <p className="hint">On paper, write each block twice as well, saying it aloud.</p>
    </section>
  );
}

export default function LessonBuild() {
  const { lesson, items } = useOutletContext();
  const isCons = lesson.letterKind === 'consonant';
  const [text, setText] = useState('');
  const [consonant, setConsonant] = useState(isCons ? lesson.letters[0].char : null);
  const [vowel, setVowel] = useState('ㅏ');
  const highlight = isCons
    ? [...lesson.letters.map((x) => x.char), ...CHART_VOWELS]
    : ['ㅇ', ...lesson.letters.flatMap((x) => [x.char, ...(x.parts ?? [])])];

  return (
    <div className="build">
      {isCons ? (
        <ConsonantBuilder
          lesson={lesson}
          items={items}
          consonant={consonant}
          vowel={vowel}
          onConsonant={setConsonant}
          onVowel={setVowel}
        />
      ) : (
        <VowelBuilder lesson={lesson} items={items} />
      )}

      {isCons && lesson.worksheet && (
        <Worksheet
          rows={lesson.worksheet}
          highlight={highlight}
          onShow={(c, v) => {
            setConsonant(c);
            setVowel(v);
          }}
        />
      )}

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
