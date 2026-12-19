// "Learn to read": the list of levels and rounds.
import { Link } from 'react-router';
import WordBlocks from '../components/WordBlocks.jsx';
import { READING_ROUNDS } from '../data/reading.js';
import { t, tx } from '../i18n/index.js';
import { nextRound } from '../lib/reading.js';
import { useProgress } from '../state/ProgressContext.jsx';

const LEVELS = [...new Set(READING_ROUNDS.map((r) => r.level))];

export default function Read() {
  const { reading } = useProgress();
  const next = nextRound(reading);
  const done = READING_ROUNDS.filter((r) => reading[r.id]).length;

  return (
    <div className="read">
      <h1>{t('Learn to read')}</h1>
      <p className="lead">
        {t(
          'Start with words you already know, like pizza, coffee and taxi. Each round teaches a few letters, and you read real Korean words with them straight away.',
        )}
      </p>
      <div className="read__now">
        {next ? (
          <Link to={`/read/${next.id}`} className="btn btn--primary btn--large">
            {done ? t('Continue with round {number}', { number: next.number }) : t('Start round 1')}
          </Link>
        ) : (
          <Link to="/lesson/1/learn" className="btn btn--primary btn--large">
            {t('Go on to lesson 1')}
          </Link>
        )}
        <p className="read__count">
          {next
            ? t('{done} of {total} rounds done', { done, total: READING_ROUNDS.length })
            : t('All rounds done. You can read most Korean signs.')}
        </p>
      </div>

      {LEVELS.map((level) => (
        <section key={level.id} className="read__level" aria-labelledby={`level-${level.id}`}>
          <h2 id={`level-${level.id}`}>{t('Level {id}: {title}', { id: level.id, title: level.title })}</h2>
          <p className="read__summary">{level.summary}</p>
          <ol className="round-list">
            {READING_ROUNDS.filter((r) => r.level === level).map((round) => (
              <RoundRow key={round.id} round={round} result={reading[round.id]} current={round === next} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function RoundRow({ round, result, current }) {
  return (
    <li className="round-row">
      <WordBlocks text={round.keyword} className="round-row__word" say />
      <div className="round-row__text">
        <h3>{t('Round {number}', { number: round.number })}</h3>
        <p className="round-row__letters">
          {tx('New letters: {letters}', { letters: <span lang="ko">{round.letters.join(' ')}</span> })}
        </p>
        {result && (
          <p className="round-row__result">
            {t('{best} of {total} words read first time', { best: result.best, total: result.total })}
          </p>
        )}
      </div>
      <Link
        to={`/read/${round.id}`}
        className={`btn btn--small ${current ? 'btn--primary' : 'btn--quiet'}`}
        aria-label={
          result
            ? t('Repeat round {number}', { number: round.number })
            : t('Start round {number}', { number: round.number })
        }
      >
        {result ? t('Repeat') : t('Start')}
      </Link>
    </li>
  );
}
