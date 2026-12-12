import { Link } from 'react-router';
import ProgressSquares, { ProgressLegend } from '../components/ProgressSquares.jsx';
import { LESSONS, lessonItems } from '../data/lessons.js';
import { isDue, stage } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';

function untilText(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${Math.max(1, min)} minute${min === 1 ? '' : 's'}`;
  const h = Math.round(min / 60);
  if (h < 36) return `${h} hour${h === 1 ? '' : 's'}`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? '' : 's'}`;
}

export default function Review() {
  const { items: records } = useProgress();
  const now = Date.now();
  const all = LESSONS.flatMap(lessonItems);
  const due = all.filter((i) => isDue(records[i.id], now));
  const seen = all.filter((i) => records[i.id]?.box > 0);
  const learning = seen.filter((i) => stage(records[i.id]) === 'learning');
  const nextDue = seen
    .filter((i) => !isDue(records[i.id], now))
    .map((i) => records[i.id].due)
    .sort((a, b) => a - b)[0];

  return (
    <div className="review">
      <h1>Review</h1>
      <p className="lead">
        Letters and words come back just before you’re likely to forget them: soon after a miss, then after a day, three
        days, a week and longer as you keep getting them right.
      </p>

      <div className="review__now">
        {due.length > 0 ? (
          <>
            <p className="review__big">
              <strong>{due.length}</strong> due now
            </p>
            <Link
              to={`/practice/review?mode=mixed&n=${Math.min(due.length, 20)}`}
              className="btn btn--primary btn--large"
            >
              Review {Math.min(due.length, 20)} now
            </Link>
          </>
        ) : seen.length ? (
          <>
            <p className="review__big">Nothing due.</p>
            <p>{nextDue ? `Next review in about ${untilText(nextDue - now)}.` : ''}</p>
            {learning.length > 0 && (
              <Link to="/practice/review?mode=mixed&n=10&weak=1" className="btn btn--quiet btn--large">
                Practise {learning.length} weaker item{learning.length > 1 ? 's' : ''} anyway
              </Link>
            )}
          </>
        ) : (
          <>
            <p className="review__big">Nothing to review yet.</p>
            <p>Finish a practice session and the items you’ve met will be scheduled here.</p>
            <Link to="/lesson/1/practice" className="btn btn--primary btn--large">
              Practise lesson 1
            </Link>
          </>
        )}
      </div>

      {LESSONS.map((lesson) => {
        const li = lessonItems(lesson);
        const counts = { new: 0, learning: 0, known: 0 };
        li.forEach((i) => counts[stage(records[i.id])]++);
        return (
          <section key={lesson.id} className="review__lesson" aria-labelledby={`rv-${lesson.id}`}>
            <h2 id={`rv-${lesson.id}`}>
              Lesson {lesson.number}: {lesson.title}
            </h2>
            <ProgressSquares items={li} records={records} />
            <ProgressLegend counts={counts} />
          </section>
        );
      })}
    </div>
  );
}
