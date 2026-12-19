// Speed-reading drills (tongue twisters) and the homework.
import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { MicIcon, PlayIcon, StopIcon } from '../components/Icons.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { letterNoun } from '../data/lessons.js';
import { Say, useSilent } from '../components/SayButton.jsx';
import { normalizeHangul } from '../lib/match.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { RECOGNITION_ERRORS, recognitionSupported, useRecognizer } from '../speech/useRecognizer.js';
import { recordingSupported } from '../speech/useRecorder.js';
import { useProgress } from '../state/ProgressContext.jsx';

// gap: pause after each spoken item. pace: time per syllable when there's no voice and the cells only light up.
const SPEEDS = [
  { id: 'slow', label: 'Slow', gap: 700, pace: 900 },
  { id: 'normal', label: 'Normal', gap: 350, pace: 600 },
  { id: 'fast', label: 'Fast', gap: 80, pace: 350 },
];

/** Mark which drill items appear, in order, in what was heard. */
function matchSequence(items, transcript) {
  let rest = normalizeHangul(transcript);
  return items.map((it) => {
    const at = rest.indexOf(it);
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
          <span
            key={i}
            className={`drill__item${i === active ? ' is-active' : ''}${heard ? (heard.marks[i] ? ' is-heard' : ' is-missed') : ''}`}
          >
            {/* One syllable per cell, as on manuscript paper. */}
            {[...it].map((syllable, j) => (
              <span key={j} className="drill__cell">
                {syllable}
              </span>
            ))}
          </span>
        ))}
      </p>

      <div className="drill__controls">
        {playing ? (
          <button type="button" className="btn btn--quiet" onClick={halt}>
            <StopIcon /> Stop
          </button>
        ) : (
          <button type="button" className="btn btn--quiet" onClick={play}>
            <PlayIcon /> {silent ? 'Pace me' : 'Listen'}
          </button>
        )}
        {rec.supported &&
          (rec.listening ? (
            <button type="button" className="btn btn--live" onClick={rec.stop}>
              <StopIcon /> I’m done
            </button>
          ) : (
            <button type="button" className="btn btn--quiet" onClick={readAlong}>
              <MicIcon /> Read it aloud
            </button>
          ))}
        <button type="button" className="link-btn drill__timer" onClick={toggleTimer} aria-live="polite">
          {timer.start ? 'Stop timer' : 'Time my reading'}
        </button>
      </div>

      <div className="drill__out" role="status" aria-live="polite">
        {rec.listening && (
          <p>
            <strong>Listening…</strong> read the whole line, then tap “I’m done”.
            {rec.interim && <span lang="ko"> “{rec.interim}”</span>}
          </p>
        )}
        {!rec.listening && heard && (
          <p>
            Heard {matched} of {drill.items.length} in order.{' '}
            {matched === drill.items.length
              ? 'Clean read.'
              : 'Red cells with a dashed border were missed or misheard; listen and try again.'}
          </p>
        )}
        {!rec.listening && rec.error && <p className="speak__err">{RECOGNITION_ERRORS[rec.error] ?? rec.error}</p>}
        {!timer.start && timer.ms > 0 && (
          <p>
            {(timer.ms / 1000).toFixed(1)} s
            {timer.best && timer.best < timer.ms ? `, best ${(timer.best / 1000).toFixed(1)} s` : ''}.
          </p>
        )}
        {timer.start > 0 && <p>Timer running. Read the line out loud, then stop the timer.</p>}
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
      <h3>Write each of these {goal} times</h3>
      <p className="panel__lead">
        {writeItems.filter((s) => times(s) >= goal).length} of {writeItems.length} done. Write on squared paper, one
        block per square, and tap an item each time you finish a copy. To trace a double consonant on screen, use{' '}
        <Link to="../letters">Letters</Link>.
      </p>
      <ul className="hw-write hw-write--words">
        {writeItems.map((s) => (
          <li key={s}>
            <button
              type="button"
              className="hw-write__cell"
              disabled={times(s) >= goal}
              onClick={() => addWriting(lesson.id, s)}
              aria-label={`${s}: written ${times(s)} of ${goal} times${times(s) >= goal ? ', done' : '. Add one'}`}
            >
              <span className="hw-write__char" lang="ko">
                {s}
              </span>
              <span className="hw-write__ticks" aria-hidden="true">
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

function Homework({ lesson, items }) {
  const { writing, readAloud, markReadAloud, settings } = useProgress();
  // Without a microphone the learner reads aloud on their own and ticks it off themselves.
  const noMic = settings.noMic || !(recognitionSupported || recordingSupported);
  const [current, setCurrent] = useState(null);
  const goal = lesson.homework.writeTimes;
  const doneWriting = lesson.letters.filter((v) => (writing[`${lesson.id}:${v.char}`] ?? 0) >= goal).length;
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
      <h2 id="hw-title">Homework</h2>

      {lesson.homework.writeItems ? <WriteOnPaper lesson={lesson} /> : (
      <div className="panel">
        <h3>
          Write each {letterNoun(lesson)} {goal} times
        </h3>
        <p className="panel__lead">
          {doneWriting} of {lesson.letters.length} done. Open a letter to trace it.
        </p>
        <ul className="hw-write">
          {lesson.letters.map((v) => {
            const n = writing[`${lesson.id}:${v.char}`] ?? 0;
            return (
              <li key={v.char}>
                <Link to={`../letters?v=${encodeURIComponent(v.char)}#write`} className="hw-write__cell" lang="ko">
                  <span className="hw-write__char">{v.char}</span>
                  <span className="hw-write__ticks" aria-label={`${Math.min(n, goal)} of ${goal}`}>
                    {Array.from({ length: goal }, (_, i) => (
                      <span key={i} className={i < n ? 'is-done' : ''} />
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      )}

      <div className="panel">
        <h3>Read these aloud until fluent</h3>
        <p className="panel__lead">
          {noMic
            ? 'Pick a syllable, read it out loud, then tick it off.'
            : 'Pick a syllable and say it. It’s ticked off once you say it right.'}
        </p>
        <div className="chips" role="group" aria-label="Syllables to read">
          {lesson.homework.readAloud.map((s) => (
            <button
              key={s}
              type="button"
              lang="ko"
              className={`chip chip--glyph${current === s ? ' is-on' : ''}${readAloud[`${lesson.id}:${s}`] ? ' is-done' : ''}`}
              onClick={() => setCurrent(s)}
              aria-pressed={current === s}
            >
              {s}
              {readAloud[`${lesson.id}:${s}`] && <span className="sr-only"> (done)</span>}
            </button>
          ))}
        </div>
        {current && (
          <div className="hw-say">
            <p>
              Say <Say text={current} />
            </p>
            {noMic ? (
              <button
                type="button"
                className="btn btn--primary"
                disabled={!!readAloud[`${lesson.id}:${current}`]}
                onClick={() => markReadAloud(lesson.id, current)}
              >
                {readAloud[`${lesson.id}:${current}`] ? 'Ticked off' : 'I read it aloud'}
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
      <h2>Speed reading drills</h2>
      <div className="drills__intro">
        <p className="lead">
          {silent ? (
            <>
              Read each line out loud as smoothly as you can. With no Korean voice on this device, “Pace me” lights up
              each word at the speed you pick. <Link to="/settings#voice">Add a voice</Link> to hear the lines.
            </>
          ) : (
            'Listen once, then read each line out loud as smoothly as you can. Time yourself and try to beat it.'
          )}
        </p>
        <div className="drills__speed">
          <span id="speed-label">{silent ? 'Pace' : 'Listening speed'}</span>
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
