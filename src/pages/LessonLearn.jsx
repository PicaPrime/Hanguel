// Short, one-idea-per-page walk through the handout's teaching sections.
import { useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import PracticeSquare from '../components/PracticeSquare.jsx';
import { Say, SayButton, useSilent } from '../components/SayButton.jsx';
import StrokeOrder from '../components/StrokeOrder.jsx';
import { withIeung } from '../lib/hangul.js';

export default function LessonLearn() {
  const { lesson } = useOutletContext();
  const steps = lesson.id === '1' ? lessonOneSteps : lessonTwoSteps;
  const [params, setParams] = useSearchParams();
  const index = Math.min(Math.max(Number(params.get('step') ?? 1), 1), steps.length) - 1;
  const step = steps[index];
  const go = (n) => setParams({ step: String(n + 1) }, { preventScrollReset: false });

  return (
    <div className="learn">
      <ol className="steps" aria-label="Steps">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              className={`steps__dot${i === index ? ' is-current' : ''}${i < index ? ' is-done' : ''}`}
              onClick={() => go(i)}
              aria-current={i === index ? 'step' : undefined}
            >
              <span className="sr-only">Step {i + 1}: </span>
              <span className="steps__label">{s.short}</span>
            </button>
          </li>
        ))}
      </ol>

      <article className="learn__card" aria-labelledby="step-title">
        <h2 id="step-title">{step.title}</h2>
        <step.Body lesson={lesson} />
      </article>

      <div className="learn__nav">
        <button type="button" className="btn btn--quiet" onClick={() => go(index - 1)} disabled={index === 0}>
          Back
        </button>
        <span className="learn__count">
          {index + 1} of {steps.length}
        </span>
        {index < steps.length - 1 ? (
          <button type="button" className="btn btn--primary" onClick={() => go(index + 1)}>
            Next
          </button>
        ) : (
          <Link to="../letters" className="btn btn--primary">
            Go to the letters
          </Link>
        )}
      </div>
    </div>
  );
}

/* ---------- Lesson 1 ---------- */

function Intro() {
  const silent = useSilent();
  return (
    <div className="prose">
      <p className="hint">
        {silent
          ? 'Tap any blue Korean word on these pages to see how it sounds in English letters.'
          : 'Tap any blue Korean word on these pages to hear it.'}
      </p>
      <p>
        The Korean alphabet is called <Say text="한글">한글</Say> (Hangeul). King Sejong the Great (
        <Say text="세종대왕">세종대왕</Say>) and a group of scholars created it in 1443–1444, during the Joseon Dynasty,
        so that ordinary people could learn to read and write.
      </p>
      <p>
        Its first name was <Say text="훈민정음">훈민정음</Say> (Hunminjeongeum): “the proper sounds for the instruction
        of the people”.
      </p>
      <p>
        Hangeul is phonetic: words are written the way they sound. It is also nicknamed <Say text="아침글">아침글</Say>{' '}
        (Achimgeul), “morning letters”, because a keen learner can pick up the basics in a single morning.
      </p>
    </div>
  );
}

const CJI = [
  {
    sign: '·',
    ko: '천',
    name: 'Cheon',
    meaning: 'sky, heaven',
    role: 'Written today as a short stroke, as in ㅏ and ㅗ',
  },
  { sign: 'ㅡ', ko: '지', name: 'Ji', meaning: 'land, earth', role: 'The base of the horizontal vowels' },
  { sign: 'ㅣ', ko: '인', name: 'In', meaning: 'human being', role: 'The base of the vertical vowels' },
];

const BUILDS = [
  { vowel: 'ㅏ', parts: 'ㅣ + ·', how: 'a person with the sky on the right' },
  { vowel: 'ㅓ', parts: '· + ㅣ', how: 'the sky on the left' },
  { vowel: 'ㅗ', parts: '· + ㅡ', how: 'the sky above the earth' },
  { vowel: 'ㅜ', parts: 'ㅡ + ·', how: 'the sky below the earth' },
];

