import { useEffect, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight } from '../components/Icons.jsx';
import LetterShape from '../components/LetterShape.jsx';
import MouthShape from '../components/MouthShape.jsx';
import { ProgressLegend } from '../components/ProgressSquares.jsx';
import { Say, SayPair, SaySquare, useSayPick } from '../components/SayButton.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { BlockDrawing } from '../components/WordBlocks.jsx';
import { itemSay, letterSay } from '../data/lessons.js';
import { t, tx } from '../i18n/index.js';
import { decompose, vowelOrientation, withIeung } from '../lib/hangul.js';
import { stage } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';

const STAGE_NAMES = { known: t('known'), learning: t('learning'), new: t('not started') };

const PLACEMENT = {
  vertical: t('Vertical vowel: ㅇ goes on the left.'),
  horizontal: t('Horizontal vowel: ㅇ goes on top.'),
  mixed: t('Mixed vowel: ㅇ goes directly above the horizontal stroke.'),
};

/** The panel for one of the seven final sounds: its block, how to end it, and every letter that makes it. */
function FinalSound({ final: f, items, nav }) {
  const example = (letter) =>
    items.find((i) => i.kind === 'word' && [...i.hangul].some((b) => decompose(b)?.jong === letter));
  return (
    <section className="letter" id="letter-panel" role="tabpanel" aria-labelledby="letter-title">
      <div className="letter__visual">
        <SaySquare text={f.syllable} size="xl">
          <BlockDrawing block={f.syllable} />
        </SaySquare>
      </div>
      <div className="letter__info">
        <h2 id="letter-title" className="letter__title">
          <span lang="ko">{f.char}</span>
          <span className="letter__rom">[{f.sound}]</span>
        </h2>
        <div className="letter__sound">
          <SayPair text={f.syllable} size="lg" />
          <p>
            {tx('Under 아 it reads {syllable} [{roman}]. The sound is {sound}', {
              syllable: <Say text={f.syllable} />,
              roman: f.roman,
              sound: <strong>{f.guide}</strong>,
            })}
            <span className="letter__ipa"> {t('(phonetic symbol [{ipa}])', { ipa: f.ipa })}</span>
          </p>
        </div>
        <p className="letter__where">
          <strong>{t('Where it’s made:')}</strong> {t('{text}.', { text: f.place })}
        </p>
        <p className="letter__tip">{f.tip}</p>
        <div className="letter__place">
          <p>{f.spelled.length > 1 ? t('Letters that make this sound:') : t('Only one letter makes this sound:')}</p>
          <ul className="spelled">
            {f.spelled.map((letter) => {
              const word = example(letter);
              return (
                <li key={letter}>
                  <span className="spelled__letter" lang="ko">
                    {letter}
                  </span>
                  {word ? (
                    <span>
                      <Say text={word.hangul} /> [{word.roman}] {word.meaning}
                    </span>
                  ) : (
                    <span>{RARE_FINALS[letter]}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {nav}
      </div>
    </section>
  );
}

// Two finals with no word in the lesson.
const RARE_FINALS = {
  ㅆ: t('mostly in verbs, such as 있다, “to be, to have”'),
  ㅎ: t('rare: its own name, 히읗, is the usual example'),
};

export default function LessonLetters() {
  const { lesson, items } = useOutletContext();
  const { items: records, record } = useProgress();
  const [params, setParams] = useSearchParams();
  const vowels = lesson.letters;
  const isCons = lesson.letterKind === 'consonant';
  const isFinal = lesson.letterKind === 'final';
  const index = Math.max(
    0,
    vowels.findIndex((v) => v.char === params.get('v')),
  );
  const v = vowels[index];
  const item = items.find((i) => i.kind !== 'word' && i.hangul === v.char);
  const [withO, setWithO] = useState(false);
  const syllable = item.syllable;
  const orientation = isCons || isFinal ? null : vowelOrientation(v.char);
  const pairing = isCons ? { withVowel: withO ? 'ㅏ' : undefined } : { withIeung: withO };

  const say = useSayPick();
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

  const nav = (
    <div className="letter__nav">
      <button type="button" className="btn btn--quiet" onClick={() => select(index - 1)}>
        <ChevronLeft /> {t('Previous')}
      </button>
      <button type="button" className="btn btn--quiet" onClick={() => select(index + 1)}>
        {t('Next')} <ChevronRight />
      </button>
    </div>
  );

  return (
    <div className="letters">
      <div
        className="letter-picker"
        role="tablist"
        aria-label={isFinal ? t('Final consonants') : isCons ? t('Consonants') : t('Vowels')}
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
          const its = items.find((it) => it.kind !== 'word' && it.hangul === x.char);
          const st = stage(records[its?.id]);
          return (
            <button
              key={x.char}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls="letter-panel"
              tabIndex={i === index ? 0 : -1}
              className={`letter-picker__key letter-picker__key--${st}${i === index ? ' is-on' : ''}`}
              onClick={() => {
                select(i);
                say(itemSay(its));
              }}
              lang="ko"
            >
              {x.char}
              <span className="letter-picker__rom">{isCons || isFinal ? x.sound : x.roman}</span>
              <span className="sr-only">, {STAGE_NAMES[st]}</span>
            </button>
          );
        })}
      </div>
      <ProgressLegend />

      {isFinal ? (
        <FinalSound final={v} items={items} nav={nav} />
      ) : (
        <section className="letter" id="letter-panel" role="tabpanel" aria-labelledby="letter-title">
          <div className="letter__visual">
            <SaySquare text={withO ? syllable : letterSay(v.char)} size="xl">
              <LetterShape letter={v.char} {...pairing} />
            </SaySquare>
            <label className="toggle">
              <input type="checkbox" checked={withO} onChange={(e) => setWithO(e.target.checked)} />{' '}
              {isCons ? t('Show with ㅏ') : t('Show with the silent ㅇ')}
            </label>
            <Link to={`/write?v=${encodeURIComponent(v.char)}`}>{t('Watch and write it')}</Link>
          </div>

          <div className="letter__info">
            <h2 id="letter-title" className="letter__title">
              <span lang="ko">{v.char}</span>
              <span className="letter__rom">[{isCons ? v.sound : v.roman}]</span>
            </h2>
            {isCons && (
              <p className="letter__name">
                {tx('Its name is {say} ({nameRoman}).', { say: <Say text={v.name} />, nameRoman: v.nameRoman })}
              </p>
            )}
            <div className="letter__sound">
              <SayPair text={letterSay(v.char)} size="lg" />
              <p>
                {isCons ? (
                  <>
                    {tx('With ㅏ it reads {syllable} [{roman}]. The consonant is {sound}', {
                      syllable: <Say text={syllable} />,
                      roman: v.roman,
                      sound: <strong>{v.guide}</strong>,
                    })}
                  </>
                ) : (
                  <>{tx('Sounds like {sound}', { sound: <strong>{v.guide}</strong> })}</>
                )}
                {v.ipa !== '–' && <span className="letter__ipa"> {t('(phonetic symbol [{ipa}])', { ipa: v.ipa })}</span>}
              </p>
            </div>
            <MouthShape mouth={v.mouth} />
            {isCons && (
              <p className="letter__where">
                <strong>{t('Where it’s made:')}</strong> {t('{text}.', { text: v.place })}
              </p>
            )}
            <p className="letter__tip">{v.tip}</p>
            {isCons ? (
              <p className="letter__place">
                {v.doubled ? (
                  <>
                    {tx(
                      'Two {letter} side by side, written narrower and counted as one letter. On a Korean keyboard, press Shift and {letter}.',
                      { letter: <span lang="ko">{v.doubled}</span> },
                    )}
                  </>
                ) : v.pictures ? (
                  t('One of the five root shapes: it pictures {pictures}.', { pictures: v.pictures })
                ) : v.from ? (
                  <>{tx('Built from {letter} by adding a stroke.', { letter: <span lang="ko">{v.from}</span> })}</>
                ) : (
                  t('A tongue-tip sound like ㄴ, with its own shape.')
                )}{' '}
                {t('A vertical vowel goes on its right, a horizontal one underneath.')}
              </p>
            ) : (
              <p className="letter__place">
                {PLACEMENT[orientation]} {tx('With ㅇ: {syllable}.', { syllable: <strong lang="ko">{syllable}</strong> })}
                {v.parts && <> {tx('Made from {parts}.', { parts: <span lang="ko">{v.parts.join(' + ')}</span> })}</>}
              </p>
            )}
            {nav}
          </div>
        </section>
      )}

      <section aria-labelledby="say-title" className="panel">
        <h3 id="say-title">{t('Say it')}</h3>
        <p className="panel__lead">
          {tx(
            'Say {syllable} out loud. Single syllables are hard for speech engines, so if it mishears you, compare with your own recording.',
            { syllable: <strong lang="ko">{syllable}</strong> },
          )}
        </p>
        <SpeakCheck key={v.char} item={item} onDone={(r) => r.correct && record(item.id, true, { soft: true })} />
      </section>
    </div>
  );
}
