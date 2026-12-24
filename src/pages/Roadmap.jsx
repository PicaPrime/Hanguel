// The road through Hangeul: what to learn, in what order, and how far you've come.
import { Link } from 'react-router';
import PracticeSquare from '../components/PracticeSquare.jsx';
import ProgressSquares, { ProgressLegend } from '../components/ProgressSquares.jsx';
import { SayButton } from '../components/SayButton.jsx';
import WordBlocks from '../components/WordBlocks.jsx';
import { getLesson, isLetterItem, lessonItems } from '../data/lessons.js';
import { num, t, tx } from '../i18n/index.js';
import { romanize } from '../lib/hangul.js';
import { nextRound } from '../lib/reading.js';
import { roadmapProgress } from '../lib/roadmap.js';
import { useProgress } from '../state/ProgressContext.jsx';

const STATUS = {
  done: t('Done'),
  current: t('You are here'),
  started: t('Started'),
  soon: t('No lesson yet'),
  beyond: t('After this app'),
};

function countLine({ unit, ...count }) {
  if (unit === 'vowel') return t('{done} of {total} vowels known', count);
  if (unit === 'consonant') return t('{done} of {total} consonants known', count);
  if (unit === 'final') return t('{done} of {total} final sounds known', count);
  return t('{done} of {total} rounds done', count);
}

export default function Roadmap() {
  const progress = useProgress();
  const stages = roadmapProgress(progress);
  const taught = stages.filter((s) => s.count);
  const done = taught.filter((s) => s.status === 'done').length;

  return (
    <div className="roadmap">
      <h1>{t('Hangeul roadmap')}</h1>
      <p className="lead">
        {t(
          'Eight stages take you from your first letter to reading real Korean aloud. The app teaches the first four now. Follow them in order if you’re not sure what to do next, or jump ahead: nothing is locked.',
        )}
      </p>
      <p className="roadmap__count">
        {done === taught.length
          ? t('You’ve finished every stage the app teaches so far. Keep it fresh with Review.')
          : t('{done} of {total} stages done.', { done, total: taught.length })}
      </p>
      <ProgressLegend />
      <p className="hint roadmap__known">
        {t('A letter counts as known after about three right answers without a miss.')}
      </p>

      <ol className="road" role="list">
        {stages.map((stage) => (
          <Stage key={stage.id} stage={stage} progress={progress} />
        ))}
      </ol>

      <section className="roadmap__always" aria-labelledby="always-title">
        <h2 id="always-title">{t('At every stage')}</h2>
        <ul>
          <li>
            {tx(
              '<link>Review</link> a little each day. Testing yourself over several days works better than one long session.',
              { link: <Link to="/review" /> },
            )}
          </li>
          <li>
            {tx(
              'Write each letter by hand. <link>Learn writing</link> shows the strokes; a pen and paper is good practice too.',
              { link: <Link to="/write" /> },
            )}
          </li>
          <li>{t('Say everything aloud, even quietly.')}</li>
        </ul>
        <p className="hint">
          {t(
            'Courses don’t all agree on the order. Many teach the basic consonants before the compound vowels. This app finishes the vowels first, so each lesson sticks to one kind of letter.',
          )}
        </p>
      </section>
    </div>
  );
}

function Stage({ stage, progress }) {
  const { number, title, korean, status, count, what, why, ready, blocks, said } = stage;
  const lesson = stage.lesson && getLesson(stage.lesson);
  const current = status === 'current';
  return (
    <li className={`road__stage road__stage--${status}`} aria-current={current ? 'step' : undefined}>
      <PracticeSquare size="num" className="num-square road__num" aria-hidden="true">
        <span>{num(number)}</span>
      </PracticeSquare>
      <div className="road__body">
        <div className="road__head">
          <h2>
            <span className="sr-only">{t('Stage {number}:', { number })} </span>
            {title}
            {korean && (
              <>
                {' '}
                <span className="road__ko" lang="ko">
                  {korean}
                </span>
              </>
            )}
          </h2>
          {STATUS[status] && <span className={`road__status road__status--${status}`}>{STATUS[status]}</span>}
        </div>
        <p>{what}</p>
        <p className="road__why">{why}</p>
        {lesson && <ProgressSquares items={lessonItems(lesson).filter(isLetterItem)} records={progress.items} />}
        {blocks && (
          <WordBlocks text={blocks} captions={[...blocks].map((b) => romanize(b))} say className="road__blocks" />
        )}
        {count && <p className="road__count">{countLine(count)}</p>}
        {ready && (
          <p className="road__ready">
            {tx('<strong>Ready to move on when</strong> {check}', { strong: <strong />, check: ready })}
          </p>
        )}
        {said && (
          <ul className="road__said">
            {said.map(({ word, sound, meaning }) => (
              <li key={word}>
                <SayButton text={word} size="sm" />
                <span>
                  {tx('{word} is said {sound}, {meaning}', {
                    word: <strong lang="ko">{word}</strong>,
                    sound: <strong lang="ko">{sound}</strong>,
                    meaning,
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
        <StageLinks stage={stage} lesson={lesson} progress={progress} />
      </div>
    </li>
  );
}

function StageLinks({ stage, lesson, progress }) {
  const { status, count } = stage;
  const links = [...(stage.links ?? [])];
  if (lesson) {
    const at = progress.last?.lessonId === lesson.id ? progress.last.section : 'learn';
    const n = lesson.number;
    const label =
      status === 'done'
        ? t('Open lesson {n}', { n })
        : count.started
          ? t('Continue lesson {n}', { n })
          : t('Start lesson {n}', { n });
    links.push({ to: `/lesson/${lesson.id}/${at}`, label });
    if (count.started && at !== 'practice') links.push({ to: `/lesson/${lesson.id}/practice`, label: t('Practise') });
  }
  if (stage.rounds) {
    const round = nextRound(progress.reading);
    links.push(
      round
        ? { to: `/read/${round.id}`, label: t('Start round {number}', { number: round.number }) }
        : { to: '/read', label: t('See all rounds') },
    );
  }
  if (!links.length) return null;
  return (
    <div className="road__links">
      {stage.soon && <span className="road__try">{t('Until then:')}</span>}
      {links.map((l, i) => (
        <Link
          key={l.to}
          to={l.to}
          className={`btn btn--small ${status === 'current' && i === 0 ? 'btn--primary' : 'btn--quiet'}`}
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
}
