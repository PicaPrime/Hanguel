// Speed-reading drills (tongue twisters) and the homework.
import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { MicIcon, PlayIcon, StopIcon } from '../components/Icons.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { itemSay, letterNoun } from '../data/lessons.js';
import { Say, SayBlock, useSayPick, useSilent } from '../components/SayButton.jsx';
import { num, t, tx } from '../i18n/index.js';
import { soundAlike } from '../lib/hangul.js';
import { normalizeHangul } from '../lib/match.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { RECOGNITION_ERRORS, recognitionSupported, useRecognizer } from '../speech/useRecognizer.js';
import { recordingSupported } from '../speech/useRecorder.js';
import { useProgress } from '../state/ProgressContext.jsx';

// gap: pause after each spoken item. pace: time per syllable when there's no voice and the cells only light up.
const SPEEDS = [
  { id: 'slow', label: t('Slow'), gap: 700, pace: 900 },
  { id: 'normal', label: t('Normal'), gap: 350, pace: 600 },
  { id: 'fast', label: t('Fast'), gap: 80, pace: 350 },
];

const seconds = (ms) => num((ms / 1000).toFixed(1));

/** Mark which drill items appear, in order, in what was heard. */
function matchSequence(items, transcript) {
  // 애 and 에 sound the same, so the recogniser may write either.
  let rest = soundAlike(normalizeHangul(transcript));
  return items.map((it) => {
    const at = rest.indexOf(soundAlike(it));
    if (at < 0) return false;
    rest = rest.slice(at + it.length);
    return true;
  });
}

function Drill({ drill, speed }) {
  const { speak, stop } = useSpeech();
  const silent = useSilent();
  const { settings } = useProgress();
  const rec = useRecognizer({ onDevice: settings.onDevice, maxSeconds: 15 });
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(null);
  const [timer, setTimer] = useState({ start: 0, ms: 0, best: 0 });
  const cancel = useRef(false);

  useEffect(
    () => () => {
      cancel.current = true;
      stop();
    },
    [stop],
  );

  const play = async () => {
    cancel.current = false;
    setPlaying(true);
    const { gap, pace } = SPEEDS.find((s) => s.id === speed);
    for (let i = 0; i < drill.items.length && !cancel.current; i++) {
      setActive(i);
      // With no Korean voice the cells only light up, at a reading pace, so nothing pretends to play.
      if (silent) await new Promise((r) => setTimeout(r, pace * [...drill.items[i]].length));
      else {
        await speak(drill.items[i], { slow: speed === 'slow' });
        await new Promise((r) => setTimeout(r, gap));
      }
    }
    setActive(-1);
    setPlaying(false);
  };
  const halt = () => {
    cancel.current = true;
    stop();
    setActive(-1);
    setPlaying(false);
  };

  // Tapping one item plays just that one.
  const sayItem = async (i) => {
    halt();
    setActive(i);
    await speak(drill.items[i], { slow: speed === 'slow' });
    setActive((a) => (a === i ? -1 : a));
  };

  const readAlong = async () => {
    setHeard(null);
    const alts = await rec.listen({ continuous: true });
    if (alts.length) setHeard({ text: alts[0], marks: matchSequence(drill.items, alts[0]) });
  };

  const toggleTimer = () => {
    if (!timer.start) {
      setTimer((t) => ({ ...t, start: performance.now(), ms: 0 }));
      return;
    }
    const ms = performance.now() - timer.start;
    setTimer((t) => ({ start: 0, ms, best: t.best ? Math.min(t.best, ms) : ms }));
  };

  const matched = heard?.marks.filter(Boolean).length ?? 0;

  return (
    <section className="drill panel" aria-labelledby={`drill-${drill.id}`}>
      <div className="drill__head">
        <h3 id={`drill-${drill.id}`}>{drill.title}</h3>
        <span className="drill__note">{drill.note}</span>
      </div>
      <p className="drill__line" lang="ko">
        {drill.items.map((it, i) => (
          <SayBlock
            key={i}
            text={it}
            onSay={() => sayItem(i)}
            // The microphone would hear it too.
            disabled={rec.listening}
            className={`drill__item${i === active ? ' is-active' : ''}${heard ? (heard.marks[i] ? ' is-heard' : ' is-missed') : ''}`}
          >
            {/* One syllable per cell, as on manuscript paper. */}
            {[...it].map((syllable, j) => (
              <span key={j} className="drill__cell">
                {syllable}
              </span>
            ))}
          </SayBlock>
        ))}
      </p>

      <div className="drill__controls">
        {playing ? (
          <button type="button" className="btn btn--quiet" onClick={halt}>
            <StopIcon /> {t('Stop')}
          </button>
        ) : (
          <button type="button" className="btn btn--quiet" onClick={play}>
            <PlayIcon /> {silent ? t('Pace me') : t('Listen')}
          </button>
        )}
        {rec.supported &&
          (rec.listening ? (
            <button type="button" className="btn btn--live" onClick={rec.stop}>
              <StopIcon /> {t('I’m done')}
            </button>
          ) : (
            <button type="button" className="btn btn--quiet" onClick={readAlong}>
              <MicIcon /> {t('Read it aloud')}
            </button>
          ))}
        <button type="button" className="link-btn drill__timer" onClick={toggleTimer} aria-live="polite">
          {timer.start ? t('Stop timer') : t('Time my reading')}
        </button>
      </div>

      <div className="drill__out" role="status" aria-live="polite">
        {rec.listening && (
          <p>
            {tx('<strong>Listening…</strong> read the whole line, then tap “I’m done”.', { strong: <strong /> })}
            {rec.interim && <span lang="ko"> “{rec.interim}”</span>}
          </p>
        )}
        {!rec.listening && heard && (
          <p>
            {t('Heard {matched} of {total} in order.', { matched, total: drill.items.length })}{' '}
            {matched === drill.items.length
              ? t('Clean read.')
              : t('Red cells with a dashed border were missed or misheard; listen and try again.')}
          </p>
        )}
        {!rec.listening && rec.error && <p className="speak__err">{RECOGNITION_ERRORS[rec.error] ?? rec.error}</p>}
        {!timer.start && timer.ms > 0 && (
          <p>
            {timer.best && timer.best < timer.ms
              ? t('{time} s, best {best} s.', { time: seconds(timer.ms), best: seconds(timer.best) })
              : t('{time} s.', { time: seconds(timer.ms) })}
          </p>
        )}
        {timer.start > 0 && <p>{t('Timer running. Read the line out loud, then stop the timer.')}</p>}
      </div>
    </section>
  );
}

