import { useState } from 'react';
import { Link } from 'react-router';
import PracticeSquare from '../components/PracticeSquare.jsx';
import ProgressSquares, { ProgressLegend } from '../components/ProgressSquares.jsx';
import { SayButton } from '../components/SayButton.jsx';
import StrokeOrder from '../components/StrokeOrder.jsx';
import { ALL_ITEMS, getLesson, LESSONS, lessonItems, letterNoun } from '../data/lessons.js';
import { withIeung } from '../lib/hangul.js';
import { currentStreak, isDue, stage, todayKey } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';

const HERO_VOWELS = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ'];
// Copy squares after the model, fading out as in a tracing workbook (따라 쓰기).
const TRACE = [0.34, 0.16, 0.06, 0, 0];

export default function Home() {
  const { items, streak, last } = useProgress();
  const [heroVowel] = useState(() => HERO_VOWELS[new Date().getDate() % HERO_VOWELS.length]);
  const due = ALL_ITEMS.filter((i) => isDue(items[i.id])).length;
  const days = currentStreak(streak);
  const started = Object.keys(items).length > 0;
  // Go back to the page the learner last had open; otherwise begin lesson 1.
  const lastLesson = last && getLesson(last.lessonId);
  const resume = lastLesson
    ? { to: `/lesson/${lastLesson.id}/${last.section}`, label: `Continue lesson ${lastLesson.number}` }
    : started
      ? { to: '/lesson/1/practice', label: 'Continue practising' }
      : { to: '/lesson/1/learn', label: 'Start lesson 1' };

  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="sheet-line">
          <PracticeSquare size="hero" className="sheet-line__model">
            <StrokeOrder letter={heroVowel} withIeung showNumbers={false} />
          </PracticeSquare>
          {TRACE.map((opacity, i) => (
            <PracticeSquare
              key={i}
              size="hero"
              className="sheet-line__copy"
              style={{ '--trace': opacity }}
              aria-hidden="true"
            >
              <StrokeOrder letter={heroVowel} withIeung autoPlay={false} showNumbers={false} replay={false} />
            </PracticeSquare>
          ))}
        </div>
        <HeroSyllable vowel={heroVowel} />
        <div className="hero__text">
          <h1 id="hero-title">Read, hear, type and say your first Korean letters.</h1>
          <div className="hero__side">
            <p className="lead">
              Start with the ten basic vowels from Class 01. Every letter can be heard, traced, typed and spoken, and
              the app checks you as you go.
            </p>
            <div className="hero__actions">
              {/* Items due for review come first: that's what keeps them remembered. */}
              {due > 0 && (
                <Link to="/review" className="btn btn--primary btn--large">
                  Review {due} due
                </Link>
              )}
              <Link to={resume.to} className={`btn btn--large ${due > 0 ? 'btn--quiet' : 'btn--primary'}`}>
                {resume.label}
              </Link>
            </div>
            {days > 0 && (
              <p className="hero__streak">
                {days} day{days > 1 ? 's' : ''} in a row.{' '}
                {streak.last === todayKey() ? 'You’ve practised today.' : 'Practise today to keep it going.'}
              </p>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="lessons-title" className="lessons">
        <h2 id="lessons-title">Lessons</h2>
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
                  <span>{lesson.number}</span>
                </PracticeSquare>
                <div className="lesson-row__head">
                  <h3>
                    <span className="sr-only">Lesson {lesson.number}: </span>
                    <Link to={`/lesson/${lesson.id}/learn`}>{lesson.title}</Link>
                  </h3>
                  <p className="lesson-row__ko" lang="ko">
                    {lesson.korean}
                  </p>
                </div>
                <p className="lesson-row__summary">{lesson.summary}</p>
                <ProgressSquares items={letters} records={items} />
                <p className="lesson-row__meta">
                  {knownOf(letters)} of {letters.length} {letterNoun(lesson, true)} and {knownOf(words)} of {words.length} words known. Based
                  on {lesson.source}.
                </p>
                <div className="lesson-row__links">
                  <Link to={`/lesson/${lesson.id}/learn`} className="btn btn--quiet btn--small">
                    Learn
                  </Link>
                  <Link to={`/lesson/${lesson.id}/practice`} className="btn btn--primary btn--small">
                    Practise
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
