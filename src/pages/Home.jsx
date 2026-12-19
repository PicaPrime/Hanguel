import { useState } from 'react';
import { Link } from 'react-router';
import AppMap from '../components/AppMap.jsx';
import LetterShape from '../components/LetterShape.jsx';
import PracticeSquare from '../components/PracticeSquare.jsx';
import ProgressSquares, { ProgressLegend } from '../components/ProgressSquares.jsx';
import { SayButton, SaySquare, useSayPick } from '../components/SayButton.jsx';
import { ALL_ITEMS, getLesson, LESSONS, lessonItems, letterNoun } from '../data/lessons.js';
import { num, t, tn } from '../i18n/index.js';
import { withIeung } from '../lib/hangul.js';
import { currentStreak, isDue, stage, todayKey } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';

const HERO_VOWELS = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ'];
// Copy squares after the model, fading out as in a tracing workbook (따라 쓰기).
const TRACE = [0.34, 0.16, 0.06, 0, 0];

export default function Home() {
  const { items, streak, last } = useProgress();
  const [heroVowel] = useState(() => HERO_VOWELS[new Date().getDate() % HERO_VOWELS.length]);
  const say = useSayPick();
  const heroSyllable = withIeung(heroVowel);
  const due = ALL_ITEMS.filter((i) => isDue(items[i.id])).length;
  const days = currentStreak(streak);
  const started = Object.keys(items).length > 0;
  // Go back to the page the learner last had open; otherwise begin lesson 1.
  const lastLesson = last && getLesson(last.lessonId);
  const resume = lastLesson
    ? {
        to: `/lesson/${lastLesson.id}/${last.section}`,
        label: t('Continue lesson {number}', { number: lastLesson.number }),
      }
    : started
      ? { to: '/lesson/1/practice', label: t('Continue practising') }
      : { to: '/lesson/1/learn', label: t('Start lesson 1') };

  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="sheet-line">
          <SaySquare text={heroSyllable} size="hero" className="sheet-line__model">
            <LetterShape letter={heroVowel} withIeung />
          </SaySquare>
          {TRACE.map((opacity, i) => (
            <PracticeSquare
              key={i}
              size="hero"
              className="sheet-line__copy"
              style={{ '--trace': opacity }}
              aria-hidden="true"
              onClick={opacity > 0 ? () => say(heroSyllable) : undefined}
            >
              <LetterShape letter={heroVowel} withIeung />
            </PracticeSquare>
          ))}
        </div>
        <HeroSyllable vowel={heroVowel} />
        <div className="hero__text">
          <h1 id="hero-title">{t('Read, hear, type and say your first Korean letters.')}</h1>
          <div className="hero__side">
            <p className="lead">
              {t(
                'Start with the ten basic vowels. Every letter can be heard, traced, typed and spoken, and the app checks you as you go.',
              )}
            </p>
            <div className="hero__actions">
              {/* Items due for review come first: that's what keeps them remembered. */}
              {due > 0 && (
                <Link to="/review" className="btn btn--primary btn--large">
                  {t('Review {n} due', { n: due })}
                </Link>
              )}
              <Link to={resume.to} className={`btn btn--large ${due > 0 ? 'btn--quiet' : 'btn--primary'}`}>
                {resume.label}
              </Link>
            </div>
            {days > 0 && (
              <p className="hero__streak">
                {tn(days, '{n} day in a row.', '{n} days in a row.')}{' '}
                {streak.last === todayKey() ? t('You’ve practised today.') : t('Practise today to keep it going.')}
              </p>
            )}
          </div>
        </div>
      </section>

      <AppMap due={due} />

      <section id="lessons" aria-labelledby="lessons-title" className="lessons">
        <h2 id="lessons-title">{t('Lessons')}</h2>
        {started && <ProgressLegend />}
        <ol className="lesson-list">
          {LESSONS.map((lesson) => {
            const li = lessonItems(lesson);
            const letters = li.filter((i) => i.kind !== 'word');
            const words = li.filter((i) => i.kind === 'word');
            const knownOf = (list) => list.filter((i) => stage(items[i.id]) === 'known').length;
            return (
              <li key={lesson.id} className="lesson-row">
                <PracticeSquare size="num" className="num-square" aria-hidden="true">
                  <span>{num(lesson.number)}</span>
                </PracticeSquare>
                <div className="lesson-row__head">
                  <h3>
                    <span className="sr-only">{t('Lesson {number}:', { number: lesson.number })} </span>
                    <Link to={`/lesson/${lesson.id}/learn`}>{lesson.title}</Link>
                  </h3>
                  <p className="lesson-row__ko" lang="ko">
                    {lesson.korean}
                  </p>
                </div>
                <p className="lesson-row__summary">{lesson.summary}</p>
                <ProgressSquares items={letters} records={items} />
                <p className="lesson-row__meta">
                  {t('{known} of {total} {letters} and {knownWords} of {totalWords} words known.', {
                    known: knownOf(letters),
                    total: letters.length,
                    letters: letterNoun(lesson, true),
                    knownWords: knownOf(words),
                    totalWords: words.length,
                  })}
                </p>
                <div className="lesson-row__links">
                  <Link to={`/lesson/${lesson.id}/learn`} className="btn btn--quiet btn--small">
                    {t('Learn')}
                  </Link>
                  <Link to={`/lesson/${lesson.id}/practice`} className="btn btn--primary btn--small">
                    {t('Practise')}
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

/** The hero shows ㅇ being written, then today's vowel joins it to make a syllable. */
function HeroSyllable({ vowel }) {
  const syllable = withIeung(vowel);
  return (
    <p className="hero__caption">
      <span lang="ko">ㅇ</span> + <span lang="ko">{vowel}</span> = <strong lang="ko">{syllable}</strong>
      <SayButton text={syllable} size="sm" />
    </p>
  );
}
