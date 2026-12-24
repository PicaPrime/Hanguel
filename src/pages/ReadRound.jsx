// One round of "Learn to read", on a focused screen like a practice session:
// one screen with the new letters and a first word, then words to read.
import { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { CheckIcon, CloseIcon } from '../components/Icons.jsx';
import { SayButton, SaySquare } from '../components/SayButton.jsx';
import WordBlocks from '../components/WordBlocks.jsx';
import { letterSay } from '../data/lessons.js';
import { getRound, lettersBefore, READING_ROUNDS, readingLetter } from '../data/reading.js';
import { t, tx } from '../i18n/index.js';
import { blockLetters } from '../lib/blocks.js';
import { compose, romanize } from '../lib/hangul.js';
import { checkReading, phaseLength, roundReducer, startRound } from '../lib/reading.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { useProgress } from '../state/ProgressContext.jsx';
import NotFound from './NotFound.jsx';

// A round survives a refresh: its state is kept for this tab only.
const STORE = 'hangeul-reading-round';

function loadRound(key) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE));
    return saved?.key === key ? saved.state : null;
  } catch {
    return null;
  }
}

const PHASE_NAMES = {
  intro: t('Start'),
  words: t('Word'),
};
const soundsOf = (hangul) => [...hangul].map((b) => romanize(b));

/** Each visit to a round starts it afresh; a refresh of the same visit resumes it. */
export default function ReadRoute() {
  const { roundId } = useParams();
  const { key, pathname } = useLocation();
  const round = getRound(roundId);
  if (!round) return <NotFound />;
  const visit = `${key}|${pathname}`;
  return <ReadRound key={visit} visit={visit} round={round} />;
}

function ReadRound({ round, visit }) {
  const [state, dispatch] = useReducer(roundReducer, null, () => loadRound(visit) ?? startRound(round));
  const [result, setResult] = useState(null); // { correct, headline, detail, picked }
  const { finishRound, settings } = useProgress();
  const { speak, stop, canSay } = useSpeech();
  const { phase, i } = state;

  useEffect(() => {
    // While an answer is on show the last saved step stays, so a refresh asks that question again
    // instead of counting it twice.
    if (result) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ key: visit, state }));
    } catch {
      // Storage full or blocked: the round still works, it just won't survive a refresh.
    }
  }, [visit, state, result]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase, i]);

  useEffect(() => stop, [stop]);

  const next = () => {
    if (phase === 'words' && i + 1 === phaseLength(state)) {
      const first = state.log.slice(0, round.words.length);
      finishRound(round.id, first.filter((l) => l.correct).length, round.words.length);
    }
    setResult(null);
    dispatch({ type: 'next', round });
  };
  const answer = (r, sound) => {
    if (result) return;
    setResult(r);
    dispatch({ type: 'answer', correct: r.correct });
    if (canSay(sound) && !settings.noAudio) speak(sound);
  };

  if (phase === 'done') {
    return <Done round={round} log={state.log} onAgain={() => dispatch({ type: 'restart', round })} />;
  }

  // Asking again changes the queue, so a missed item's place in it is its key.
  const screen = `${phase}-${i}`;
  return (
    <div className="session">
      <RoundBar round={round} state={state} />
      <main className="session__main round" id="main">
        {phase === 'intro' && <Intro round={round} onNext={next} />}
        {phase === 'words' && (
          <ReadWord
            key={screen}
            word={round.words.find((w) => w.id === state.words[i])}
            result={result}
            onAnswer={answer}
          />
        )}
      </main>
      {result && <Feedback result={result} onNext={next} />}
    </div>
  );
}

/** Close button, one square per word of the round, and where you are. */
function RoundBar({ round, state }) {
  const total = state.words.length;
  const at = state.phase === 'words' ? state.i : -1; // -1 on the introduction
  const size = phaseLength(state);
  const phase = PHASE_NAMES[state.phase];
  const label = size > 1 ? t('{phase} {n} of {total}', { phase, n: state.i + 1, total: size }) : phase;
  return (
    <header className="session__bar">
      <Link to="/read" className="icon-btn" aria-label={t('Leave the round')}>
        <CloseIcon />
      </Link>
      <div
        className="session__track"
        style={{ '--n': total }}
        role="progressbar"
        aria-label={t('Round {number} progress', { number: round.number })}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.max(at, 0)}
        aria-valuetext={label}
      >
        {Array.from({ length: total }, (_, n) => (
          <span
            key={n}
            className={`session__cell${n < at ? ' is-done' : ''}${n === at ? ' is-now' : ''}`}
          />
        ))}
      </div>
      <span className="session__count">{label}</span>
    </header>
  );
}

/** The main button of a screen. It takes focus, so Enter moves the round on. */
function NextButton({ children, className = '', ...rest }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <button ref={ref} type="button" className={`btn btn--large ${className || 'btn--primary'}`} {...rest}>
      {children}
    </button>
  );
}

