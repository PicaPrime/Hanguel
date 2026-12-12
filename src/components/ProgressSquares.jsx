// Lesson progress as a row of practice squares: ruled for new, outlined in blue
// while learning, filled with ink once known.
import { stage } from '../lib/srs.js';

export default function ProgressSquares({ items, records, size = 'sm' }) {
  const stages = items.map((i) => stage(records[i.id]));
  const known = stages.filter((s) => s === 'known').length;
  return (
    <div className={`psq psq--${size}`} role="img" aria-label={`${known} of ${items.length} known`}>
      {items.map((item, i) => (
        <span key={item.id} className={`psq__cell psq__cell--${stages[i]}`} lang="ko" aria-hidden="true">
          {item.hangul}
        </span>
      ))}
    </div>
  );
}

/** What the three kinds of square mean. Pass counts to show how many of each. */
export function ProgressLegend({ counts }) {
  const keys = [
    ['known', 'known'],
    ['learning', 'learning'],
    ['new', 'not started'],
  ];
  return (
    <p className="psq__legend">
      {keys.map(([k, label]) => (
        <span key={k} className="psq__legend-item">
          <span className={`psq__cell psq__cell--${k} psq__swatch`} aria-hidden="true" />
          {counts ? `${counts[k]} ${label}` : label}
        </span>
      ))}
    </p>
  );
}
