// Flip cards: read the word first, then flip to check the sound and meaning.
import { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router';
import { ChevronLeft, ChevronRight, ShuffleIcon } from '../components/Icons.jsx';
import { SayPair } from '../components/SayButton.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { num, t } from '../i18n/index.js';
import { decompose, ROM_JUNG, romanize } from '../lib/hangul.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { useProgress } from '../state/ProgressContext.jsx';

const FILTERS = [
  { id: 'all', label: t('All') },
  { id: 'core', label: t('Core') },
  { id: 'extra', label: t('Extra') },
  { id: 'review', label: t('From earlier lessons') },
];

export default function LessonWords() {
  const { lesson, items } = useOutletContext();
  const { record, settings } = useProgress();
  const { speak, canSay } = useSpeech();
  const [params, setParams] = useSearchParams();
  const hasCore = items.some((i) => i.source === 'core');
  const filters = FILTERS.filter((f) => f.id === 'all' || items.some((i) => i.source === f.id));
  const asked = params.get('show');
  const filter = hasCore && filters.some((f) => f.id === asked) ? asked : 'all';
  const words = useMemo(
    () => items.filter((i) => i.kind === 'word' && (filter === 'all' || i.source === filter)),
    [items, filter],
  );
  const [order, setOrder] = useState(() => words.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [open, setOpen] = useState(false);
  // Meanings in the list stay hidden until that card has been opened, so the list can't give answers away.
  const [seen, setSeen] = useState(() => new Set());
  const [graded, setGraded] = useState(() => new Map()); // word id → knew it?

  useEffect(() => {
    setOrder(words.map((_, i) => i));
    setPos(0);
    setOpen(false);
  }, [words]);

  const word = words[order[pos]] ?? words[0];
  const go = (d) => {
    setPos((p) => (p + d + order.length) % order.length);
    setOpen(false);
  };
  const flip = () => {
    // Side effects stay out of the state updater: React may run updaters during render.
    if (!open) {
      // Only with a real Korean voice, and never when answers aren't to be read aloud.
      if (canSay(word.hangul) && !settings.noAudio) speak(word.hangul);
      setSeen((s) => new Set(s).add(word.id));
    }
    setOpen(!open);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!word) return <p>{t('No words in this lesson yet.')}</p>;

  const grade = (knew) => {
    if (!graded.has(word.id)) record(word.id, knew, { soft: true });
    setGraded((g) => new Map(g).set(word.id, knew));
    go(1);
  };

  return (
    <div className="words">
      {hasCore && (
        <div className="segmented" role="group" aria-label={t('Which words to show')}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={filter === f.id ? 'is-on' : ''}
              aria-pressed={filter === f.id}
              onClick={() => setParams(f.id === 'all' ? {} : { show: f.id }, { replace: true })}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      <div className={`flash${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className="flash__face"
          onClick={flip}
          aria-expanded={open}
          aria-label={
            open
              ? t('{hangul}, card open. Tap to close.', { hangul: word.hangul })
              : t('{hangul}. Try to read it, then tap to check.', { hangul: word.hangul })
          }
        >
          <span className="flash__count">
            {num(pos + 1)} / {num(order.length)}
          </span>
          <span className="flash__word" lang="ko">
            {word.hangul}
          </span>
          {!open && <span className="flash__hint">{t('Read it, then tap to check')}</span>}
          {open && (
            <span className="flash__back">
              <span className="flash__rom">{word.roman}</span>
              <span className="flash__meaning">{word.meaning}</span>
              <span className="flash__parts">
                {[...word.hangul].map((s, i) => {
                  const p = decompose(s);
                  return (
                    <span key={i} className="part-chip" lang="ko">
                      <b>{s}</b> = {p.cho} + <b>{p.jung}</b>
                      {p.jong ? ` + ${p.jong}` : ''} [{p.jong ? romanize(s) : ROM_JUNG[p.jung]}]
                    </span>
                  );
                })}
              </span>
              {word.note && <span className="flash__note">{word.note}</span>}
            </span>
          )}
        </button>
        <div className="flash__tools">
          <SayPair text={word.hangul} />
          {word.source === 'extra' && hasCore && <span className="tag">{t('Extra word')}</span>}
          {word.source === 'review' && <span className="tag">{t('From Lesson {id}', { id: word.lessonId })}</span>}
        </div>
        {open && (
          <div className="flash__grade" role="group" aria-label={t('Did you read it right?')}>
            <p className="flash__grade-q">{t('Did you read it right?')}</p>
            <button type="button" className="btn btn--quiet" onClick={() => grade(false)}>
              {t('Not yet')}
            </button>
            <button type="button" className="btn btn--primary" onClick={() => grade(true)}>
              {t('I knew it')}
            </button>
          </div>
        )}
      </div>

      <div className="words__nav">
        <button type="button" className="btn btn--quiet" onClick={() => go(-1)}>
          <ChevronLeft /> {t('Previous')}
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={t('Shuffle the cards')}
          title={t('Shuffle')}
          onClick={() => {
            setOrder((o) => [...o].sort(() => Math.random() - 0.5));
            setPos(0);
            setOpen(false);
          }}
        >
          <ShuffleIcon />
        </button>
        {/* While the card asks for a grade, that is the main action; Next steps back. */}
        <button type="button" className={`btn ${open ? 'btn--quiet' : 'btn--primary'}`} onClick={() => go(1)}>
          {t('Next')} <ChevronRight />
        </button>
      </div>

      <section className="panel" aria-labelledby="word-say">
        <h2 id="word-say">{t('Say it')}</h2>
        <SpeakCheck
          key={word.id}
          item={word}
          compact
          onDone={(r) => r.correct && record(word.id, true, { soft: true })}
        />
      </section>

      <section aria-labelledby="all-words" className="word-grid-wrap">
        <h2 id="all-words">{t('All words')}</h2>
        <p className="hint">{t('A meaning shows here once you’ve opened that card.')}</p>
        <div className="word-grid">
          {order.map((wi, i) => {
            const w = words[wi];
            return (
              <button
                key={w.id}
                type="button"
                className={`word-tile${i === pos ? ' is-on' : ''}${graded.get(w.id) === true ? ' is-known' : ''}`}
                onClick={() => {
                  setPos(i);
                  setOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span lang="ko">{w.hangul}</span>
                <small>{seen.has(w.id) ? w.meaning : '\u00a0'}</small>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
