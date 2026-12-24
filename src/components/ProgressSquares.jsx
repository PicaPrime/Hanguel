// Lesson progress as a row of practice squares: ruled for new, outlined in blue
// while learning, filled with ink once known.
import { isLetterItem, letterSay } from '../data/lessons.js';
import { num, t } from '../i18n/index.js';
import { stage } from '../lib/srs.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { NoVoice, useSilent, useTold } from './SayButton.jsx';

export default function ProgressSquares({ items, records, size = 'sm' }) {
  const stages = items.map((i) => stage(records[i.id]));
  const { speak } = useSpeech();
  const silent = useSilent();
  const [told, tell] = useTold();
  const known = stages.filter((s) => s === 'known').length;
  return (
    <div className={`psq psq--${size}`}>
      <span className="sr-only">{t('{known} of {total} known', { known, total: items.length })}</span>
      {/* Tapping a square says it. This is a summary, so the squares stay out of the tab order: the same
          letters have proper sound buttons on the Letters pages. */}
      {items.map((item, i) => (
        <span
          key={item.id}
          className={`psq__cell psq__cell--${stages[i]}`}
          lang="ko"
          aria-hidden="true"
          onClick={() => {
            const text = isLetterItem(item) ? letterSay(item.hangul) : item.syllable;
            if (!text) return; // ㅇ is silent
            if (silent) tell();
            else speak(text);
          }}
        >
          {item.hangul}
        </span>
      ))}
      {told && <NoVoice />}
    </div>
  );
}

/** What the three kinds of square mean. Pass counts to show how many of each. */
export function ProgressLegend({ counts }) {
  const keys = [
    ['known', t('known')],
    ['learning', t('learning')],
    ['new', t('not started')],
  ];
  return (
    <p className="psq__legend">
      {keys.map(([k, label]) => (
        <span key={k} className="psq__legend-item">
          <span className={`psq__cell psq__cell--${k} psq__swatch`} aria-hidden="true" />
          {counts ? `${num(counts[k])} ${label}` : label}
        </span>
      ))}
    </p>
  );
}
