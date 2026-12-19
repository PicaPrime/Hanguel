import { Link } from 'react-router';
import ProgressSquares, { ProgressLegend } from '../components/ProgressSquares.jsx';
import { LESSONS, lessonItems } from '../data/lessons.js';
import { t, tn, tx } from '../i18n/index.js';
import { isDue, stage } from '../lib/srs.js';
import { useProgress } from '../state/ProgressContext.jsx';

function untilText(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return tn(Math.max(1, min), '{n} minute', '{n} minutes');
  const h = Math.round(min / 60);
  if (h < 36) return tn(h, '{n} hour', '{n} hours');
  const d = Math.round(h / 24);
  return tn(d, '{n} day', '{n} days');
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
      <h1>{t('Review')}</h1>
      <p className="lead">
        {t(
          'Letters and words come back just before you’re likely to forget them: soon after a miss, then after a day, three days, a week and longer as you keep getting them right.',
        )}
      </p>

      <div className="review__now">
        {due.length > 0 ? (
          <>
            <p className="review__big">{tx('<strong>{n}</strong> due now', { strong: <strong />, n: due.length })}</p>
            <Link
              to={`/practice/review?mode=mixed&n=${Math.min(due.length, 20)}`}
              className="btn btn--primary btn--large"
            >
              {t('Review {n} now', { n: Math.min(due.length, 20) })}
            </Link>
          </>
        ) : seen.length ? (
          <>
            <p className="review__big">{t('Nothing due.')}</p>
            <p>{nextDue ? t('Next review in about {time}.', { time: untilText(nextDue - now) }) : ''}</p>
            {learning.length > 0 && (
              <Link to="/practice/review?mode=mixed&n=10&weak=1" className="btn btn--quiet btn--large">
                {tn(learning.length, 'Practise {n} weaker item anyway', 'Practise {n} weaker items anyway')}
              </Link>
            )}
          </>
        ) : (
          <>
            <p className="review__big">{t('Nothing to review yet.')}</p>
            <p>{t('Finish a practice session and the items you’ve met will be scheduled here.')}</p>
            <Link to="/lesson/1/practice" className="btn btn--primary btn--large">
              {t('Practise lesson 1')}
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
              {t('Lesson {number}: {title}', { number: lesson.number, title: lesson.title })}
            </h2>
            <ProgressSquares items={li} records={records} />
            <ProgressLegend counts={counts} />
          </section>
        );
      })}
    </div>
  );
}
