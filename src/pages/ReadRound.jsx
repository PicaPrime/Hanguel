// One round of "Learn to read", on a focused screen like a practice session:
// new letters, a sound check, the keyword taken apart, then words to read.
import { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import Choices from '../components/Choices.jsx';
import { CheckIcon, CloseIcon } from '../components/Icons.jsx';
import LetterShape from '../components/LetterShape.jsx';
import { SayButton, SayPair, SaySquare } from '../components/SayButton.jsx';
import WordBlocks from '../components/WordBlocks.jsx';
import { letterSay } from '../data/lessons.js';
import { getRound, lettersBefore, READING_ROUNDS, readingLetter } from '../data/reading.js';
import { t, tx } from '../i18n/index.js';
import { blockLetters } from '../lib/blocks.js';
import { compose, romanize } from '../lib/hangul.js';
import { checkReading, phaseLength, roundReducer, soundOptions, startRound } from '../lib/reading.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { useProgress } from '../state/ProgressContext.jsx';
import NotFound from './NotFound.jsx';

// A round survives a refresh: its state is kept for this tab only.
const STORE = 'hangeul-reading';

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
  letters: t('New letter'),
  check: t('Sound check'),
  keyword: t('Keyword'),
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
    if (phase === 'words' && i + 1 === phaseLength(state, round)) {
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
    if (sound && canSay(sound) && !settings.noAudio) speak(sound);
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
        {phase === 'letters' && (
          <NewLetter
            key={screen}
            letter={readingLetter(round.letters[i])}
            last={i + 1 === round.letters.length}
            onNext={next}
            onBack={() => dispatch({ type: 'back' })}
          />
        )}
        {phase === 'check' && (
          <SoundCheck
            key={screen}
            letter={readingLetter(state.letters[i])}
            round={round}
            result={result}
            onAnswer={answer}
          />
        )}
        {phase === 'keyword' && <Keyword round={round} onNext={next} />}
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

/** Close button, one square per screen of the round, and where you are. */
function RoundBar({ round, state }) {
  const sizes = {
    letters: round.letters.length,
    check: state.letters.length,
    keyword: 1,
    words: state.words.length,
  };
  const order = Object.keys(sizes);
  const at = order.indexOf(state.phase); // -1 on the introduction
  const total = order.reduce((n, p) => n + sizes[p], 0);
  const before = at < 0 ? 0 : order.slice(0, at).reduce((n, p) => n + sizes[p], 0) + state.i;
  const size = phaseLength(state, round);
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
        aria-valuenow={before}
        aria-valuetext={label}
      >
        {Array.from({ length: total }, (_, n) => (
          <span
            key={n}
            className={`session__cell${n < before ? ' is-done' : ''}${at >= 0 && n === before ? ' is-now' : ''}`}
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

function Intro({ round, onNext }) {
  const letters = round.letters.map(readingLetter);
  return (
    <>
      <h1>{t('Round {number}', { number: round.number })}</h1>
      <div className="round__prose">
        {round.intro.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <h2 className="round__sub">{t('New letters')}</h2>
      <ul className="round__letters">
        {letters.map((l) => (
          <li key={l.char}>
            <SaySquare text={letterSay(l.char)} label={`${l.char}, ${l.sound}`} size="sm">
              <span className="say-block__glyph" lang="ko">
                {l.char}
              </span>
            </SaySquare>
            <span>{l.sound}</span>
          </li>
        ))}
      </ul>
      <p className="round__hint">
        {t('Tap a letter to hear it.')}
        {letters.some((l) => l.kind === 'consonant') && ` ${t('For a consonant, you hear its name.')}`}
        {letters.some((l) => !letterSay(l.char)) && ` ${t('ㅇ is silent, so it has no sound to play.')}`}
      </p>
      <div className="round__nav">
        <NextButton onClick={onNext}>{t('Meet the letters')}</NextButton>
      </div>
    </>
  );
}

function NewLetter({ letter, last, onNext, onBack }) {
  const example = { syllable: <strong lang="ko">{letter.syllable}</strong>, roman: romanize(letter.syllable) };
  return (
    <>
      <div className="new-letter">
        <SaySquare text={letterSay(letter.char)} size="lg">
          <LetterShape letter={letter.char} />
        </SaySquare>
        <div>
          <h1 className="new-letter__sound">
            <span className="sr-only" lang="ko">
              {letter.char}
            </span>{' '}
            {letter.sound}
          </h1>
          <p className="new-letter__guide">{letter.guide}</p>
          <p>{letter.tip}</p>
          <p className="new-letter__hear">
            {letterSay(letter.char)
              ? tx('Hear it in {syllable} [{roman}]', example)
              : tx('ㅇ adds no sound, so {syllable} is just the vowel [{roman}]', example)}
            <SayPair text={letter.syllable} size="sm" />
          </p>
          <p className="new-letter__fonts">
            {tx('In print: {serif} {sans}', {
              serif: (
                <span className="new-letter__serif" lang="ko">
                  {letter.char}
                </span>
              ),
              sans: (
                <span className="new-letter__sans" lang="ko">
                  {letter.char}
                </span>
              ),
            })}
          </p>
        </div>
      </div>
      <div className="round__nav">
        <button type="button" className="btn btn--quiet btn--large" onClick={onBack}>
          {t('Back')}
        </button>
        <NextButton onClick={onNext}>{last ? t('Check the sounds') : t('Next letter')}</NextButton>
      </div>
    </>
  );
}

function SoundCheck({ letter, round, result, onAnswer }) {
  const [options] = useState(() => soundOptions(letter.char, round).map(readingLetter));
  return (
    <>
      <div className="prompt">
        <p className="prompt__glyph" lang="ko">
          {letter.char}
        </p>
        <h1 className="prompt__text">{t('What sound does this letter make?')}</h1>
      </div>
      <Choices
        q={{ item: letter, options }}
        result={result}
        onAnswer={(r) =>
          onAnswer(
            {
              ...r,
              headline: r.correct
                ? t('Yes, {char} is “{sound}”.', letter)
                : t('Not quite: {char} is “{sound}”.', letter),
              detail: r.correct ? '' : `${r.detail} ${t('You’ll see this one again.')}`,
            },
            letterSay(letter.char) && letter.syllable, // nothing after “ㅇ is silent”
          )
        }
        render={(o) => <span>{o.sound}</span>}
        explain={(o) => t('“{sound}” is {char}.', o)}
      />
    </>
  );
}

function Keyword({ round, onNext }) {
  const { meaning, roman } = round.words[0];
  return (
    <>
      <h1>{t('{roman} is “{meaning}”', { roman, meaning })}</h1>
      <WordBlocks text={round.keyword} captions={soundsOf(round.keyword)} say />
      <p className="blocks__key">{t('The blue letters are consonants. The others are vowels.')}</p>
      <ul className="build-steps">
        {[...new Set(round.keyword)].map((block) => (
          <li key={block}>
            {blockLetters(block).map((l, n) => (
              <span key={n}>
                {n > 0 && ' + '}
                <span lang="ko" className={l.part === 'vowel' ? '' : 'is-consonant'}>
                  {l.char}
                </span>
              </span>
            ))}{' '}
            = <strong lang="ko">{block}</strong>
            <SayButton text={block} size="sm" />
          </li>
        ))}
      </ul>
      <div className="round__prose">
        {round.build.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <div className="round__nav">
        <NextButton onClick={onNext}>{t('Read some words')}</NextButton>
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