function CheonJiIn() {
  const [pick, setPick] = useState(0);
  const b = BUILDS[pick];
  return (
    <div className="prose">
      <p>
        Every vowel is built from three strokes that stand for the three elements of the universe in traditional Korean
        philosophy, <Say text="천지인">천지인</Say> (Cheon-Ji-In).
      </p>
      <table className="table table--stack">
        <thead>
          <tr>
            <th scope="col">Stroke</th>
            <th scope="col">Name</th>
            <th scope="col">Stands for</th>
            <th scope="col">Role in vowels</th>
          </tr>
        </thead>
        <tbody>
          {CJI.map((r) => (
            <tr key={r.ko}>
              <td className="table__glyph" lang="ko">
                {r.sign}
              </td>
              <td data-label="Name">
                <span lang="ko">{r.ko}</span> ({r.name})
              </td>
              <td data-label="Stands for">{r.meaning}</td>
              <td data-label="Role in vowels">{r.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Pick a vowel to see how it is put together:</p>
      <div className="chips" role="group" aria-label="Vowels">
        {BUILDS.map((x, i) => (
          <button
            key={x.vowel}
            type="button"
            className={`chip chip--glyph${i === pick ? ' is-on' : ''}`}
            onClick={() => setPick(i)}
            aria-pressed={i === pick}
            lang="ko"
          >
            {x.vowel}
          </button>
        ))}
      </div>
      <div className="build-explain">
        <PracticeSquare size="md">
          <StrokeOrder vowel={b.vowel} />
        </PracticeSquare>
        <p>
          <span>
            <strong lang="ko">{b.vowel}</strong> = <span lang="ko">{b.parts}</span>: {b.how}.
          </span>
          <SayButton text={withIeung(b.vowel)} size="sm" />
        </p>
      </div>
    </div>
  );
}

function FortyLetters() {
  const groups = [
    { label: 'Basic vowels', count: 10, tone: 'ink', lesson: 'Lesson 1' },
    { label: 'Compound vowels', count: 11, tone: 'blue', lesson: 'Lesson 2' },
    { label: 'Basic consonants', count: 14, tone: 'grid' },
    { label: 'Double consonants', count: 5, tone: 'grid' },
  ];
  return (
    <div className="prose">
      <p>
        Hangeul has <strong>40 letters</strong>: 21 vowels and 19 consonants. Every letter is written from left to right
        and from top to bottom, and a complete syllable block always has a consonant and a vowel together.
      </p>
      <div className="forty" role="list">
        {groups.map((g) => (
          <div key={g.label} className="forty__group" role="listitem">
            <div className="forty__cells" aria-hidden="true">
              {Array.from({ length: g.count }, (_, i) => (
                <span key={i} className={`forty__cell forty__cell--${g.tone}`} />
              ))}
            </div>
            <p>
              <strong>{g.count}</strong> {g.label.toLowerCase()}
              {g.lesson && <span className="forty__tag"> ({g.lesson})</span>}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Rules() {
  const vertical = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅣ'];
  const horizontal = ['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'];
  return (
    <div className="prose">
      <ol className="rules">
        <li>
          <strong>Stroke order.</strong> Write every stroke from top to bottom and from left to right.
        </li>
        <li>
          <strong>The silent ㅇ.</strong> A vowel can’t stand alone as a syllable. When a syllable starts with a vowel
          sound, write the consonant <span lang="ko">ㅇ</span> (ieung) first. At the start of a syllable, ㅇ makes no
          sound.
        </li>
      </ol>
      <div className="placement">
        <div>
          <h3>Vertical vowels: ㅇ on the left</h3>
          <PracticeSquare size="md">
            <StrokeOrder vowel="ㅏ" withIeung />
          </PracticeSquare>
          <p className="syllables" lang="ko">
            {vertical.map((v) => (
              <Say key={v} text={withIeung(v)} />
            ))}
          </p>
        </div>
        <div>
          <h3>Horizontal vowels: ㅇ on top</h3>
          <PracticeSquare size="md">
            <StrokeOrder vowel="ㅗ" withIeung />
          </PracticeSquare>
          <p className="syllables" lang="ko">
            {horizontal.map((v) => (
              <Say key={v} text={withIeung(v)} />
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}

function Goals({ lesson }) {
  return (
    <div className="prose">
      <p>By the end of this lesson you should be able to:</p>
      <ul className="goals">
        {lesson.goals.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <p>The sections follow the tabs above, left to right:</p>
      <ul className="next-links">
        <li>
          <Link to="../letters">Letters</Link>: hear, see the mouth shape, trace and say each vowel.
        </li>
        <li>
          <Link to="../words">Words</Link>: flip cards for the reading words.
        </li>
        <li>
          <Link to="../build">Build a syllable</Link>: put ㅇ and a vowel together. Optional.
        </li>
        <li>
          <Link to="../drills">Drills &amp; homework</Link>: the handout’s reading drills and class homework. Optional.
        </li>
        <li>
          <Link to="../practice">Practise</Link>: a short checked session with text and voice.
        </li>
      </ul>
    </div>
  );
}

const lessonOneSteps = [
  { short: 'Hangeul', title: 'What Hangeul is', Body: Intro },
  { short: '천지인', title: 'Three strokes behind every vowel', Body: CheonJiIn },
  { short: '40 letters', title: 'Forty letters in all', Body: FortyLetters },
  { short: 'Rules', title: 'Two rules for writing syllables', Body: Rules },
  { short: 'Goals', title: 'What you’ll be able to do', Body: Goals },
];

/* ---------- Lesson 2 ---------- */

function Combine({ lesson }) {
  return (
    <div className="prose">
      <p>
        Joining two basic vowels gives the <strong>11 compound vowels</strong> (<Say text="이중모음">이중모음</Say>).
        Read the formula, then tap the syllable to hear it.
      </p>
      <table className="table table--stack">
        <thead>
          <tr>
            <th scope="col">Vowel</th>
            <th scope="col">Made from</th>
            <th scope="col">Sound</th>
            <th scope="col">With ㅇ</th>
          </tr>
        </thead>
        <tbody>
          {lesson.vowels.map((v) => (
            <tr key={v.char}>
              <td className="table__glyph" lang="ko">
                {v.char}
              </td>
              <td lang="ko" data-label="Made from">
                {v.parts.join(' + ')}
              </td>
              <td data-label="Sound">
                [{v.roman}] {v.guide}
              </td>
              <td data-label="With ㅇ">
                <Say text={withIeung(v.char)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Placement() {
  return (
    <div className="prose">
      <p>
        ㅐ ㅔ ㅒ ㅖ are vertical, so ㅇ goes on the left, as before. When a compound vowel has both a horizontal and a
        vertical stroke, put ㅇ <strong>directly above the horizontal stroke</strong>.
      </p>
      <div className="placement">
        <div>
          <h3>Vertical: ㅇ on the left</h3>
          <PracticeSquare size="md">
            <StrokeOrder vowel="ㅐ" withIeung />
          </PracticeSquare>
          <p className="syllables" lang="ko">
            {['ㅐ', 'ㅔ', 'ㅒ', 'ㅖ'].map((v) => (
              <Say key={v} text={withIeung(v)} />
            ))}
          </p>
        </div>
        <div>
          <h3>Mixed: ㅇ above the horizontal stroke</h3>
          <PracticeSquare size="md">
            <StrokeOrder vowel="ㅘ" withIeung />
          </PracticeSquare>
          <p className="syllables" lang="ko">
            {['ㅘ', 'ㅙ', 'ㅚ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅢ'].map((v) => (
              <Say key={v} text={withIeung(v)} />
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}

function Caution() {
  const pairs = [
    { right: 'ㅘ', order: 'ㅗ, then ㅏ' },
    { right: 'ㅝ', order: 'ㅜ, then ㅓ' },
    { right: 'ㅟ', order: 'ㅜ, then ㅣ' },
    { right: 'ㅢ', order: 'ㅡ, then ㅣ' },
  ];
  return (
    <div className="prose">
      <p>
        Always write the horizontal part first and the vertical part second, joined into one shape. Writing the parts
        the other way round, or apart, makes a different (or no) letter. Tap a square to watch it being written.
      </p>
      <div className="caution">
        {pairs.map((p) => (
          <figure key={p.right} className="caution__item">
            <PracticeSquare size="sm">
              <StrokeOrder vowel={p.right} autoPlay={false} />
            </PracticeSquare>
            <figcaption lang="ko">
              <strong>{p.right}</strong> = {p.order}
            </figcaption>
          </figure>
        ))}
      </div>
      <h3>Joined, or written apart</h3>
      <div className="apart">
        <p className="apart__item">
          <span className="apart__glyph" lang="ko">
            와
          </span>
          <span>One block, read [wa].</span>
        </p>
        <p className="apart__item is-wrong">
          <del className="apart__glyph" lang="ko">
            오아
          </del>
          <span>Written apart, it becomes two blocks, read [o-a].</span>
        </p>
      </div>
    </div>
  );
}

const lessonTwoSteps = [
  { short: 'Combine', title: 'Two vowels make one', Body: Combine },
  { short: 'Where ㅇ goes', title: 'Where the silent ㅇ goes', Body: Placement },
  { short: 'Order', title: 'Write the parts in order', Body: Caution },
  { short: 'Goals', title: 'What you’ll be able to do', Body: Goals },
];
