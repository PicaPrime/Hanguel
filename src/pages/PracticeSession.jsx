// A focused practice session: one question at a time, immediate feedback,
// missed items come back at the end, and every answer updates spaced review.
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import HangulInput from '../components/HangulInput.jsx';
import { CheckIcon, CloseIcon, SpeakerIcon } from '../components/Icons.jsx';
import { SayButton, SayPair } from '../components/SayButton.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { ALL_ITEMS, getLesson, lessonItems } from '../data/lessons.js';
import { checkHangul, checkRoman } from '../lib/match.js';
import { makeQuestion, PRACTICE_MODES, QUESTION_TYPES } from '../lib/questions.js';
import { isDue, pickSession, stage } from '../lib/srs.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { recognitionSupported } from '../speech/useRecognizer.js';
import { recordingSupported } from '../speech/useRecorder.js';
import { useProgress } from '../state/ProgressContext.jsx';
import NotFound from './NotFound.jsx';

const PRAISE = ['Correct!', 'That’s right.', '맞아요! Spot on.', 'Nice reading.', '잘했어요! Well done.', 'Exactly.'];
const NUDGE = ['Not quite.', 'Not this time.', 'Have another look.', 'Let’s look at it again.'];
/** A random line from the list, never the same as the previous one. */
const pick = (list, previous) => {
  const choices = list.filter((line) => line !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
};

// A session survives a refresh or the phone reloading the tab: its state is kept for this tab only.
const STORE = 'hangeul-session';
const byId = new Map(ALL_ITEMS.map((i) => [i.id, i]));
const toItems = (ids = []) => ids.map((id) => byId.get(id)).filter(Boolean);

function loadSaved(key) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE));
    return saved?.key === key ? saved : null;
  } catch {
    return null;
  }
}

/** Each visit to a practice URL is a new session; a refresh of the same visit resumes it. */
export default function PracticeRoute() {
  const location = useLocation();
  const sessionKey = `${location.key}|${location.pathname}${location.search}`;
  return <PracticeSession key={sessionKey} sessionKey={sessionKey} />;
}