/** Blocks and words to write on paper, ticked off one copy at a time. */
function WriteOnPaper({ lesson }) {
  const { writing, addWriting } = useProgress();
  const { writeItems, writeTimes: goal } = lesson.homework;
  const times = (s) => Math.min(writing[`${lesson.id}:${s}`] ?? 0, goal);
  return (
    <div className="panel">
      <h3>{t('Write each of these {goal} times', { goal })}</h3>
      <p className="panel__lead">
        {t('{done} of {total} done.', {
          done: writeItems.filter((s) => times(s) >= goal).length,
          total: writeItems.length,
        })}{' '}
        {tx(
          'Write on squared paper, one block per square, and tap an item each time you finish a copy. To watch and trace a letter on screen, use <link>Learn writing</link>.',
          { link: <Link to="/write" /> },
        )}
      </p>
      <ul className="hw-letters hw-write--words">
        {writeItems.map((s) => (
          <li key={s}>
            <button
              type="button"
              className="hw-letters__cell hw-write__cell"
              disabled={times(s) >= goal}
              onClick={() => addWriting(lesson.id, s)}
              aria-label={
                times(s) >= goal
                  ? t('{item}: written {done} of {goal} times, done', { item: s, done: times(s), goal })
                  : t('{item}: written {done} of {goal} times. Add one', { item: s, done: times(s), goal })
              }
            >
              <span className="hw-write__char" lang="ko">
                {s}
              </span>
              <span className="hw-letters__ticks" aria-hidden="true">
                {Array.from({ length: goal }, (_, i) => (
                  <span key={i} className={i < times(s) ? 'is-done' : ''} />
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Say every letter of the lesson out loud, several times each. */
function SayEach({ lesson, items, noMic }) {
  const { saying, addSaying } = useProgress();
  const silent = useSilent();
  const say = useSayPick();
  const [current, setCurrent] = useState(null);
  const goal = lesson.homework.sayTimes;
  const letters = items.filter((i) => i.kind !== 'word');
  const timesSaid = (item) => Math.min(saying[`${lesson.id}:${item.hangul}`] ?? 0, goal);
  const left = letters.filter((i) => timesSaid(i) < goal);
  const item = letters.find((i) => i.hangul === current);
  // The next unfinished letter after this one, going round to the start.
  const next = item && (left.find((i) => letters.indexOf(i) > letters.indexOf(item)) ?? left[0]);

  const pick = (i) => {
    setCurrent(i.hangul);
    if (itemSay(i)) say(i.syllable); // the silent ㅇ stays silent; as a final it's heard
  };
  const count = () => addSaying(lesson.id, current);

  return (
    <div className="panel">
      <h3>{t('Say each {letter} {goal} times', { letter: letterNoun(lesson), goal })}</h3>
      <p className="panel__lead">
        {t('{done} of {total} done.', { done: letters.length - left.length, total: letters.length })}{' '}
        {silent ? t('Pick a letter, then say it out loud.') : t('Tap a letter to hear it, then say it out loud.')}
      </p>
      <ul className="hw-letters">
        {letters.map((i) => (
          <li key={i.id}>
            <button
              type="button"
              className={`hw-letters__cell${i === item ? ' is-on' : ''}`}
              aria-pressed={i === item}
              onClick={() => pick(i)}
            >
              <span className="hw-letters__char" lang="ko">
                {i.hangul}
              </span>
              <span className="hw-letters__ticks" aria-hidden="true">
                {Array.from({ length: goal }, (_, n) => (
                  <span key={n} className={n < timesSaid(i) ? 'is-done' : ''} />
                ))}
              </span>
              <span className="sr-only">{t(', said {said} of {goal} times', { said: timesSaid(i), goal })}</span>
            </button>
          </li>
        ))}
      </ul>
      {item && (
        <div className="hw-say">
          <p>{tx('Say {say}', { say: <Say text={item.syllable} /> })}</p>
          {noMic ? (
            <button type="button" className="btn btn--primary" onClick={count}>
              {t('I said it')}
            </button>
          ) : (
            <SpeakCheck key={item.id} item={item} compact repeat onDone={(r) => r.correct && count()} />
          )}
          <p className="hw-say__count" aria-live="polite">
            {t('Said {said} of {goal} times', { said: timesSaid(item), goal })}
          </p>
          {timesSaid(item) === goal && next && (
            <button type="button" className="btn btn--quiet" onClick={() => pick(next)}>
              {tx('Next: {word}', { word: <span lang="ko">{next.hangul}</span> })}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Homework({ lesson, items }) {
  const { readAloud, markReadAloud, settings } = useProgress();
  const say = useSayPick();
  // Without a microphone the learner reads aloud on their own and ticks it off themselves.
  const noMic = settings.noMic || !(recognitionSupported || recordingSupported);
  const [current, setCurrent] = useState(null);
  const pseudoItem = (syllable) =>
    items.find((i) => i.syllable === syllable) ?? {
      id: syllable,
      kind: 'word',
      hangul: syllable,
      syllable,
      speech: [],
    };

  return (
    <section className="homework" aria-labelledby="hw-title">
      <h2 id="hw-title">{t('Homework from class')}</h2>

      <SayEach lesson={lesson} items={items} noMic={noMic} />
      {lesson.homework.writeItems && <WriteOnPaper lesson={lesson} />}

      <div className="panel">
        <h3>{t('Read these aloud until fluent')}</h3>
        <p className="panel__lead">
          {noMic
            ? t('Pick a syllable, read it out loud, then tick it off.')
            : t('Pick a syllable and say it. It’s ticked off once you say it right.')}
        </p>
        <div className="chips" role="group" aria-label={t('Syllables to read')}>
          {lesson.homework.readAloud.map((s) => (
            <button
              key={s}
              type="button"
              lang="ko"
              className={`chip chip--glyph${current === s ? ' is-on' : ''}${readAloud[`${lesson.id}:${s}`] ? ' is-done' : ''}`}
              onClick={() => {
                setCurrent(s);
                say(s);
              }}
              aria-pressed={current === s}
            >
              {s}
              {readAloud[`${lesson.id}:${s}`] && <span className="sr-only"> {t('(done)')}</span>}
            </button>
          ))}
        </div>
        {current && (
          <div className="hw-say">
            <p>{tx('Say {say}', { say: <Say text={current} /> })}</p>
            {noMic ? (
              <button
                type="button"
                className="btn btn--primary"
                disabled={!!readAloud[`${lesson.id}:${current}`]}
                onClick={() => markReadAloud(lesson.id, current)}
              >
                {readAloud[`${lesson.id}:${current}`] ? t('Ticked off') : t('I read it aloud')}
              </button>
            ) : (
              <SpeakCheck
                key={current}
                item={pseudoItem(current)}
                compact
                onDone={(r) => r.correct && markReadAloud(lesson.id, current)}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function LessonDrills() {
  const { lesson, items } = useOutletContext();
  const [speed, setSpeed] = useState('normal');
  const silent = useSilent();
  return (
    <div className="drills">
      <h2>{t('Speed reading drills')}</h2>
      <div className="drills__intro">
        <p className="lead">
          {silent ? (
            <>
              {tx(
                'Read each line out loud as smoothly as you can. With no Korean voice on this device, “Pace me” lights up each word at the speed you pick. <link>Add a voice</link> to hear the lines.',
                { link: <Link to="/settings#voice" /> },
              )}
            </>
          ) : (
            t('Listen once, then read each line out loud as smoothly as you can. Time yourself and try to beat it.')
          )}
        </p>
        <div className="drills__speed">
          <span id="speed-label">{silent ? t('Pace') : t('Listening speed')}</span>
          <div className="segmented segmented--small" role="group" aria-labelledby="speed-label">
            {SPEEDS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={speed === s.id ? 'is-on' : ''}
                aria-pressed={speed === s.id}
                onClick={() => setSpeed(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {lesson.drills.map((d) => (
        <Drill key={d.id} drill={d} speed={speed} />
      ))}
      <Homework lesson={lesson} items={items} />
    </div>
  );
}
