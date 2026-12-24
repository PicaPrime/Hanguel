// A word written one block per practice square, with the letters told apart:
// consonants in blue and vowels in ink, as in the stroke-order drawings.
import { blockStrokes } from '../lib/blocks.js';
import PracticeSquare from './PracticeSquare.jsx';
import { SaySquare } from './SayButton.jsx';

/** One block drawn to fill the practice square it's in. */
export function BlockDrawing({ block }) {
  return (
    <svg viewBox="0 0 100 100" className="blocks__svg" focusable="false" aria-hidden="true">
      {blockStrokes(block).map((s, j) => (
        <path key={j} d={s.d} className={`strokes__ink${s.part === 'vowel' ? '' : ' strokes__ink--ieung'}`} />
      ))}
    </svg>
  );
}

/**
 * `captions` puts a line under each block (its sound). With `say`, each block
 * reads itself aloud when tapped; leave it off while the word is a question.
 */
export default function WordBlocks({ text, captions, say = false, className = '' }) {
  const blocks = [...text];
  return (
    <div className={`blocks ${className}`} style={{ '--n': blocks.length }}>
      <span className="sr-only" lang="ko">
        {text}
      </span>
      {blocks.map((block, i) => {
        const drawing = <BlockDrawing block={block} />;
        return (
          <div key={i} className="blocks__item">
            {say ? (
              <SaySquare text={block} size="block">
                {drawing}
              </SaySquare>
            ) : (
              <PracticeSquare size="block">{drawing}</PracticeSquare>
            )}
            {captions && <span className="blocks__caption">{captions[i]}</span>}
          </div>
        );
      })}
    </div>
  );
}
