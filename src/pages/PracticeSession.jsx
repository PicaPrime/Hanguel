// A focused practice session: one question at a time, immediate feedback,
// missed items come back at the end, and every answer updates spaced review.
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import Choices from '../components/Choices.jsx';
import HangulInput from '../components/HangulInput.jsx';
import { CheckIcon, CloseIcon, SpeakerIcon } from '../components/Icons.jsx';
import { SayButton, SayPair } from '../components/SayButton.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { ALL_ITEMS, getLesson, lessonItems } from '../data/lessons.js';
import { num, t, tn, tx } from '../i18n/index.js';
import { checkDictation, checkHangul, checkRoman } from '../lib/match.js';
import { makeQuestion, PRACTICE_MODES, QUESTION_TYPES } from '../lib/questions.js';
import { isDue, pickSession, stage } from '../lib/srs.js';
import { untilText } from '../lib/until.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { recognitionSupported } from '../speech/useRecognizer.js';
import { recordingSupported } from '../speech/useRecorder.js';
import { useProgress } from '../state/ProgressContext.jsx';
import NotFound from './NotFound.jsx';

const PRAISE = [
  t('Correct!'),
  t('That’s right.'),
  t('맞아요! Spot on.'),
  t('Nice reading.'),
  t('잘했어요! Well done.'),
  t('Exactly.'),
];
const NUDGE = [t('Not quite.'), t('Not this time.'), t('Have another look.'), t('Let’s look at it again.')];
/** A random line from the list, never the same as the previous one. */
const pick = (list, previous) => {
  const choices = list.filter((line) => line !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
};

// A session survives a refresh or the phone reloading the tab: its state is kept for this tab only.
const STORE = 'hangeul-session';
// What anyone can answer anywhere: no sound to hear, nothing to say.
const SILENT_TYPES = ['read-meaning', 'meaning-type', 'romanize'];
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
  const { speak, stop, audible, canSay } = useSpeech();

  const isReview = lessonId === 'review';
  const lesson = isReview ? null : getLesson(lessonId);
  const mode = PRACTICE_MODES.find((m) => m.id === params.get('mode')) ?? PRACTICE_MODES[0];
  const size = Math.min(Math.max(Number(params.get('n')) || 10, 3), 30);
  const set = params.get('set') ?? 'both';
  const backTo = isReview ? '/review' : `/lesson/${lessonId}/practice`;

  // Questions left out for the rest of this session: the learner said they can't
  // listen or speak right now, or the microphone is blocked. The saved setting stays as it is.
  const [off, setOff] = useState(() => loadSaved(sessionKey)?.off ?? {}); // { audio, mic }
  const blockMic = useCallback(() => setOff((o) => ({ ...o, mic: true })), []);
  const [justOff, setJustOff] = useState(''); // 'audio' | 'mic', until the next question

  // Which question types are possible right now. Sound questions need a Korean voice, not just any voice.
  const quiet = settings.noAudio || !!off.audio;
  const allowed = useMemo(() => {
    const canAudio = !quiet && audible;
    const canMic = !settings.noMic && !off.mic && (recognitionSupported || recordingSupported);
    const types = mode.types.filter((t) => {
      const needs = QUESTION_TYPES[t].needs;
      return (!needs.includes('audio') || canAudio) && (!needs.includes('mic') || canMic);
    });
    return types.length ? types : SILENT_TYPES;
  }, [mode, quiet, settings.noMic, off.mic, audible]);
  // An item with no recording, on a device with no Korean voice, gets no sound question.
  const allowedFor = (item) => {
    if (canSay(item.syllable)) return allowed;
    const silent = allowed.filter((type) => !QUESTION_TYPES[type].needs.includes('audio'));
    return silent.length ? silent : SILENT_TYPES;
  };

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
      (start.queue[start.pos] ? makeQuestion(start.queue[start.pos], optionPool(pool, lesson), allowedFor(start.queue[start.pos])) : null),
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
          off,
        }),
      );
    } catch {
      // Storage full or blocked: the session still works, it just won't survive a refresh.
    }
  }, [sessionKey, pool, queue, base, pos, question, result, log, finished, off]);

  if (!isReview && !lesson) return <NotFound />;
  if (!pool.length) {
    return (
      <div className="session session--empty">
        <p>{t('Nothing to review yet. Practise a lesson first and missed items will show up here.')}</p>
        <Link className="btn btn--primary" to="/">
          {t('Go to lessons')}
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
    if (canSay(item.syllable) && !quiet && mode.id !== 'text' && question.type !== 'speak') {
      speak(item.syllable);
    }
  };

  /**
   * "Can't listen now" and "Can't speak now": ask about the same item in a way that
   * needs neither, and leave that kind of question out from here on. Nothing is graded.
   */
  const leaveOut = (need) => {
    stop();
    setOff((o) => ({ ...o, [need]: true }));
    setJustOff(need);
    setQuestion(makeQuestion(question.item, optionPool(pool, lesson), SILENT_TYPES, lastType.current.get(question.item.id)));
  };

  const next = () => {
    const n = pos + 1;
    setPos(n);
    setResult(null);
    setJustOff('');
    if (n < queue.length) {
      const item = queue[n];
      setQuestion(
        makeQuestion(item, optionPool(pool, lesson), allowedFor(item), [question.type, lastType.current.get(item.id)]),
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
  const [need] = QUESTION_TYPES[question.type].needs;

  return (
    <div className="session">
      <header className="session__bar">
        <Link to={backTo} className="icon-btn" aria-label={t('End session')}>
          <CloseIcon />
        </Link>
        <div
          className="session__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={queue.length}
          aria-valuenow={log.length}
          aria-valuetext={
            retrying
              ? t('Second tries: {n} of {total}', { n: pos - base + 1, total: queue.length - base })
              : t('Question {n} of {total}', { n: pos + 1, total: base })
          }
          aria-label={t('Session progress')}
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
          {retrying
            ? t('Second try {n}/{total}', { n: pos - base + 1, total: queue.length - base })
            : `${num(pos + 1)} / ${num(base)}`}
        </span>
      </header>

      <main className="session__main" id="main">
        <div className="session__top">
          <p className="session__type">{QUESTION_TYPES[question.type].label}</p>
          {need && !result && (
            <button type="button" className="btn btn--quiet btn--small" onClick={() => leaveOut(need)}>
              {need === 'mic' ? t('Can’t speak now') : t('Can’t listen now')}
            </button>
          )}
        </div>
        {/* Always in the page, so screen readers announce it when it fills. */}
        <p className="session__off" role="status">
          {justOff === 'audio' &&
            tx(
              'No more listening questions this session. To leave them out every time, turn them off in <link>Settings</link>.',
              { link: <Link to="/settings#practice" /> },
            )}
          {justOff === 'mic' &&
            tx(
              'No more speaking questions this session. To leave them out every time, turn them off in <link>Settings</link>.',
              { link: <Link to="/settings#practice" /> },
            )}
        </p>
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
                <span>{question.item.kind === 'word' ? question.item.meaning : question.item.hint}</span>
                <SayButton text={question.item.syllable} size="sm" />
              </p>
              {result.detail && <p className="feedback__detail">{result.detail}</p>}
              {result.again && <p className="feedback__detail">{t('You’ll see this one again before the end.')}</p>}
            </div>
            <button ref={continueRef} type="button" className="btn btn--large feedback__btn" onClick={next}>
              {t('Continue')}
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
          <button type="button" className="big-play" onClick={() => speak(text)} aria-label={t('Play the sound again')}>
            <SpeakerIcon width={40} height={40} />
          </button>
          <SayButton text={text} slow size="lg" label={t('Play slowly')} />
        </div>
        <p className="prompt__ask">{t('Which one did you hear?')}</p>
      </div>
      <Choices
        q={q}
        result={result}
        onAnswer={onAnswer}
        glyph
        render={(o) => <span lang="ko">{o.syllable}</span>}
        explain={(o) =>
          o.kind === 'word'
            ? t('You picked {syllable}, which sounds like [{roman}] and means “{meaning}”.', o)
            : t('You picked {syllable}, which sounds like [{roman}].', o)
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
        <p className="prompt__ask">{isLetter ? t('How does it sound?') : t('What does it mean?')}</p>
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
          isLetter ? t('[{roman}] is the sound of {syllable}.', o) : t('“{meaning}” is {hangul} [{roman}].', o)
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
        ? [
            ...lesson.letters.flatMap((v) => [v.char, ...(v.parts ?? [])]),
            ...(lesson.letterKind !== 'vowel' ? ['ㅏ'] : []),
          ]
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
    const r = prompt === 'audio' ? checkDictation(value, item) : checkHangul(value, item);
    if (r.status === 'empty') {
      setMsg(t('Type your answer first.'));
      return;
    }
    onAnswer({
      correct: r.status === 'correct',
      soft: !!r.soft || (hint && r.status === 'correct'),
      detail: r.detail,
      headline: hint ? t('Right, with a hint.') : undefined,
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
              aria-label={t('Play the sound again')}
            >
              <SpeakerIcon width={40} height={40} />
            </button>
            <SayButton text={item.syllable} slow size="lg" label={t('Play slowly')} />
          </div>
        ) : (
          <p className="prompt__text">
            {item.kind === 'consonant' ? (
              <>
                {tx('The consonant {name} ({korean}), {sound}: {guide}', {
                  name: <strong>{item.letter.nameRoman}</strong>,
                  korean: <span lang="ko">{item.letter.name}</span>,
                  sound: <strong>[{item.letter.sound}]</strong>,
                  guide: item.letter.guide,
                })}
              </>
            ) : item.kind === 'final' ? (
              <>
                {tx('The final sound {sound}: {guide}', {
                  sound: <strong>[{item.letter.sound}]</strong>,
                  guide: item.letter.guide,
                })}
              </>
            ) : isLetter ? (
              <>
                {tx('The vowel that sounds like {sound}, as in {guide}', {
                  sound: <strong>[{item.roman}]</strong>,
                  guide: item.letter.guide,
                })}
              </>
            ) : (
              <>“{item.meaning}”</>
            )}
          </p>
        )}
        <p className="prompt__ask">
          {prompt === 'audio'
            ? t('Type what you hear.')
            : item.kind === 'consonant'
              ? t('Type the consonant on its own or with ㅏ after it. Both count.')
              : item.kind === 'final'
                ? t('Type a letter that makes it, on its own or under 아. Both count.')
                : isLetter
                  ? t('Type the vowel on its own or with ㅇ in front. Both count.')
                  : t('Write the Korean word.')}
        </p>
        {hint && !result && (
          <p className="prompt__hint">
            {isLetter
              ? t('Sounds like “{roman}”.', item)
              : tn(
                  [...item.hangul].length,
                  'Sounds like “{roman}”: {n} block.',
                  'Sounds like “{roman}”: {n} blocks.',
                  item,
                )}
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
                {t('Show a hint')}
              </button>
            )}
            <button type="button" className="btn btn--primary btn--large" onClick={check}>
              {t('Check')}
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
      setMsg(value.trim() ? t('Use English letters, for example a or o.') : t('Type your answer first.'));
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
          {item.kind === 'word'
            ? t('Type how it sounds in English letters. Spaces and hyphens don’t matter.')
            : t('Type how it sounds in English letters.')}
        </p>
      </div>
      <form className="answer" onSubmit={check}>
        <label htmlFor="roman-answer" className="sr-only">
          {t('Sound in English letters')}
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
          placeholder={t('Sound in English letters')}
        />
        {msg && <p className="note note--error">{msg}</p>}
        {!result && (
          <div className="answer__actions">
            <button type="submit" className="btn btn--primary btn--large">
              {t('Check')}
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
  const { canSay } = useSpeech();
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
        <p className="prompt__ask">{t('Read it out loud.')}</p>
        {showSound ? (
          <p className="prompt__hint">
            [{item.roman}] <SayPair text={item.syllable} size="sm" />
          </p>
        ) : (
          <button type="button" className="link-btn" onClick={() => setShowSound(true)}>
            {canSay(item.syllable) ? t('Not sure? Hear it first') : t('Not sure? See how it sounds')}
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
              detail: r.heard ? t('Heard “{heard}”.', { heard: r.heard }) : '',
              headline: r.soft ? t('Marked right.') : showSound ? t('Right, after hearing it.') : undefined,
            })
          }
          onBlocked={onBlocked}
          noSkip
        />
      )}
      {blocked && (
        <p className="hint">
          {tx(
            'No more speaking questions this session. To leave them out every time, turn them off in <link>Settings</link>.',
            { link: <Link to="/settings#practice" /> },
          )}
        </p>
      )}
    </>
  );
}

function Summary({ log, base, backTo, onAgain, onMissed }) {
  const { items: records } = useProgress();
  const nextDue = Math.min(...log.map((l) => records[l.item.id]?.due ?? Infinity));
  const first = log.slice(0, base);
  const retries = log.slice(base);
  const right = first.filter((l) => l.correct).length;
  const fixed = retries.filter((l) => l.correct).length;
  const missed = [...new Map(log.filter((l) => !l.correct).map((l) => [l.item.id, l.item])).values()];
  const cell = (l, i) => (
    <li key={i} className={`graded__cell ${l.correct ? 'is-right' : 'is-wrong'}`}>
      <span lang="ko">{l.item.hangul}</span>
      <span className="sr-only">{l.correct ? t('right') : t('missed')}</span>
    </li>
  );
  return (
    <div className="session session--done">
      <main className="summary" id="main">
        <h1>{t('{right} of {total} right first time', { right, total: base })}</h1>
        {retries.length > 0 && (
          <p className="summary__fixed">
            {fixed === retries.length
              ? tn(
                  fixed,
                  'You fixed the one you missed on the second try.',
                  'You fixed all {n} you missed on the second try.',
                )
              : fixed === 0
                ? t('The second tries didn’t stick yet. They come back first next time.')
                : t('You fixed {fixed} of {total} on the second try.', { fixed, total: retries.length })}
          </p>
        )}
        <p className="hint">
          {t('Each square is one answer, in order.')}
          {retries.length > 0 && ` ${t('Squares after the line are second tries.')}`}
        </p>
        <ol className="graded">
          {first.map(cell)}
          {retries.length > 0 && <li className="graded__rule" aria-hidden="true" />}
          {retries.map((l, i) => cell(l, base + i))}
        </ol>
        {missed.length > 0 ? (
          <>
            <h2>{t('Worth another look')}</h2>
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
            <p className="hint">{t('These come back in Review in about 10 minutes.')}</p>
          </>
        ) : (
          <p>
            {t('No misses. The first of these comes back for review in about {time}.', {
              time: untilText(nextDue - Date.now()),
            })}
          </p>
        )}
        <div className="row">
          {onMissed && (
            <button type="button" className="btn btn--primary btn--large" onClick={onMissed}>
              {t('Practise the {n} missed', { n: missed.length })}
            </button>
          )}
          <button
            type="button"
            className={`btn btn--large ${onMissed ? 'btn--quiet' : 'btn--primary'}`}
            onClick={onAgain}
          >
            {t('Practise again')}
          </button>
          <Link to={backTo} className="btn btn--quiet btn--large">
            {t('Done')}
          </Link>
        </div>
      </main>
    </div>
  );
}
