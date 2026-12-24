// "Learn writing": watch any letter being written, stroke by stroke, then trace it.
import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, ReplayIcon } from '../components/Icons.jsx';
import { SayPair, SaySquare, useSayPick } from '../components/SayButton.jsx';
import StrokeOrder from '../components/StrokeOrder.jsx';
import WritingPad from '../components/WritingPad.jsx';
import { BASIC_CONSONANTS, BASIC_VOWELS, COMPOUND_VOWELS, DOUBLE_CONSONANTS, LESSONS, letterSay } from '../data/lessons.js';
import { readingLetter } from '../data/reading.js';
import { t, tn, tx } from '../i18n/index.js';
import { strokeCount } from '../lib/shape.js';
import { useProgress } from '../state/ProgressContext.jsx';

const GROUPS = [
  { title: t('Basic vowels'), letters: BASIC_VOWELS },
  { title: t('Compound vowels'), letters: COMPOUND_VOWELS },
  { title: t('Basic consonants'), letters: BASIC_CONSONANTS },
  { title: t('Double consonants'), letters: DOUBLE_CONSONANTS },
].map((g) => ({ ...g, letters: g.letters.map((l) => readingLetter(l.char)) }));
const ALL = GROUPS.flatMap((g) => g.letters);
const GOAL = 5; // times to trace each letter

export default function Write() {
  const { writing, addWriting } = useProgress();
  const [params, setParams] = useSearchParams();
  const [run, setRun] = useState(0);
  const square = useRef(null);
  const say = useSayPick();
  const index = Math.max(
    0,
    ALL.findIndex((l) => l.char === params.get('v')),
  );
  const letter = ALL[index];
  const group = GROUPS.find((g) => g.letters.includes(letter));
  const strokes = strokeCount(letter.char);
  // Tracings are saved under the lesson that teaches the letter. The double consonants have none yet.
  const lesson = LESSONS.find((l) => l.letters.some((x) => x.char === letter.char));
  const owner = lesson?.id ?? 'write';

  const pick = (char) => {
    setRun((r) => r + 1);
    setParams({ v: char }, { replace: true, preventScrollReset: true });
    // On a phone the drawing can be below the fold, so bring it into view.
    square.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const step = (n) => pick(ALL[(index + n + ALL.length) % ALL.length].char);

  return (
    <div className="write">
      <h1>{t('Learn writing')}</h1>
      <p className="lead">
        {t(
          'Pick a letter, watch it being written, then trace it yourself. Strokes go from top to bottom and from left to right.',
        )}
      </p>

      <div className="segmented write__groups" role="group" aria-label={t('Letter groups')}>
        {GROUPS.map((g) => (
          <button
            key={g.title}
            type="button"
            aria-pressed={g === group}
            className={g === group ? 'is-on' : ''}
            onClick={() => pick(g.letters[0].char)}
          >
            {g.title}
          </button>
        ))}
      </div>
      <div className="letter-picker" role="group" aria-label={group.title}>
        {group.letters.map((l) => (
          <button
            key={l.char}
            type="button"
            lang="ko"
            aria-pressed={l === letter}
            className={`letter-picker__key${l === letter ? ' is-on' : ''}`}
            onClick={() => {
              pick(l.char);
              say(letterSay(l.char));
            }}
          >
            {l.char}
            <span className="letter-picker__rom">{l.sound}</span>
          </button>
        ))}
      </div>

      <div className="write__grid">
        <section className="write__part" aria-labelledby="watch-title">
          <h2 id="watch-title">
            {tx('Watch {letter} [{sound}]', { letter: <span lang="ko">{letter.char}</span>, sound: letter.sound })}
          </h2>
          <p className="write__note" aria-live="polite">
            {tn(strokes, '{n} stroke.', '{n} strokes.')}
            {/[ㅇㅎ]/.test(letter.char) && ` ${t('The circle is one stroke, drawn anticlockwise from the top.')}`}
          </p>
          <div ref={square} className="write__square">
            <SaySquare text={letterSay(letter.char)} size="pad">
              <StrokeOrder key={`${letter.char}-${run}`} letter={letter.char} />
            </SaySquare>
          </div>
          <div className="write__actions">
            <button type="button" className="btn btn--primary" onClick={() => setRun((r) => r + 1)}>
              <ReplayIcon width={18} height={18} /> {t('Watch again')}
            </button>
            <SayPair text={letterSay(letter.char)} />
          </div>
          <div className="write__actions">
            <button type="button" className="btn btn--quiet" onClick={() => step(-1)}>
              <ChevronLeft /> {t('Previous')}
            </button>
            <button type="button" className="btn btn--quiet" onClick={() => step(1)}>
              {t('Next')} <ChevronRight />
            </button>
          </div>
        </section>

        <section className="write__part" aria-labelledby="trace-title">
          <h2 id="trace-title">{t('Write it')}</h2>
          <p className="write__note">{t('Trace the letter {n} times, following the numbered strokes.', { n: GOAL })}</p>
          <WritingPad
            letter={letter.char}
            count={writing[`${owner}:${letter.char}`] ?? 0}
            goal={GOAL}
            onWritten={() => addWriting(owner, letter.char)}
          />
        </section>
      </div>

      {lesson && (
        <p className="write__more">
          <Link to={`/lesson/${lesson.id}/letters?v=${encodeURIComponent(letter.char)}`}>
            {t('Learn its sound in lesson {number}', { number: lesson.number })}
          </Link>
        </p>
      )}
    </div>
  );
}
