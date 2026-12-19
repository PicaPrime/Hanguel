// Simple lip drawings for each vowel shape.
import { t } from '../i18n/index.js';
const SHAPES = {
  wide: { rx: 30, ry: 24, irx: 22, iry: 17, teeth: false },
  relaxed: { rx: 30, ry: 15, irx: 22, iry: 9, teeth: false },
  round: { rx: 17, ry: 16, irx: 9, iry: 8, teeth: false },
  pursed: { rx: 13, ry: 13, irx: 5, iry: 5, teeth: false },
  flat: { rx: 36, ry: 8, irx: 30, iry: 3, teeth: true },
  smile: { rx: 38, ry: 12, irx: 31, iry: 6, teeth: true },
};

const NAMES = {
  wide: t('wide open'),
  relaxed: t('relaxed, half open'),
  round: t('small and round'),
  pursed: t('tight and pushed forward'),
  flat: t('flat and stretched'),
  smile: t('wide smile'),
};

function Lips({ shape }) {
  const s = SHAPES[shape];
  const smile = shape === 'smile' || shape === 'flat';
  return (
    <svg viewBox="0 0 100 60" className="mouth__svg" aria-hidden="true">
      {smile ? (
        <path
          d={`M${50 - s.rx} 30 Q50 ${30 + s.ry * 2.2} ${50 + s.rx} 30 Q50 ${30 - s.ry * 0.9} ${50 - s.rx} 30Z`}
          className="mouth__lip"
        />
      ) : (
        <ellipse cx="50" cy="30" rx={s.rx} ry={s.ry} className="mouth__lip" />
      )}
      {smile ? (
        <path
          d={`M${50 - s.irx} 31 Q50 ${31 + s.iry * 2.4} ${50 + s.irx} 31 Q50 ${31 - s.iry * 0.4} ${50 - s.irx} 31Z`}
          className="mouth__inside"
        />
      ) : (
        <ellipse cx="50" cy="30" rx={s.irx} ry={s.iry} className="mouth__inside" />
      )}
      {s.teeth && (
        <rect x={50 - s.irx * 0.75} y="29" width={s.irx * 1.5} height="4" rx="1.5" className="mouth__teeth" />
      )}
      {shape === 'pursed' && <path d="M50 12v-6M38 16l-4-5M62 16l4-5" className="mouth__push" />}
    </svg>
  );
}

export default function MouthShape({ mouth }) {
  if (!mouth) return null;
  return (
    <figure className="mouth">
      <div className="mouth__row">
        {mouth.shapes.map((shape, i) => (
          <span key={i} className="mouth__step">
            {i > 0 && (
              <span className="mouth__then" aria-hidden="true">
                {t('then')}
              </span>
            )}
            <Lips shape={shape} />
          </span>
        ))}
      </div>
      <figcaption>
        <span className="sr-only">
          {t('Lips: {shapes}.', { shapes: mouth.shapes.map((s) => NAMES[s]).join(t(', then ')) })}{' '}
        </span>
        {mouth.label}
      </figcaption>
    </figure>
  );
}
