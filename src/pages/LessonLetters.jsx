import { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight } from '../components/Icons.jsx';
import MouthShape from '../components/MouthShape.jsx';
import PracticeSquare from '../components/PracticeSquare.jsx';
import { ProgressLegend } from '../components/ProgressSquares.jsx';
import { SayPair } from '../components/SayButton.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import StrokeOrder from '../components/StrokeOrder.jsx';
import WritingPad from '../components/WritingPad.jsx';
import { vowelOrientation, withIeung } from '../lib/hangul.js';
import { stage } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';

const PLACEMENT = {
  vertical: 'Vertical vowel: ㅇ goes on the left.',
  horizontal: 'Horizontal vowel: ㅇ goes on top.',
  mixed: 'Mixed vowel: ㅇ goes directly above the horizontal stroke.',
};

export default function LessonLetters() {
  const { lesson, items } = useOutletContext();
  const { items: records, writing, addWriting, record } = useProgress();
  const [params, setParams] = useSearchParams();
  const vowels = lesson.vowels;
  const index = Math.max(
    0,
    vowels.findIndex((v) => v.char === params.get('v')),
  );
  const v = vowels[index];
  const item = items.find((i) => i.kind === 'vowel' && i.hangul === v.char);
  const [withO, setWithO] = useState(false);
  const syllable = withIeung(v.char);
  const orientation = vowelOrientation(v.char);
  const written = writing[`${lesson.id}:${v.char}`] ?? 0;

  const select = (i) => setParams({ v: vowels[(i + vowels.length) % vowels.length].char }, { replace: true });

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, canvas, [role="tablist"]')) return;
      if (e.key === 'ArrowRight') select(index + 1);
      if (e.key === 'ArrowLeft') select(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="letters">
      <div
        className="letter-picker"
        role="tablist"
        aria-label="Vowels"
        onKeyDown={(e) => {
          // Arrow keys move between letters and take the focus with them, as in any tab list.
          const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: vowels.length - 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          const n = (to + vowels.length) % vowels.length;
          select(n);
          e.currentTarget.children[n]?.focus();
        }}
      >
        {vowels.map((x, i) => {
          const st = stage(records[items.find((it) => it.kind === 'vowel' && it.hangul === x.char)?.id]);
          return (
            <button
              key={x.char}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls="letter-panel"
              tabIndex={i === index ? 0 : -1}
              className={`letter-picker__key letter-picker__key--${st}${i === index ? ' is-on' : ''}`}
              onClick={() => select(i)}
              lang="ko"
            >
              {x.char}
              <span className="letter-picker__rom">{x.roman}</span>
              <span className="sr-only">, {st === 'new' ? 'not started' : st}</span>
            </button>
          );
        })}
      </div>
      <ProgressLegend />

      <section className="letter" id="letter-panel" role="tabpanel" aria-labelledby="letter-title">
        <div className="letter__visual">
          <PracticeSquare size="xl">
            <StrokeOrder vowel={v.char} withIeung={withO} />
          </PracticeSquare>
          <label className="toggle">
            <input type="checkbox" checked={withO} onChange={(e) => setWithO(e.target.checked)} /> Show with the silent
            ㅇ
          </label>
        </div>

        <div className="letter__info">
          <h2 id="letter-title" className="letter__title">
            <span lang="ko">{v.char}</span>
            <span className="letter__rom">[{v.roman}]</span>
          </h2>
          <div className="letter__sound">
            <SayPair text={syllable} size="lg" />
            <p>
              Sounds like <strong>{v.guide}</strong>
              <span className="letter__ipa"> (phonetic symbol [{v.ipa}])</span>
            </p>
          </div>
          <MouthShape mouth={v.mouth} />
          <p className="letter__tip">{v.tip}</p>
          <p className="letter__place">
            {PLACEMENT[orientation]} With ㅇ: <strong lang="ko">{syllable}</strong>
            {v.parts && (
              <>
                . Made from <span lang="ko">{v.parts.join(' + ')}</span>.
              </>
            )}
          </p>
          <div className="letter__nav">
            <button type="button" className="btn btn--quiet" onClick={() => select(index - 1)}>
              <ChevronLeft /> Previous
            </button>
            <button type="button" className="btn btn--quiet" onClick={() => select(index + 1)}>
              Next <ChevronRight />
            </button>
          </div>
        </div>
      </section>

      <div className="letter__practice">
        <section aria-labelledby="say-title" className="panel">
          <h3 id="say-title">Say it</h3>
          <p className="panel__lead">
            Say <strong lang="ko">{syllable}</strong> out loud. Single syllables are hard for speech engines, so if it
            mishears you, compare with your own recording.
          </p>
          <SpeakCheck key={v.char} item={item} onDone={(r) => r.correct && record(item.id, true, { soft: true })} />
        </section>

        <section aria-labelledby="write-title" className="panel" id="write">
          <h3 id="write-title">Write it</h3>
          <p className="panel__lead">Trace it {lesson.homework.writeTimes} times, following the numbered strokes.</p>
          <WritingPad
            vowel={v.char}
            withIeung={withO}
            count={written}
            goal={lesson.homework.writeTimes}
            onWritten={() => addWriting(lesson.id, v.char)}
          />
        </section>
      </div>
    </div>
  );
}
