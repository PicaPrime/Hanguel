import { useEffect, useMemo } from 'react';
import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router';
import { ChevronRight } from '../components/Icons.jsx';
import PracticeSquare from '../components/PracticeSquare.jsx';
import { getLesson, lessonItems } from '../data/lessons.js';
import { useProgress } from '../state/ProgressContext.jsx';
import NotFound from './NotFound.jsx';

const SECTIONS = [
  { path: 'learn', label: 'Learn' },
  { path: 'letters', label: 'Letters' },
  { path: 'words', label: 'Words' },
  { path: 'build', label: 'Build a syllable', short: 'Build' },
  { path: 'drills', label: 'Drills & homework', short: 'Drills' },
  { path: 'practice', label: 'Practise' },
];

export default function LessonLayout() {
  const { lessonId } = useParams();
  const { pathname } = useLocation();
  const { markVisited } = useProgress();
  const lesson = getLesson(lessonId);
  const items = useMemo(() => (lesson ? lessonItems(lesson) : []), [lesson]);
  const section = pathname.split('/').pop();

  useEffect(() => {
    if (lesson) markVisited(lesson.id, section);
  }, [lesson, section, markVisited]);

  if (!lesson) return <NotFound />;
  // Learn ends with its own way forward, and Practise is the last stop.
  const at = SECTIONS.findIndex((s) => s.path === section);
  const next = at > 0 && at < SECTIONS.length - 1 ? SECTIONS[at + 1] : null;

  return (
    <div className="lesson">
      <header className="lesson__head">
        <PracticeSquare size="num" className="num-square square--num-lg" aria-hidden="true">
          <span>{lesson.number}</span>
        </PracticeSquare>
        <div>
          <h1>
            <span className="sr-only">Lesson {lesson.number}: </span>
            {lesson.title}
          </h1>
          <p className="lesson__ko" lang="ko">
            {lesson.korean}
          </p>
        </div>
      </header>
      <nav className="tabs" aria-label={`Lesson ${lesson.number} sections`}>
        {SECTIONS.map((s) => (
          <NavLink key={s.path} to={s.path} className={`tabs__link${s.path === 'practice' ? ' tabs__link--go' : ''}`}>
            {s.short ? (
              <>
                <span className="tabs__full">{s.label}</span>
                <span className="tabs__short">{s.short}</span>
              </>
            ) : (
              s.label
            )}
          </NavLink>
        ))}
      </nav>
      <div className="lesson__body">
        <Outlet context={{ lesson, items }} />
      </div>
      {next && (
        <nav className="next-step" aria-label="Next section">
          <Link to={next.path} className="btn btn--quiet btn--large">
            {next.path === 'practice' ? 'Practise this lesson' : `Next: ${next.label}`} <ChevronRight />
          </Link>
        </nav>
      )}
    </div>
  );
}