function PracticeSession({ sessionKey }) {
  const { lessonId } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const progress = useProgress();
  const { settings, record } = progress;
  const { speak, audible } = useSpeech();

  const isReview = lessonId === 'review';
  const lesson = isReview ? null : getLesson(lessonId);
  const mode = PRACTICE_MODES.find((m) => m.id === params.get('mode')) ?? PRACTICE_MODES[0];
  const size = Math.min(Math.max(Number(params.get('n')) || 10, 3), 30);
  const set = params.get('set') ?? 'both';
  const backTo = isReview ? '/review' : `/lesson/${lessonId}/practice`;

  // A blocked microphone turns speaking questions off for the rest of the session.
  const [micOff, setMicOff] = useState(false);
  const blockMic = useCallback(() => setMicOff(true), []);

  // Which question types are possible right now. Sound questions need a Korean voice, not just any voice.
  const allowed = useMemo(() => {
    const canAudio = !settings.noAudio && audible;
    const canMic = !settings.noMic && !micOff && (recognitionSupported || recordingSupported);
    const types = mode.types.filter((t) => {
      const needs = QUESTION_TYPES[t].needs;
      return (!needs.includes('audio') || canAudio) && (!needs.includes('mic') || canMic);
    });
    return types.length ? types : ['read-meaning', 'meaning-type', 'romanize'];
  }, [mode, settings.noAudio, settings.noMic, micOff, audible]);

  // Everything below is fixed when the session starts, or restored after a refresh.
  const [start] = useState(() => {
    const saved = loadSaved(sessionKey);
    if (saved) {
      const pool = toItems(saved.pool);
      const queue = toItems(saved.queue);
      const pos = saved.answered ? saved.pos + 1 : saved.pos;
      const q = saved.question;
      const question =
        pos === saved.pos && q && byId.get(q.item)
          ? { id: `${q.item}#r`, type: q.type, item: byId.get(q.item), options: q.options && toItems(q.options) }
          : null;
      return {
        pool,
        queue,
        base: saved.base,
        pos,
        question,
        log: saved.log,
        requeued: saved.requeued,
        types: saved.types,
      };
    }
    let pool;
    if (params.get('ids')) pool = toItems(params.get('ids').split(','));
    else if (isReview) {
      const due = ALL_ITEMS.filter((i) => isDue(progress.items[i.id]));
      const weak = ALL_ITEMS.filter((i) => stage(progress.items[i.id]) === 'learning');
      pool =
        due.length && params.get('weak') !== '1'
          ? due
          : weak.length
            ? weak
            : ALL_ITEMS.filter((i) => progress.items[i.id]);
    } else if (lesson) {
      pool = lessonItems(lesson).filter(
        (i) => set === 'both' || (set === 'vowels' ? i.kind !== 'word' : i.kind === 'word'),
      );
    } else pool = [];
    const queue = pickSession(pool, progress.items, size);
    return { pool, queue, base: queue.length, pos: 0, question: null, log: [], requeued: [], types: [] };
  });
  const pool = start.pool;
  const base = start.base; // questions in the first pass; anything after is a second try
  const [queue, setQueue] = useState(start.queue);
  const [pos, setPos] = useState(start.pos);
  const [question, setQuestion] = useState(
    () =>
      start.question ??
      (start.queue[start.pos] ? makeQuestion(start.queue[start.pos], optionPool(pool, lesson), allowed) : null),
  );
  const [result, setResult] = useState(null); // { correct, soft, detail, picked, headline }
  const lastHeadline = useRef('');
  const [log, setLog] = useState(() => start.log.map((l) => ({ item: byId.get(l.id), correct: l.correct })));
  const requeued = useRef(new Set(start.requeued));
  const lastType = useRef(new Map(start.types)); // item id → the type it was last asked in
  const continueRef = useRef(null);

  const finished = pos >= queue.length;

  useEffect(() => {
    if (result) continueRef.current?.focus();
  }, [result]);

  useEffect(() => {
    if (finished || !question) {
      sessionStorage.removeItem(STORE);
      return;
    }
    try {
      sessionStorage.setItem(
        STORE,
        JSON.stringify({
          key: sessionKey,
          pool: pool.map((i) => i.id),
          queue: queue.map((i) => i.id),
          base,
          pos,
          answered: !!result,
          question: { type: question.type, item: question.item.id, options: question.options?.map((o) => o.id) },
          log: log.map((l) => ({ id: l.item.id, correct: l.correct })),
          requeued: [...requeued.current],
          types: [...lastType.current],
        }),
      );
    } catch {
      // Storage full or blocked: the session still works, it just won't survive a refresh.
    }
  }, [sessionKey, pool, queue, base, pos, question, result, log, finished]);

  if (!isReview && !lesson) return <NotFound />;
  if (!pool.length) {
    return (
      <div className="session session--empty">
        <p>Nothing to review yet. Practise a lesson first and missed items will show up here.</p>
        <Link className="btn btn--primary" to="/">
          Go to lessons
        </Link>
      </div>
    );
  }

  const answer = ({ correct, soft = false, detail = '', picked, headline: given }) => {
    if (result) return;
    const item = question.item;
    // A second try in the same session can't move an item up: it stays in the first box, due again soon.
    const retry = requeued.current.has(item.id);
    record(item.id, correct, { soft: soft || retry });
    const headline = correct && given ? given : pick(correct ? PRAISE : NUDGE, lastHeadline.current);
    lastHeadline.current = headline;
    const again = !correct && !requeued.current.has(item.id);
    setResult({ correct, soft, detail, picked, headline, again });
    setLog((l) => [...l, { item, correct }]);
    lastType.current.set(item.id, question.type);
    if (again) {
      requeued.current.add(item.id);
      setQueue((q) => [...q, item]);
    }
    // "Read and type" promises no sound, so the answer is only read aloud in the other modes.
    if (audible && !settings.noAudio && mode.id !== 'text' && question.type !== 'speak') {
      speak(item.syllable);
    }
  };

  const next = () => {
    const n = pos + 1;
    setPos(n);
    setResult(null);
    if (n < queue.length) {
      const item = queue[n];
      setQuestion(
        makeQuestion(item, optionPool(pool, lesson), allowed, [question.type, lastType.current.get(item.id)]),
      );
    }
  };

  if (finished) {
    const missed = [...new Set(log.filter((l) => !l.correct).map((l) => l.item.id))];
    const again = () => navigate(`${location.pathname}${location.search}`);
    const missedOnly = () => {
      const p = new URLSearchParams(params);
      p.set('ids', missed.join(','));
      p.set('n', String(missed.length));
      navigate(`/practice/${lessonId}?${p}`);
    };
    return (
      <Summary log={log} base={base} backTo={backTo} onAgain={again} onMissed={missed.length ? missedOnly : null} />
    );
  }

  const retrying = pos >= base;

  return (
    <div className="session">
      <header className="session__bar">
        <Link to={backTo} className="icon-btn" aria-label="End session">
          <CloseIcon />
        </Link>
        <div
          className="session__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={queue.length}
          aria-valuenow={log.length}
          aria-valuetext={
            retrying ? `Second tries: ${pos - base + 1} of ${queue.length - base}` : `Question ${pos + 1} of ${base}`
          }
          aria-label="Session progress"
        >
          {queue.map((q, i) => (
            <Fragment key={i}>
              {i === base && <span className="session__rule" />}
              <span
                className={`session__cell${i >= base ? ' is-retry' : ''}${i < log.length ? (log[i].correct ? ' is-right' : ' is-wrong') : ''}${i === pos ? ' is-now' : ''}`}
              />
            </Fragment>
          ))}
        </div>
        <span className="session__count">
          {retrying ? `Second try ${pos - base + 1}/${queue.length - base}` : `${pos + 1} / ${base}`}
        </span>
      </header>

      <main className="session__main" id="main">
        <p className="session__type">{QUESTION_TYPES[question.type].label}</p>
        <Question
          key={question.id}
          q={question}
          result={result}
          onAnswer={answer}
          lesson={lesson}
          onMicBlocked={blockMic}
        />
      </main>

      {result && (
        <footer className={`feedback ${result.correct ? 'feedback--right' : 'feedback--wrong'}`} role="alert">
          <div className="feedback__inner">
            <div className="feedback__text">
              <p className="feedback__head">
                {result.correct ? <CheckIcon /> : <CloseIcon />}
                {result.headline}
              </p>
              <p className="feedback__answer">
                <span lang="ko" className="feedback__hangul">
                  {question.item.hangul}
                </span>
                {question.item.kind !== 'word' && (
                  <span lang="ko" className="feedback__syl">
                    ({question.item.syllable})
                  </span>
                )}
                <span>[{question.item.roman}]</span>
                <span>
                  {question.item.kind === 'word' ? question.item.meaning : question.item.hint}
                </span>
                <SayButton text={question.item.syllable} size="sm" />
              </p>
              {result.detail && <p className="feedback__detail">{result.detail}</p>}
              {result.again && <p className="feedback__detail">You’ll see this one again before the end.</p>}
            </div>
            <button ref={continueRef} type="button" className="btn btn--large feedback__btn" onClick={next}>
              Continue
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}

/** Options for multiple choice come from the lesson (or everything in review). */
const optionPool = (pool, lesson) => (lesson ? lessonItems(lesson) : ALL_ITEMS.length ? ALL_ITEMS : pool);

function Question({ q, result, onAnswer, lesson, onMicBlocked }) {
  switch (q.type) {
    case 'listen-pick':
      return <ListenPick q={q} result={result} onAnswer={onAnswer} />;
    case 'read-meaning':
      return <ReadChoose q={q} result={result} onAnswer={onAnswer} />;
    case 'meaning-type':
      return <TypeHangul q={q} result={result} onAnswer={onAnswer} lesson={lesson} prompt="meaning" />;
    case 'dictation':
      return <TypeHangul q={q} result={result} onAnswer={onAnswer} lesson={lesson} prompt="audio" />;
    case 'romanize':
      return <TypeRoman q={q} result={result} onAnswer={onAnswer} />;
    case 'speak':
      return <Speak q={q} result={result} onAnswer={onAnswer} onMicBlocked={onMicBlocked} />;
    default:
      return null;
  }
}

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

/** `explain(option)` says what a wrong pick actually is, so a miss teaches something. */
function Choices({ q, result, onAnswer, render, glyph, explain }) {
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
                <span className="sr-only">{state === ' is-right' ? 'Right answer: ' : 'Your answer: '}</span>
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

function ListenPick({ q, result, onAnswer }) {
  const { speak } = useSpeech();
  const text = q.item.syllable;
  useEffect(() => {
    speak(text);
  }, [speak, text]);
  return (
    <>
      <div className="prompt">
        <div className="prompt__listen">
          <button type="button" className="big-play" onClick={() => speak(text)} aria-label="Play the sound again">
            <SpeakerIcon width={40} height={40} />
          </button>
          <SayButton text={text} slow size="lg" label="Play slowly" />
        </div>
        <p className="prompt__ask">Which one did you hear?</p>
      </div>
      <Choices
        q={q}
        result={result}
        onAnswer={onAnswer}
        glyph
        render={(o) => <span lang="ko">{o.syllable}</span>}
        explain={(o) =>
          `You picked ${o.syllable}, which sounds like [${o.roman}]${o.kind === 'word' ? ` and means “${o.meaning}”` : ''}.`
        }
      />
    </>
  );
}

function ReadChoose({ q, result, onAnswer }) {
  const isLetter = q.item.kind !== 'word';
  return (
    <>
      <div className="prompt">
        <p className="prompt__glyph" lang="ko">
          {q.item.syllable}
        </p>
        <p className="prompt__ask">{isLetter ? 'How does it sound?' : 'What does it mean?'}</p>
      </div>
      <Choices
        q={q}
        result={result}
        onAnswer={onAnswer}
        render={(o) =>
          isLetter ? (
            <span>
              [{o.roman}] {o.hint ?? o.meaning}
            </span>
          ) : (
            <span>{o.meaning}</span>
          )
        }
        explain={(o) =>
          isLetter
            ? `[${o.roman}] is the sound of ${o.syllable ?? o.hangul}.`
            : `“${o.meaning}” is ${o.hangul} [${o.roman}].`
        }
      />
    </>
  );
}

function TypeHangul({ q, result, onAnswer, lesson, prompt }) {
  const { speak } = useSpeech();
  const [value, setValue] = useState('');
  const [hint, setHint] = useState(false);
  const [msg, setMsg] = useState('');
  const inputRef = useRef(null);
  const item = q.item;
  const isLetter = item.kind !== 'word';
  const highlight = useMemo(
    () => [
      'ㅇ',
      ...(lesson
        ? [...lesson.letters.flatMap((v) => [v.char, ...(v.parts ?? [])]), ...(lesson.letterKind === 'consonant' ? ['ㅏ'] : [])]
        : 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ'.split('')),
    ],
    [lesson],
  );

  useEffect(() => {
    if (prompt === 'audio') speak(item.syllable);
    inputRef.current?.focus();
  }, [prompt, speak, item.syllable]);

  const check = () => {
    if (result) return;
    const r = checkHangul(value, item);
    if (r.status === 'empty') {
      setMsg('Type your answer first.');
      return;
    }
    onAnswer({
      correct: r.status === 'correct',
      soft: hint && r.status === 'correct',
      detail: r.detail,
      headline: hint ? 'Right, with a hint.' : undefined,
    });
  };

  return (
    <>
      <div className="prompt">
        {prompt === 'audio' ? (
          <div className="prompt__listen">
            <button
              type="button"
              className="big-play"
              onClick={() => speak(item.syllable)}
              aria-label="Play the sound again"
            >
              <SpeakerIcon width={40} height={40} />
            </button>
            <SayButton text={item.syllable} slow size="lg" label="Play slowly" />
          </div>
        ) : (
          <p className="prompt__text">
            {item.kind === 'consonant' ? (
              <>
                The consonant <strong>{item.letter.nameRoman}</strong> (<span lang="ko">{item.letter.name}</span>),{' '}
                <strong>[{item.letter.sound}]</strong>: {item.letter.guide}
              </>
            ) : isLetter ? (
              <>
                The vowel that sounds like <strong>[{item.roman}]</strong>, as in {item.letter.guide}
              </>
            ) : (
              <>“{item.meaning}”</>
            )}
          </p>
        )}
        <p className="prompt__ask">
          {prompt === 'audio'
            ? 'Type what you hear.'
            : item.kind === 'consonant'
              ? 'Type the consonant on its own or with ㅏ after it. Both count.'
              : isLetter
                ? 'Type the vowel on its own or with ㅇ in front. Both count.'
              : 'Write the Korean word.'}
        </p>
        {hint && !result && (
          <p className="prompt__hint">
            Sounds like “{item.roman}”
            {isLetter ? '' : `: ${[...item.hangul].length} block${[...item.hangul].length > 1 ? 's' : ''}`}.
          </p>
        )}
      </div>
      <div className="answer">
        <HangulInput
          ref={inputRef}
          value={value}
          onChange={(v) => {
            setValue(v);
            setMsg('');
          }}
          onSubmit={check}
          disabled={!!result}
          highlight={highlight}
        />
        {msg && <p className="note note--error">{msg}</p>}
        {!result && (
          <div className="answer__actions">
            {!hint && prompt !== 'audio' && (
              <button type="button" className="btn btn--quiet" onClick={() => setHint(true)}>
                Show a hint
              </button>
            )}
            <button type="button" className="btn btn--primary btn--large" onClick={check}>
              Check
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function TypeRoman({ q, result, onAnswer }) {
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState('');
  const item = q.item;
  const check = (e) => {
    e?.preventDefault();
    if (result) return;
    const r = checkRoman(value, item);
    if (r.status === 'empty') {
      setMsg(value.trim() ? 'Use English letters, for example a or o.' : 'Type your answer first.');
      return;
    }
    onAnswer({ correct: r.status === 'correct', soft: !!r.soft, detail: r.detail });
  };
  return (
    <>
      <div className="prompt">
        <p className="prompt__glyph" lang="ko">
          {item.syllable}
        </p>
        <p className="prompt__ask">
          Type how it sounds in English letters{item.kind === 'word' ? '. Spaces and hyphens don’t matter' : ''}.
        </p>
      </div>
      <form className="answer" onSubmit={check}>
        <label htmlFor="roman-answer" className="sr-only">
          Sound in English letters
        </label>
        <input
          id="roman-answer"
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
          placeholder="Sound in English letters"
        />
        {msg && <p className="note note--error">{msg}</p>}
        {!result && (
          <div className="answer__actions">
            <button type="submit" className="btn btn--primary btn--large">
              Check
            </button>
          </div>
        )}
      </form>
    </>
  );
}

function Speak({ q, result, onAnswer, onMicBlocked }) {
  const [showSound, setShowSound] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const { audible } = useSpeech();
  const onBlocked = useCallback(() => {
    setBlocked(true);
    onMicBlocked?.();
  }, [onMicBlocked]);
  const item = q.item;
  return (
    <>
      <div className="prompt">
        <p className="prompt__glyph" lang="ko">
          {item.syllable}
        </p>
        <p className="prompt__ask">Read it out loud.</p>
        {showSound ? (
          <p className="prompt__hint">
            [{item.roman}] <SayPair text={item.syllable} size="sm" />
          </p>
        ) : (
          <button type="button" className="link-btn" onClick={() => setShowSound(true)}>
            {audible ? 'Not sure? Hear it first' : 'Not sure? See how it sounds'}
          </button>
        )}
      </div>
      {!result && (
        <SpeakCheck
          item={item}
          onDone={(r) =>
            onAnswer({
              correct: r.correct,
              soft: r.soft || showSound,
              detail: r.heard ? `Heard “${r.heard}”.` : '',
              headline: r.soft ? 'Marked right.' : showSound ? 'Right, after hearing it.' : undefined,
            })
          }
          onBlocked={onBlocked}
        />
      )}
      {blocked && (
        <p className="hint">
          No more speaking questions this session. To leave them out every time, turn them off in{' '}
          <Link to="/settings#practice">Settings</Link>.
        </p>
      )}
    </>
  );
}

function Summary({ log, base, backTo, onAgain, onMissed }) {
  const first = log.slice(0, base);
  const retries = log.slice(base);
  const right = first.filter((l) => l.correct).length;
  const fixed = retries.filter((l) => l.correct).length;
  const missed = [...new Map(log.filter((l) => !l.correct).map((l) => [l.item.id, l.item])).values()];
  const cell = (l, i) => (
    <li key={i} className={`graded__cell ${l.correct ? 'is-right' : 'is-wrong'}`}>
      <span lang="ko">{l.item.hangul}</span>
      <span className="sr-only">{l.correct ? 'right' : 'missed'}</span>
    </li>
  );
  return (
    <div className="session session--done">
      <main className="summary" id="main">
        <h1>
          {right} of {base} right first time
        </h1>
        {retries.length > 0 && (
          <p className="summary__fixed">
            {fixed === retries.length
              ? `You fixed ${fixed === 1 ? 'the one you missed' : `all ${fixed} you missed`} on the second try.`
              : fixed === 0
                ? 'The second tries didn’t stick yet. They come back first next time.'
                : `You fixed ${fixed} of ${retries.length} on the second try.`}
          </p>
        )}
        <p className="hint">
          Each square is one answer, in order.{retries.length > 0 ? ' Squares after the line are second tries.' : ''}
        </p>
        <ol className="graded">
          {first.map(cell)}
          {retries.length > 0 && <li className="graded__rule" aria-hidden="true" />}
          {retries.map((l, i) => cell(l, base + i))}
        </ol>
        {missed.length > 0 ? (
          <>
            <h2>Worth another look</h2>
            <ul className="summary__missed">
              {missed.map((it) => (
                <li key={it.id}>
                  <span lang="ko" className="summary__glyph">
                    {it.kind === 'word' ? it.hangul : `${it.hangul} ${it.syllable}`}
                  </span>
                  <span>[{it.roman}]</span>
                  <span>{it.kind === 'word' ? it.meaning : it.hint}</span>
                  <SayButton text={it.syllable} size="sm" />
                </li>
              ))}
            </ul>
            <p className="hint">These come back in Review in about 10 minutes.</p>
          </>
        ) : (
          <p>No misses. These items will come back for review in a few days.</p>
        )}
        <div className="row">
          {onMissed && (
            <button type="button" className="btn btn--primary btn--large" onClick={onMissed}>
              Practise the {missed.length} missed
            </button>
          )}
          <button
            type="button"
            className={`btn btn--large ${onMissed ? 'btn--quiet' : 'btn--primary'}`}
            onClick={onAgain}
          >
            Practise again
          </button>
          <Link to={backTo} className="btn btn--quiet btn--large">
            Done
          </Link>
        </div>
      </main>
    </div>
  );
}
