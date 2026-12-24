// Short, one-idea-per-page walk through each lesson's ideas.
import { useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import Choices from '../components/Choices.jsx';
import LetterShape from '../components/LetterShape.jsx';
import { Say, SayBlock, SayButton, SayPair, SaySquare, useSayPick, useSilent } from '../components/SayButton.jsx';
import WordBlocks from '../components/WordBlocks.jsx';
import { ALL_ITEMS, BASIC_CONSONANTS, BASIC_VOWELS, CHART_VOWELS, DOUBLE_CONSONANTS, letterSay } from '../data/lessons.js';
import { num, t, tx } from '../i18n/index.js';
import { CHO, compose, decompose, romanize, withIeung } from '../lib/hangul.js';
import { strokeCount } from '../lib/shape.js';

export default function LessonLearn() {
  const { lesson } = useOutletContext();
  const steps = { 1: lessonOneSteps, 2: lessonTwoSteps, 3: lessonThreeSteps, 4: lessonFourSteps, 5: lessonFiveSteps }[lesson.id] ?? lessonTwoSteps;
  const [params, setParams] = useSearchParams();
  const index = Math.min(Math.max(Number(params.get('step') ?? 1), 1), steps.length) - 1;
  const step = steps[index];
  const go = (n) => setParams({ step: String(n + 1) }, { preventScrollReset: false });

  return (
    <div className="learn">
      <ol className="steps" aria-label={t('Steps')}>
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              className={`steps__dot${i === index ? ' is-current' : ''}${i < index ? ' is-done' : ''}`}
              onClick={() => go(i)}
              aria-current={i === index ? 'step' : undefined}
            >
              <span className="sr-only">{t('Step {n}:', { n: i + 1 })} </span>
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
          {t('Back')}
        </button>
        <span className="learn__count">{t('{n} of {total}', { n: index + 1, total: steps.length })}</span>
        {index < steps.length - 1 ? (
          <button type="button" className="btn btn--primary" onClick={() => go(index + 1)}>
            {t('Next')}
          </button>
        ) : (
          <Link to="../letters" className="btn btn--primary">
            {t('Go to the letters')}
          </Link>
        )}
      </div>
    </div>
  );
}

/* ---------- Lesson 1 ---------- */

// The right answer, then two letters that differ from it only in where the short stroke points.
const FIRST_CHECK = ['아', '어', '오'].map((s) => ALL_ITEMS.find((i) => i.kind === 'vowel' && i.syllable === s));

/** The first screen of the course: one letter, its sound, and one easy check. */
function FirstLetter() {
  const silent = useSilent('아');
  const say = useSayPick();
  const [result, setResult] = useState(null);
  const [first] = FIRST_CHECK;
  const answer = (r) => {
    if (result) return;
    setResult(r);
    say(FIRST_CHECK.find((i) => i.id === r.picked).syllable);
  };
  return (
    <div className="prose">
      <div className="first-letter">
        <SaySquare text="아" size="md">
          <LetterShape letter="ㅏ" withIeung />
        </SaySquare>
        <div>
          <p className="first-letter__sound">
            {tx('This says <strong>“ah”</strong>, as in father.', { strong: <strong /> })}
          </p>
          <p>
            {tx('The letter is {vowel}. The circle {ieung} beside it is silent.', {
              vowel: <strong lang="ko">ㅏ</strong>,
              ieung: <span lang="ko">ㅇ</span>,
            })}
          </p>
          {!silent && (
            <p>
              <SayPair text="아" />
            </p>
          )}
        </div>
      </div>

      <h3 id="first-check">{t('Which one of these says “ah”?')}</h3>
      <div role="group" aria-labelledby="first-check">
        <Choices
          q={{ item: first, options: [FIRST_CHECK[1], first, FIRST_CHECK[2]] }}
          result={result}
          onAnswer={answer}
          glyph
          render={(o) => <span lang="ko">{o.syllable}</span>}
          explain={(o) => t('You picked {syllable}, which sounds like [{roman}].', o)}
        />
      </div>
      <div className="first-letter__result" role="status">
        {result?.correct && <p>{t('Yes. You can read your first Korean letter: the short stroke points right.')}</p>}
        {result && !result.correct && <p>{result.detail}</p>}
      </div>
      {result && !result.correct && (
        <button type="button" className="btn btn--quiet" onClick={() => setResult(null)}>
          {t('Try again')}
        </button>
      )}
    </div>
  );
}

/** Background for those who want it: nothing later depends on it. */
function History() {
  return (
    <details className="learn__more">
      <summary>{t('Where Hangeul comes from (optional)')}</summary>
      <p>
        {tx(
          'The Korean alphabet is called {say} (Hangeul). King Sejong the Great ({king}) and a group of scholars created it in 1443–1444, during the Joseon Dynasty, so that ordinary people could learn to read and write.',
          { say: <Say text="한글">한글</Say>, king: <Say text="세종대왕">세종대왕</Say> },
        )}
      </p>
      <p>
        {tx('Its first name was {say} (Hunminjeongeum): “the proper sounds for the instruction of the people”.', {
          say: <Say text="훈민정음">훈민정음</Say>,
        })}
      </p>
      <p>
        {tx(
          'Hangeul is phonetic: words are written the way they sound. It is also nicknamed {say} (Achimgeul), “morning letters”, because a keen learner can pick up the basics in a single morning.',
          { say: <Say text="아침글">아침글</Say> },
        )}
      </p>
    </details>
  );
}

const CJI = [
  {
    sign: '·',
    ko: '천',
    name: t('Cheon'),
    meaning: t('sky, heaven'),
    role: t('Written today as a short stroke, as in ㅏ and ㅗ'),
  },
  { sign: 'ㅡ', ko: '지', name: t('Ji'), meaning: t('land, earth'), role: t('The base of the horizontal vowels') },
  { sign: 'ㅣ', ko: '인', name: t('In'), meaning: t('human being'), role: t('The base of the vertical vowels') },
];

const BUILDS = [
  { vowel: 'ㅏ', parts: 'ㅣ + ·', how: t('a person with the sky on the right') },
  { vowel: 'ㅓ', parts: '· + ㅣ', how: t('the sky on the left') },
  { vowel: 'ㅗ', parts: '· + ㅡ', how: t('the sky above the earth') },
  { vowel: 'ㅜ', parts: 'ㅡ + ·', how: t('the sky below the earth') },
];

function CheonJiIn() {
  const [pick, setPick] = useState(0);
  const say = useSayPick();
  const b = BUILDS[pick];
  return (
    <div className="prose">
      <p>
        {tx(
          'Every vowel is built from three strokes that stand for the three elements of the universe in traditional Korean philosophy, {say} (Cheon-Ji-In).',
          { say: <Say text="천지인">천지인</Say> },
        )}
      </p>
      <table className="table table--stack">
        <thead>
          <tr>
            <th scope="col">{t('Stroke')}</th>
            <th scope="col">{t('Name')}</th>
            <th scope="col">{t('Stands for')}</th>
            <th scope="col">{t('Role in vowels')}</th>
          </tr>
        </thead>
        <tbody>
          {CJI.map((r) => (
            <tr key={r.ko}>
              <td className="table__glyph" lang="ko">
                {r.sign}
              </td>
              <td data-label={t('Name')}>
                <span lang="ko">{r.ko}</span> ({r.name})
              </td>
              <td data-label={t('Stands for')}>{r.meaning}</td>
              <td data-label={t('Role in vowels')}>{r.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{t('Pick a vowel to see how it is put together:')}</p>
      <div className="chips" role="group" aria-label={t('Vowels')}>
        {BUILDS.map((x, i) => (
          <button
            key={x.vowel}
            type="button"
            className={`chip chip--glyph${i === pick ? ' is-on' : ''}`}
            onClick={() => {
              setPick(i);
              say(withIeung(x.vowel));
            }}
            aria-pressed={i === pick}
            lang="ko"
          >
            {x.vowel}
          </button>
        ))}
      </div>
      <div className="build-explain">
        <SaySquare text={withIeung(b.vowel)} size="md">
          <LetterShape letter={b.vowel} />
        </SaySquare>
        <p>
          <span>
            <strong lang="ko">{b.vowel}</strong> = <span lang="ko">{b.parts}</span>: {t('{text}.', { text: b.how })}
          </span>
          <SayButton text={withIeung(b.vowel)} size="sm" />
        </p>
      </div>
    </div>
  );
}

function FortyLetters() {
  const groups = [
    { label: t('Basic vowels'), count: 10, tone: 'ink', lesson: t('Lesson 1') },
    { label: t('Compound vowels'), count: 11, tone: 'blue', lesson: t('Lesson 2') },
    { label: t('Basic consonants'), count: 14, tone: 'grid', lesson: t('Lesson 3') },
    { label: t('Double consonants'), count: 5, tone: 'grid', lesson: t('Lesson 4') },
  ];
  return (
    <div className="prose">
      <p>
        {tx(
          'Hangeul has <strong>40 letters</strong>: 21 vowels and 19 consonants. Every letter is written from left to right and from top to bottom, and a complete syllable block always has a consonant and a vowel together.',
          { strong: <strong /> },
        )}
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
              <strong>{num(g.count)}</strong> {g.label.toLowerCase()}
              {g.lesson && <span className="forty__tag"> ({g.lesson})</span>}
            </p>
          </div>
        ))}
      </div>
      <History />
    </div>
  );
}

function Rules() {
  const silent = useSilent();
  const vertical = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅣ'];
  const horizontal = ['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ'];
  return (
    <div className="prose">
      <p className="hint">
        {silent
          ? t('Tap any blue Korean word on these pages to see how it sounds in English letters.')
          : t('Tap any blue Korean word on these pages to hear it.')}
      </p>
      <ol className="rules">
        <li>
          {tx(
            '<strong>Stroke order.</strong> Write every stroke from top to bottom and from left to right. You can watch each letter being written in <link>Learn writing</link>.',
            { strong: <strong />, link: <Link to="/write" /> },
          )}
        </li>
        <li>
          {tx(
            '<strong>The silent ㅇ.</strong> A vowel can’t stand alone as a syllable. When a syllable starts with a vowel sound, write the consonant {ieung} (ieung) first. At the start of a syllable, ㅇ makes no sound.',
            { strong: <strong />, ieung: <span lang="ko">ㅇ</span> },
          )}
        </li>
      </ol>
      <div className="placement">
        <div>
          <h3>{t('Vertical vowels: ㅇ on the left')}</h3>
          <SaySquare text={withIeung('ㅏ')} size="md">
            <LetterShape letter="ㅏ" withIeung />
          </SaySquare>
          <p className="syllables" lang="ko">
            {vertical.map((v) => (
              <Say key={v} text={withIeung(v)} />
            ))}
          </p>
        </div>
        <div>
          <h3>{t('Horizontal vowels: ㅇ on top')}</h3>
          <SaySquare text={withIeung('ㅗ')} size="md">
            <LetterShape letter="ㅗ" withIeung />
          </SaySquare>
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
  const isCons = lesson.letterKind === 'consonant';
  const isFinal = lesson.letterKind === 'final';
  return (
    <div className="prose">
      <p>{t('By the end of this lesson you should be able to:')}</p>
      <ul className="goals">
        {lesson.goals.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <p>{t('The sections follow the tabs above, left to right:')}</p>
      <ul className="next-links">
        <li>
          <Link to="../letters">{t('Letters')}</Link>:{' '}
          {isFinal
            ? t('hear each final sound and see every letter that makes it.')
            : isCons
              ? t('hear each consonant and its name, see where it’s made and say it.')
              : t('hear, see the mouth shape and say each vowel.')}
        </li>
        <li>{tx('<link>Words</link>: flip cards for the reading words.', { link: <Link to="../words" /> })}</li>
        <li>
          <Link to="../build">{t('Build a syllable')}</Link>:{' '}
          {isFinal
            ? t('put a third letter under a block, and fill in the worksheet. Optional.')
            : isCons
              ? t('put a consonant and a vowel together, and fill in the worksheet. Optional.')
              : t('put ㅇ and a vowel together. Optional.')}
        </li>
        <li>
          {tx('<link>Drills & homework</link>: reading drills and homework. Optional.', {
            link: <Link to="../drills" />,
          })}
        </li>
        <li>
          {tx('<link>Practise</link>: a short checked session with text and voice.', {
            link: <Link to="../practice" />,
          })}
        </li>
      </ul>
    </div>
  );
}

const lessonOneSteps = [
  { short: t('First letter'), title: t('Your first letter'), Body: FirstLetter },
  { short: t('Rules'), title: t('Two rules for writing syllables'), Body: Rules },
  { short: t('Three strokes'), title: t('Three strokes behind every vowel'), Body: CheonJiIn },
  { short: t('40 letters'), title: t('Forty letters in all'), Body: FortyLetters },
  { short: t('Goals'), title: t('What you’ll be able to do'), Body: Goals },
];

/* ---------- Lesson 2 ---------- */

function Combine({ lesson }) {
  return (
    <div className="prose">
      <p>
        {tx(
          'Joining two basic vowels gives the <strong>11 compound vowels</strong> ({say}). Read the formula, then tap the syllable to hear it.',
          { strong: <strong />, say: <Say text="이중모음">이중모음</Say> },
        )}
      </p>
      <table className="table table--stack">
        <thead>
          <tr>
            <th scope="col">{t('Vowel')}</th>
            <th scope="col">{t('Made from')}</th>
            <th scope="col">{t('Sound')}</th>
            <th scope="col">{t('With ㅇ')}</th>
          </tr>
        </thead>
        <tbody>
          {lesson.letters.map((v) => (
            <tr key={v.char}>
              <td className="table__glyph" lang="ko">
                {v.char}
              </td>
              <td lang="ko" data-label={t('Made from')}>
                {v.parts.join(' + ')}
              </td>
              <td data-label={t('Sound')}>
                [{v.roman}] {v.guide}
              </td>
              <td data-label={t('With ㅇ')}>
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
        {tx(
          'ㅐ ㅔ ㅒ ㅖ are vertical, so ㅇ goes on the left, as before. When a compound vowel has both a horizontal and a vertical stroke, put ㅇ <strong>directly above the horizontal stroke</strong>.',
          { strong: <strong /> },
        )}
      </p>
      <div className="placement">
        <div>
          <h3>{t('Vertical: ㅇ on the left')}</h3>
          <SaySquare text={withIeung('ㅐ')} size="md">
            <LetterShape letter="ㅐ" withIeung />
          </SaySquare>
          <p className="syllables" lang="ko">
            {['ㅐ', 'ㅔ', 'ㅒ', 'ㅖ'].map((v) => (
              <Say key={v} text={withIeung(v)} />
            ))}
          </p>
        </div>
        <div>
          <h3>{t('Mixed: ㅇ above the horizontal stroke')}</h3>
          <SaySquare text={withIeung('ㅘ')} size="md">
            <LetterShape letter="ㅘ" withIeung />
          </SaySquare>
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
    { right: 'ㅘ', order: t('ㅗ, then ㅏ') },
    { right: 'ㅝ', order: t('ㅜ, then ㅓ') },
    { right: 'ㅟ', order: t('ㅜ, then ㅣ') },
    { right: 'ㅢ', order: t('ㅡ, then ㅣ') },
  ];
  return (
    <div className="prose">
      <p>
        {tx(
          'Always write the horizontal part first and the vertical part second, joined into one shape. Writing the parts the other way round, or apart, makes a different (or no) letter. You can watch them being written in <link>Learn writing</link>.',
          { link: <Link to="/write?v=ㅘ" /> },
        )}
      </p>
      <div className="caution">
        {pairs.map((p) => (
          <figure key={p.right} className="caution__item">
            <SaySquare text={withIeung(p.right)} size="sm">
              <LetterShape letter={p.right} />
            </SaySquare>
            <figcaption lang="ko">
              <strong>{p.right}</strong> = {p.order}
            </figcaption>
          </figure>
        ))}
      </div>
      <h3>{t('Joined, or written apart')}</h3>
      <div className="apart">
        <p className="apart__item">
          <SayBlock text="와" className="apart__glyph" lang="ko">
            와
          </SayBlock>
          <span>{t('One block, read [wa].')}</span>
        </p>
        <p className="apart__item is-wrong">
          <SayBlock text="오아" className="apart__glyph" lang="ko">
            <del>오아</del>
          </SayBlock>
          <span>{t('Written apart, it becomes two blocks, read [o-a].')}</span>
        </p>
      </div>
    </div>
  );
}

const lessonTwoSteps = [
  { short: t('Combine'), title: t('Two vowels make one'), Body: Combine },
  { short: t('Where ㅇ goes'), title: t('Where the silent ㅇ goes'), Body: Placement },
  { short: t('Order'), title: t('Write the parts in order'), Body: Caution },
  { short: t('Goals'), title: t('What you’ll be able to do'), Body: Goals },
];

/* ---------- Lesson 3 ---------- */

function WarmUp() {
  return (
    <div className="prose">
      <p>
        {t(
          'Before the consonants, read the ten basic vowels from Lesson 1 aloud with the silent ㅇ. Check how wide your mouth opens and when your lips round.',
        )}
      </p>
      <p className="syllables" lang="ko">
        {BASIC_VOWELS.map((v) => (
          <Say key={v.char} text={withIeung(v.char)} />
        ))}
      </p>
      <p>
        {t(
          'Today the silent ㅇ steps aside: a real consonant takes its place at the start of the block, and the vowel stays exactly where it was.',
        )}
      </p>
    </div>
  );
}

// King Sejong's five root shapes, and the letters made from each by adding strokes.
const ROOTS = [
  { root: 'ㄱ', where: t('the back of the tongue touching the soft palate'), family: ['ㄱ', 'ㅋ'] },
  { root: 'ㄴ', where: t('the tongue tip touching the gum ridge'), family: ['ㄴ', 'ㄷ', 'ㅌ', 'ㄹ'] },
  { root: 'ㅁ', where: t('closed lips'), family: ['ㅁ', 'ㅂ', 'ㅍ'] },
  { root: 'ㅅ', where: t('a tooth, with air flowing past it'), family: ['ㅅ', 'ㅈ', 'ㅊ'] },
  { root: 'ㅇ', where: t('an open throat'), family: ['ㅇ', 'ㅎ'] },
];

function RootShapes() {
  const [pick, setPick] = useState(0);
  const say = useSayPick();
  const r = ROOTS[pick];
  return (
    <div className="prose">
      <p>
        {t(
          'King Sejong designed five root consonants to picture the shape of the tongue, lips, teeth or throat as you say them. Adding strokes to a root gives a stronger or breathier sound made in the same place.',
        )}
      </p>
      <div className="chips" role="group" aria-label={t('Root consonants')}>
        {ROOTS.map((x, i) => (
          <button
            key={x.root}
            type="button"
            className={`chip chip--glyph${i === pick ? ' is-on' : ''}`}
            onClick={() => {
              setPick(i);
              say(letterSay(x.root));
            }}
            aria-pressed={i === pick}
            lang="ko"
          >
            {x.root}
          </button>
        ))}
      </div>
      <p>
        {tx('{letter} pictures {where}. Its family:', { letter: <strong lang="ko">{r.root}</strong>, where: r.where })}
      </p>
      <div className="caution">
        {r.family.map((c) => (
          <figure key={c} className="caution__item">
            <SaySquare text={letterSay(c)} size="sm">
              <LetterShape letter={c} />
            </SaySquare>
            <figcaption lang="ko">
              {letterSay(c) ? <Say text={letterSay(c)}>{c}</Say> : c}
            </figcaption>
          </figure>
        ))}
      </div>
      {r.root === 'ㄴ' && <p className="hint">{t('ㄹ is also a tongue-tip sound, but it has its own shape.')}</p>}
    </div>
  );
}

const PAIRS = [
  ['ㄱ', 'ㅋ'],
  ['ㄷ', 'ㅌ'],
  ['ㅂ', 'ㅍ'],
  ['ㅈ', 'ㅊ'],
];

function PuffOfAir() {
  return (
    <div className="prose">
      <p>
        {tx(
          'Four consonants have a partner with one more stroke. The tongue and lips do the same thing; the partner adds a strong puff of air (it is <em>aspirated</em>).',
          { em: <em /> },
        )}
      </p>
      <table className="table table--stack">
        <thead>
          <tr>
            <th scope="col">{t('Plain, soft')}</th>
            <th scope="col">{t('With a puff of air')}</th>
          </tr>
        </thead>
        <tbody>
          {PAIRS.map(([plain, puff]) => (
            <tr key={plain}>
              <td data-label={t('Plain, soft')} lang="ko">
                <span className="table__glyph">{plain}</span> <Say text={compose(plain, 'ㅏ')} />
              </td>
              <td data-label={t('With a puff of air')} lang="ko">
                <span className="table__glyph">{puff}</span> <Say text={compose(puff, 'ㅏ')} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {tx(
          'Try it with a tissue or your hand in front of your mouth: it should barely move for {plain}, and flutter for {breathy}.',
          { plain: <Say text="가" />, breathy: <Say text="카" /> },
        )}
      </p>
    </div>
  );
}

function SnapTogether() {
  const examples = [
    { c: 'ㄱ', v: 'ㅏ', how: t('ㅏ is vertical, so it goes on the right.') },
    { c: 'ㄴ', v: 'ㅗ', how: t('ㅗ is horizontal, so it goes underneath.') },
    { c: 'ㅁ', v: 'ㅜ', how: t('ㅜ is horizontal, so it goes underneath.') },
  ];
  return (
    <div className="prose">
      <p>
        {t(
          'Every syllable starts with a consonant and has a vowel. Like puzzle pieces, they snap together side by side or top to bottom, depending on the vowel.',
        )}
      </p>
      <div className="placement placement--three">
        {examples.map(({ c, v, how }) => {
          const syl = compose(c, v);
          return (
            <div key={syl}>
              <h3 lang="ko">
                {c} + {v} = {syl}
              </h3>
              <SaySquare text={syl} size="md">
                <LetterShape letter={c} withVowel={v} />
              </SaySquare>
              <p>
                <Say text={syl} /> [{romanize(syl)}]. {how}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SyllableChart({ lesson }) {
  return (
    <div className="prose">
      <p>{t('Read across each row until you can recognise every syllable without hesitating. Tap one to hear it.')}</p>
      <div className="chart-wrap">
        <table className="table syl-chart">
          <thead>
            <tr>
              <th scope="col">{t('Consonant')}</th>
              {CHART_VOWELS.map((v) => (
                <th key={v} scope="col" lang="ko">
                  + {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lesson.letters
              .filter((c) => c.char !== 'ㅇ')
              .map((c) => (
                <tr key={c.char}>
                  <th scope="row" lang="ko">
                    {c.char} <span className="syl-chart__rom">({c.sound})</span>
                  </th>
                  {CHART_VOWELS.map((v) => {
                    const syl = compose(c.char, v);
                    return (
                      <td key={v}>
                        <Say text={syl} /> <span className="syl-chart__rom">{romanize(syl)}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const lessonThreeSteps = [
  { short: t('Warm-up'), title: t('Warm up with the ten vowels'), Body: WarmUp },
  { short: t('Shapes'), title: t('Five shapes that picture the mouth'), Body: RootShapes },
  { short: t('Puff of air'), title: t('One more stroke, one more puff of air'), Body: PuffOfAir },
  { short: t('Snap'), title: t('Consonant + vowel: one block'), Body: SnapTogether },
  { short: t('Chart'), title: t('The syllable chart'), Body: SyllableChart },
  { short: t('Goals'), title: t('What you’ll be able to do'), Body: Goals },
];

/* ---------- Lesson 4 ---------- */

const THREE_WAY = [
  ['ㄱ', 'ㄲ', 'ㅋ'],
  ['ㄷ', 'ㄸ', 'ㅌ'],
  ['ㅂ', 'ㅃ', 'ㅍ'],
  ['ㅈ', 'ㅉ', 'ㅊ'],
  ['ㅅ', 'ㅆ', null],
];

function Twins() {
  const cell = (c, label) =>
    c ? (
      <td data-label={label} lang="ko">
        <span className="table__glyph">{c}</span> <Say text={compose(c, 'ㅏ')} />
      </td>
    ) : (
      <td data-label={label}>{t('none')}</td>
    );
  return (
    <div className="prose">
      <p>
        {tx(
          'Five consonants can be written twice, side by side, to make a <strong>double consonant</strong> ({say}). The mouth makes the same shape as for the single letter, but it is held tight and released crisply, with no puff of air.',
          { strong: <strong />, say: <Say text="쌍자음">쌍자음</Say> },
        )}
      </p>
      <table className="table table--stack table--three">
        <thead>
          <tr>
            <th scope="col">{t('Plain, soft')}</th>
            <th scope="col">{t('Double, tight')}</th>
            <th scope="col">{t('With a puff of air')}</th>
          </tr>
        </thead>
        <tbody>
          {THREE_WAY.map(([plain, tight, puff]) => (
            <tr key={plain}>
              {cell(plain, t('Plain, soft'))}
              {cell(tight, t('Double, tight'))}
              {cell(puff, t('With a puff of air'))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {tx(
          'Hold your hand in front of your mouth: you should feel a puff for {breathy}, and nothing at all for {tight}.',
          { breathy: <Say text="카" />, tight: <Say text="까" /> },
        )}
      </p>
    </div>
  );
}

function TwoLayouts() {
  const layouts = [
    {
      title: t('Side by side'),
      show: ['ㄲ', 'ㅏ'],
      rule: t('Tall vowels ㅏ ㅑ ㅓ ㅕ ㅣ: consonant on the left, vowel on the right.'),
      eg: ['가', '까', '나', '따', '미', '빠'],
    },
    {
      title: t('Top to bottom'),
      show: ['ㄲ', 'ㅗ'],
      rule: t('Wide vowels ㅗ ㅛ ㅜ ㅠ ㅡ: consonant on top, vowel underneath.'),
      eg: ['고', '꼬', '구', '뿌', '누', '쓰'],
    },
  ];
  return (
    <div className="prose">
      <p>
        {t(
          'Look at the long stroke of the vowel. It decides the shape of the block, whether the consonant is single or double. Either way, write the consonant first and the vowel second.',
        )}
      </p>
      <div className="placement">
        {layouts.map((l) => (
          <div key={l.title}>
            <h3>{l.title}</h3>
            <SaySquare text={compose(l.show[0], l.show[1])} size="md">
              <LetterShape letter={l.show[0]} withVowel={l.show[1]} />
            </SaySquare>
            <p>{l.rule}</p>
            <p className="syllables" lang="ko">
              {l.eg.map((s) => (
                <Say key={s} text={s} />
              ))}
            </p>
          </div>
        ))}
      </div>
      <p>
        {tx(
          'A block never starts with a bare vowel. If there is no consonant sound, the silent ㅇ fills the place, as in {say}.',
          { say: <Say text="아" /> },
        )}
      </p>
    </div>
  );
}

function SameSize() {
  const blocks = [
    ['ㅇ', 'ㅣ'],
    ['ㄱ', 'ㅏ'],
    ['ㄲ', 'ㅏ'],
    ['ㅃ', 'ㅜ'],
  ];
  return (
    <div className="prose">
      <p>
        {tx(
          'A double consonant counts as <strong>one</strong> consonant. Write the two halves narrower, close together, so the pair fits in the space a single letter would take.',
          { strong: <strong /> },
        )}
      </p>
      <div className="caution">
        {blocks.map(([c, v]) => {
          const syl = compose(c, v);
          return (
            <figure key={syl} className="caution__item">
              <SaySquare text={syl} size="sm">
                <LetterShape letter={c} withVowel={v} showNumbers={false} />
              </SaySquare>
              <figcaption>
                <Say text={syl} />, {t('{n} strokes', { n: strokeCount(c, { withVowel: v }) })}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p>
        {t(
          'Keep every block the same square size, however many strokes are inside. That is what makes Korean handwriting look even.',
        )}
      </p>
      <p className="hint">{t('On a Korean keyboard, hold Shift to get a double consonant: Shift + ㄱ gives ㄲ.')}</p>
    </div>
  );
}

const FORMULA_WORDS = ['나무', '바다', '나비', '모자', '우유', '구두', '어머니', '아빠', '오빠', '꼬리', '쓰기', '찌개'];

function BlocksToWords() {
  const { items } = useOutletContext();
  const [pick, setPick] = useState(FORMULA_WORDS[0]);
  const word = items.find((i) => i.kind === 'word' && i.hangul === pick);
  const blocks = [...pick];
  return (
    <div className="prose">
      <p>
        {t(
          'Reading a word takes two steps: put the letters together into blocks, then read the blocks from left to right. Pick a word to see it built.',
        )}
      </p>
      <div className="chips" role="group" aria-label={t('Words to build')}>
        {FORMULA_WORDS.map((w) => (
          <button
            key={w}
            type="button"
            lang="ko"
            className={`chip chip--glyph${w === pick ? ' is-on' : ''}`}
            aria-pressed={w === pick}
            onClick={() => setPick(w)}
          >
            {w}
          </button>
        ))}
      </div>
      <dl className="formula" aria-live="polite">
        <div>
          <dt>{t('Letters')}</dt>
          <dd lang="ko">
            {blocks.map((b, i) => {
              const p = decompose(b);
              return (
                <span key={i} className="formula__group">
                  {p.cho} + {p.jung}
                </span>
              );
            })}
          </dd>
        </div>
        <div>
          <dt>{t('Step 1: blocks')}</dt>
          <dd lang="ko">
            {blocks.map((b, i) => (
              <span key={i} className="formula__group">
                <Say text={b} />
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt>{t('Step 2: word')}</dt>
          <dd>
            <Say text={pick} className="formula__word" />{' '}
            <span className="formula__meaning">
              [{word.roman}] {word.meaning}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

function FullChart() {
  const sounds = Object.fromEntries([...BASIC_CONSONANTS, ...DOUBLE_CONSONANTS].map((c) => [c.char, c.sound]));
  const doubles = DOUBLE_CONSONANTS.map((c) => c.char);
  return (
    <div className="prose">
      <p>
        {t(
          'All 19 consonants with the ten basic vowels. The shaded rows are the double consonants. Read a row at a time, and tap a block to hear it.',
        )}
      </p>
      <div className="chart-wrap" tabIndex={0} role="region" aria-label={t('Full syllable chart, scrolls sideways')}>
        <table className="table syl-chart syl-chart--full">
          <thead>
            <tr>
              <th scope="col">{t('Consonant')}</th>
              {BASIC_VOWELS.map((v) => (
                <th key={v.char} scope="col">
                  <span lang="ko">{v.char}</span> <span className="syl-chart__rom">{v.roman}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CHO.map((c) => (
              <tr key={c} className={doubles.includes(c) ? 'is-double' : undefined}>
                <th scope="row">
                  <span lang="ko">{c}</span> <span className="syl-chart__rom">{sounds[c]}</span>
                </th>
                {BASIC_VOWELS.map((v) => (
                  <td key={v.char}>
                    <Say text={compose(c, v.char)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        {t(
          'After ㅈ, ㅉ and ㅊ the y sound disappears in speech: 져 sounds the same as 저. Some blocks here, such as 뺘, are hardly ever used in real words.',
        )}
      </p>
    </div>
  );
}

const lessonFourSteps = [
  { short: t('Doubles'), title: t('Five double consonants'), Body: Twins },
  { short: t('Layouts'), title: t('Two ways to lay out a block'), Body: TwoLayouts },
  { short: t('Same size'), title: t('One space, one size'), Body: SameSize },
  { short: t('Words'), title: t('From letters to words'), Body: BlocksToWords },
  { short: t('Chart'), title: t('The full syllable chart'), Body: FullChart },
  { short: t('Goals'), title: t('What you’ll be able to do'), Body: Goals },
];

/* ---------- Lesson 5 ---------- */

function ThirdLetter() {
  const layouts = [
    { title: t('Tall vowel'), block: '산', letters: 'ㅅ + ㅏ + ㄴ' },
    { title: t('Wide vowel'), block: '눈', letters: 'ㄴ + ㅜ + ㄴ' },
    { title: t('Mixed vowel'), block: '원', letters: 'ㅇ + ㅝ + ㄴ' },
  ];
  return (
    <div className="prose">
      <p>
        {tx(
          'So far every block has had two letters. Many blocks have a third, a consonant at the bottom. It’s called {say} (batchim), which means a support, because the rest of the block rests on it.',
          { say: <Say text="받침">받침</Say> },
        )}
      </p>
      <div className="placement placement--three">
        {layouts.map((l) => (
          <div key={l.block}>
            <h3>{l.title}</h3>
            <WordBlocks text={l.block} say />
            <p>
              <span lang="ko">{l.letters}</span> = <Say text={l.block} /> [{romanize(l.block)}]
            </p>
          </div>
        ))}
      </div>
      <p>
        {t(
          'Write the top of the block just as before, then the final consonant underneath. Read it in the same order: the consonant, the vowel, then the bottom. It’s still one block and one beat.',
        )}
      </p>
      <p>
        {tx('Changing only the bottom letter gives a new syllable: {list}', {
          list: (
            <span className="syllables syllables--inline" lang="ko">
              {['가', '각', '간', '갈', '감', '갑', '강'].map((s) => (
                <Say key={s} text={s} />
              ))}
            </span>
          ),
        })}
      </p>
    </div>
  );
}

function CutShort() {
  return (
    <div className="prose">
      <p>
        {tx(
          'A final consonant is <strong>closed, not released</strong>. Put your mouth in place for the letter, then stop. Nothing comes after it.',
          { strong: <strong /> },
        )}
      </p>
      <ul className="rules">
        <li>
          {tx('<strong>Three are stopped dead:</strong> {k} [ak], {t} [at] and {p} [ap]. The air is shut in, so you hear the vowel end suddenly.', {
            strong: <strong />,
            k: <Say text="악" />,
            t: <Say text="앋" />,
            p: <Say text="압" />,
          })}
        </li>
        <li>
          {tx('<strong>Four can be held:</strong> {n} [an], {m} [am], {ng} [ang] and {l} [al]. You can hum them for as long as you like.', {
            strong: <strong />,
            n: <Say text="안" />,
            m: <Say text="암" />,
            ng: <Say text="앙" />,
            l: <Say text="알" />,
          })}
        </li>
      </ul>
      <p>
        {tx('Don’t add a small vowel at the end. {good} is one beat, “bap”; “ba-peu” would be {bad}, two beats.', {
          good: <Say text="밥" />,
          bad: <Say text="바프" />,
        })}
      </p>
      <h3>{t('ㅇ has two jobs')}</h3>
      <p>
        {tx('At the start of a block ㅇ is silent, as in {silent}. At the bottom it says ng, as in {ng}. In {both} it does both.', {
          silent: <Say text="아" />,
          ng: <Say text="강" />,
          both: <Say text="앙" />,
        })}
      </p>
    </div>
  );
}

function SevenSounds({ lesson }) {
  return (
    <div className="prose">
      <p>
        {tx(
          'Sixteen of the 19 consonants can sit at the bottom, but they make only <strong>seven sounds</strong> there. Learn the seven, then which letters share each one.',
          { strong: <strong /> },
        )}
      </p>
      <table className="table table--stack">
        <thead>
          <tr>
            <th scope="col">{t('Sound')}</th>
            <th scope="col">{t('Under 아')}</th>
            <th scope="col">{t('Letters that make it')}</th>
          </tr>
        </thead>
        <tbody>
          {lesson.letters.map((f) => (
            <tr key={f.char}>
              <td data-label={t('Sound')}>
                <strong>[{f.sound}]</strong> {f.guide}
              </td>
              <td data-label={t('Under 아')}>
                <Say text={f.syllable} />
              </td>
              <td data-label={t('Letters that make it')} lang="ko">
                <span className="table__glyph">{f.spelled.join(' ')}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {t(
          'The puff of air and the tightness both disappear at the bottom, so ㅋ and ㄲ end up like ㄱ, and ㅍ like ㅂ. Only ㄸ, ㅃ and ㅉ are never used there.',
        )}
      </p>
      <p className="hint">
        {t('Two letters can also share the bottom, as in 닭 and 값. They follow rules of their own and aren’t in this lesson.')}
      </p>
    </div>
  );
}

function SameSound() {
  const words = [
    { word: '낫', meaning: t('a sickle') },
    { word: '낮', meaning: t('daytime') },
    { word: '낯', meaning: t('a face') },
    { word: '낱', meaning: t('a single piece') },
  ];
  return (
    <div className="prose">
      <p>
        {tx('These four words are spelled differently, but all of them are said {sound} [nat]. Tap each one and listen.', {
          sound: <strong lang="ko">낟</strong>,
        })}
      </p>
      <WordBlocks text="낫낮낯낱" captions={words.map((w) => w.meaning)} say className="blocks--meanings" />
      <p>
        {t(
          'So you can always read a final consonant aloud, but you can’t always spell it by ear. Learn the spelling together with the word.',
        )}
      </p>
      <h3>{t('Why keep different spellings?')}</h3>
      <p>
        {tx(
          'Because the real letter comes back when a vowel follows. {day} is [낟], but with 이 after it, {dayIs} is said [나지]. {clothes} is [옫], but {clothesAre} is said [오시].',
          {
            day: <Say text="낮" />,
            dayIs: <Say text="낮이" />,
            clothes: <Say text="옷" />,
            clothesAre: <Say text="옷이" />,
          },
        )}
      </p>
      <p className="hint">
        {tx('You don’t need that rule yet: no word in this lesson uses it. It’s the next stage on the <link>Roadmap</link>.', {
          link: <Link to="/roadmap" />,
        })}
      </p>
    </div>
  );
}

const lessonFiveSteps = [
  { short: t('Third letter'), title: t('A letter at the bottom'), Body: ThirdLetter },
  { short: t('Cut short'), title: t('Close it, then stop'), Body: CutShort },
  { short: t('Seven sounds'), title: t('Sixteen letters, seven sounds'), Body: SevenSounds },
  { short: t('Same sound'), title: t('Different spelling, same sound'), Body: SameSound },
  { short: t('Goals'), title: t('What you’ll be able to do'), Body: Goals },
];
