// The app drawn as a tree: this page at the root, one branch per area and the
// places inside each area as leaves. Nested lists of links, so it reads in order
// without the drawing; the lines are CSS borders.
import { Link } from 'react-router';
import { appAreas } from '../data/appMap.js';
import { getLesson, LESSONS } from '../data/lessons.js';
import { num, t } from '../i18n/index.js';
import { nextRound } from '../lib/reading.js';
import { useProgress } from '../state/ProgressContext.jsx';

export default function AppMap({ due }) {
  const { last, items, reading, settings, updateSettings } = useProgress();
  const lastLesson = last && getLesson(last.lessonId);
  const isNew = !lastLesson && Object.keys(items).length === 0 && Object.keys(reading).length === 0;
  const areas = appAreas({ lesson: lastLesson ?? LESSONS[0], round: nextRound(reading) });
  const open = !settings.hideMap;

  return (
    <section id="map" className="map" aria-labelledby="map-title">
      <div className="map__head">
        <h2 id="map-title">{t('How to use this app')}</h2>
        <button
          type="button"
          className="link-btn map__toggle"
          aria-expanded={open}
          onClick={() => updateSettings({ hideMap: open })}
        >
          {open ? t('Hide the map') : t('Show the map')}
        </button>
      </div>
      {open && (
        <>
          <p className="map__intro">
            {t(
              'New to Hangeul? Begin with Lessons and take the six steps in order. Open the other branches whenever you like: nothing is locked.',
            )}
          </p>
          <nav className="map__tree" aria-label={t('App map')}>
            <p className="map__root">
              <span className="brand__mark" lang="ko" aria-hidden="true">
                한
              </span>
              <span>
                <strong>{t('Hangeul practice')}</strong> <span className="map__here">{t('You are here')}</span>
              </span>
            </p>
            <ul className="map__areas" role="list">
              {areas.map((area) => (
                <li key={area.id} className={`map__area${area.leaves.length ? ' has-leaves' : ''}`}>
                  <Link to={area.to} className="map__branch">
                    <span className="map__name">
                      <span className="map__label">{area.name}</span>{' '}
                      {area.id === 'lessons' && isNew && <span className="map__flag">{t('Start here')}</span>}
                      {area.id === 'review' && due > 0 && <span className="map__flag">{t('{n} due', { n: due })}</span>}
                    </span>{' '}
                    <span className="map__task">{area.task}</span>
                  </Link>
                  {area.leaves.length > 0 && (
                    <Leaves
                      area={area}
                      at={lastLesson && area.id === 'lessons' ? last.section : null}
                      lesson={lastLesson?.number}
                    />
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </section>
  );
}

function Leaves({ area, at, lesson }) {
  const List = area.ordered ? 'ol' : 'ul';
  return (
    <List className="map__leaves" role="list">
      {area.leaves.map((leaf) => (
        <li key={leaf.id} className={`map__leaf${leaf.id === at ? ' is-last' : ''}`}>
          <Link to={leaf.to}>
            <span
              className={`map__mark${leaf.ko ? ' map__mark--ko' : ''}`}
              lang={leaf.ko ? 'ko' : undefined}
              aria-hidden="true"
            >
              {typeof leaf.mark === 'number' ? num(leaf.mark) : leaf.mark}
            </span>
            <span className="map__leaf-text">
              <span className="map__label">{leaf.label}</span>{' '}
              {leaf.does && <span className="map__does">{leaf.does}</span>}{' '}
              {leaf.id === at && (
                <span className="map__at">{t('You left off here, in lesson {lesson}', { lesson })}</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </List>
  );
}