/** Everything a round introduces, on one screen: its letters, how they fit together, and a first word. */
function Intro({ round, onNext }) {
  const letters = round.letters.map(readingLetter);
  const { meaning, roman } = round.words[0];
  return (
    <>
      <h1>{t('Round {number}', { number: round.number })}</h1>
      <ul className="round__letters">
        {letters.map((l) => (
          <li key={l.char}>
            <SaySquare text={letterSay(l.char)} label={`${l.char}, ${l.sound}`} size="sm">
              <span className="say-block__glyph" lang="ko">
                {l.char}
              </span>
            </SaySquare>
            <span>
              <strong>{l.sound}</strong>
              <span className="round__guide">{l.guide}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="round__hint">{t('Tap a letter to hear it.')}</p>
      <div className="round__prose">
        {round.intro.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <div className="round__example">
        <WordBlocks text={round.keyword} captions={soundsOf(round.keyword)} say />
        <p>{t('{roman} is “{meaning}”', { roman, meaning })}</p>
      </div>
      <div className="round__nav">
        <NextButton onClick={onNext}>{t('Read {n} words', { n: round.words.length })}</NextButton>
      </div>
    </>
  );
}

function ReadWord({ word, result, onAnswer }) {
  const [value, setValue] = useState('');
  const [hint, setHint] = useState(false);
  const [msg, setMsg] = useState('');
  const inputRef = useRef(null);

  const check = (e) => {
    e.preventDefault();
    if (result) return;
    const r = checkReading(value, word);
    if (r.status === 'empty') {
      setMsg(value.trim() ? t('Use English letters, for example pi-ja.') : t('Type how the word sounds first.'));
      return;
    }
    const correct = r.status === 'correct';
    onAnswer({ correct, headline: correct ? t('You read it.') : t('Not quite.'), detail: r.detail }, word.hangul);
  };

  return (
    <>
      <h1 className="round__ask">{result ? word.meaning : t('Read this word')}</h1>
      {/* Reading the word is the test, so the blocks only speak once it's answered. */}
      <WordBlocks text={word.hangul} captions={result ? soundsOf(word.hangul) : undefined} say={!!result} />
      {hint && !result && (
        <p className="letter-hint">
          {[...word.hangul].map((block, i) => (
            <span key={i}>
              {blockLetters(block).map((l) => (
                <span key={l.part}>
                  <span lang="ko">{l.char}</span> {hintSound(l)}
                </span>
              ))}
            </span>
          ))}
        </p>
      )}
      <form className="answer round__answer" onSubmit={check}>
        <label htmlFor="reading-answer">{t('How does it sound?')}</label>
        <input
          id="reading-answer"
          ref={inputRef}
          className="hinput__field"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setMsg('');
          }}
          disabled={!!result}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          aria-describedby="reading-help"
        />
        {!result && (
          <p id="reading-help" className={msg ? 'note note--error' : 'hinput__hint'} role={msg ? 'alert' : undefined}>
            {msg || t('Type it in English letters. Hyphens and spaces don’t matter.')}
          </p>
        )}
        {!result && (
          <div className="answer__actions">
            {!hint && (
              <button
                type="button"
                className="btn btn--quiet btn--large"
                onClick={() => {
                  setHint(true);
                  inputRef.current?.focus();
                }}
              >
                {t('Show the letters')}
              </button>
            )}
            <button type="submit" className="btn btn--primary btn--large">
              {t('Check')}
            </button>
          </div>
        )}
      </form>
    </>
  );
}

/** The sound of a letter where it stands: ㅇ is silent first and ng last. */
function hintSound({ char, part }) {
  if (part === 'final') return romanize(compose('ㅇ', 'ㅏ', char)).slice(1);
  if (char === 'ㅇ') return t('silent');
  return readingLetter(char).sound.split(' / ')[0];
}

function Feedback({ result, onNext }) {
  return (
    <footer className={`feedback ${result.correct ? 'feedback--right' : 'feedback--wrong'}`} role="alert">
      <div className="feedback__inner">
        <div className="feedback__text">
          <p className="feedback__head">
            {result.correct ? <CheckIcon /> : <CloseIcon />}
            {result.headline}
          </p>
          {result.detail && <p className="feedback__detail">{result.detail}</p>}
        </div>
        <NextButton className="feedback__btn" onClick={onNext}>
          {t('Continue')}
        </NextButton>
      </div>
    </footer>
  );
}

function Done({ round, log, onAgain }) {
  const first = log.slice(0, round.words.length);
  const right = first.filter((l) => l.correct).length;
  const correct = new Map(first.map((l) => [l.id, l.correct]));
  const following = READING_ROUNDS.find((r) => r.number === round.number + 1);
  const letters = lettersBefore(round).length + round.letters.length;
  return (
    <div className="session session--done">
      <main className="summary" id="main">
        <h1>{t('You read {right} of {total} words first time', { right, total: round.words.length })}</h1>
        <p className="lead">
          {t('You now know {n} letters.', { n: letters })}
          {!following && ` ${t('The six rarer joined vowels, such as ㅢ and ㅚ, are in Lesson 2.')}`}
        </p>
        <ul className="summary__missed">
          {round.words.map((w) => (
            <li key={w.id}>
              <span className={`read-mark ${correct.get(w.id) ? 'is-right' : 'is-wrong'}`}>
                {correct.get(w.id) ? <CheckIcon width={16} height={16} /> : <CloseIcon width={16} height={16} />}
                <span className="sr-only">{correct.get(w.id) ? t('Read first time:') : t('Missed first time:')}</span>
              </span>
              <span lang="ko" className="summary__glyph">
                {w.hangul}
              </span>
              <span>[{w.roman}]</span>
              <span>{w.meaning}</span>
              <SayButton text={w.hangul} size="sm" />
            </li>
          ))}
        </ul>
        <div className="row">
          {following ? (
            <Link to={`/read/${following.id}`} className="btn btn--primary btn--large">
              {t('Start round {number}', { number: following.number })}
            </Link>
          ) : (
            <Link to="/lesson/2/learn" className="btn btn--primary btn--large">
              {t('Open lesson 2')}
            </Link>
          )}
          <button type="button" className="btn btn--quiet btn--large" onClick={onAgain}>
            {t('Repeat this round')}
          </button>
          <Link to="/read" className="btn btn--quiet btn--large">
            {t('All rounds')}
          </Link>
        </div>
      </main>
    </div>
  );
}
