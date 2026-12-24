// Say a word out loud and get checked by speech recognition. Shows what was
// heard, how it differs, and lets you retry, listen, or record yourself instead.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { t, tx } from '../i18n/index.js';
import { checkSpeech } from '../lib/match.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { RECOGNITION_ERRORS, useRecognizer } from '../speech/useRecognizer.js';
import { useProgress } from '../state/ProgressContext.jsx';
import { CheckIcon, MicIcon, SpeakerIcon, StopIcon } from './Icons.jsx';
import RecordCompare from './RecordCompare.jsx';

// Errors where the microphone itself can't be used, and where only the recogniser can't.
const MIC_BLOCKED = ['not-allowed', 'audio-capture'];
const NO_RECOGNISER = ['service-not-allowed', 'language-not-supported', 'phrases-not-supported', 'network'];
const NOTE_KEY = 'hangeul-mic-note';

const noteSeen = () => {
  try {
    return localStorage.getItem(NOTE_KEY) === '1';
  } catch {
    return true;
  }
};

/**
 * With `repeat`, the same word is said several times: the microphone stays on offer after a right answer.
 * With `noSkip`, a microphone that can't be used offers no Skip (which counts as a miss): the screen
 * around it has its own way past.
 */
export default function SpeakCheck({ item, onDone, onBlocked, compact = false, repeat = false, noSkip = false }) {
  const { settings } = useProgress();
  const { speak, stop, canSay } = useSpeech();
  const rec = useRecognizer({ onDevice: settings.onDevice });
  const [result, setResult] = useState(null);
  const [tries, setTries] = useState(0);
  const [marks, setMarks] = useState(0); // times the learner marked it themselves
  const [fallback, setFallback] = useState(false);
  const [showNote] = useState(() => !noteSeen());
  const target = item.kind === 'word' ? item.hangul : item.syllable;
  const micBlocked = MIC_BLOCKED.includes(rec.error);
  const noRecogniser = NO_RECOGNISER.includes(rec.error);

  useEffect(() => {
    if (micBlocked) onBlocked?.();
  }, [micBlocked, onBlocked]);

  const markDone = (r) => {
    if (repeat) {
      setResult(null);
      setMarks((m) => m + 1);
    }
    onDone(r);
  };

  if (!rec.supported || fallback) {
    return (
      <div className="speak">
        {!rec.supported && (
          <p className="note">
            {t(
              'This browser can’t check your speech (Firefox has no speech recognition). Record yourself and compare instead, or open the app in Chrome or Edge.',
            )}
          </p>
        )}
        {/* A new key asks for a new recording before the next one counts. */}
        <RecordCompare key={marks} text={target} onDone={onDone && markDone} />
      </div>
    );
  }

  const listen = async () => {
    setResult(null);
    stop(); // so the microphone doesn't hear the app's own voice
    try {
      localStorage.setItem(NOTE_KEY, '1');
    } catch {
      /* private mode: the note just shows again */
    }
    const alts = await rec.listen();
    if (!alts.length) return;
    const r = checkSpeech(alts, item);
    setResult(r);
    setTries((t) => t + 1);
    if (r.status === 'correct') onDone?.({ correct: true, heard: r.heard, firstTry: tries === 0 });
  };

  const errorText = rec.error
    ? (RECOGNITION_ERRORS[rec.error] ?? t('Speech recognition stopped ({error}).', { error: rec.error }))
    : '';

  return (
    <div className={`speak${compact ? ' speak--compact' : ''}`}>
      <div className="speak__controls">
        {rec.listening ? (
          <button type="button" className="mic is-listening" onClick={rec.stop} aria-label={t('Stop listening')}>
            <StopIcon width={28} height={28} />
          </button>
        ) : (
          <button
            type="button"
            className="mic"
            onClick={listen}
            disabled={result?.status === 'correct' && !!onDone && !repeat}
            aria-label={t('Start speaking: say {target}', { target })}
          >
            <MicIcon width={28} height={28} />
          </button>
        )}
        <div className="speak__status" role="status" aria-live="polite">
          {rec.listening && (
            <>
              {tx('<strong>Listening…</strong> say {word}', {
                strong: <strong />,
                word: <span lang="ko">{target}</span>,
              })}
              {rec.interim && (
                <span className="speak__interim" lang="ko">
                  {' '}
                  “{rec.interim}”
                </span>
              )}
            </>
          )}
          {!rec.listening && !result && !errorText && (
            <span>{compact ? t('Tap the mic and say it.') : t('Tap the microphone, then say the word clearly.')}</span>
          )}
          {!rec.listening && result?.status === 'correct' && (
            <span className="speak__ok">
              <CheckIcon /> {tx('Heard {word}. That’s it.', { word: <span lang="ko">“{result.heard}”</span> })}
            </span>
          )}
          {!rec.listening && result && result.status !== 'correct' && (
            <span className={result.status === 'close' ? 'speak__close' : 'speak__miss'}>
              {result.status === 'close' ? t('Almost.') : t('Not quite.')}{' '}
              {tx('Heard {word}.', {
                word: (
                  <>
                    <span lang="ko">“{result.heard}”</span>
                    {result.heardRoman && ` (${result.heardRoman})`}
                  </>
                ),
              })}
              {result.detail && ` ${result.detail}`}
            </span>
          )}
          {!rec.listening && errorText && <span className="speak__err">{errorText}</span>}
        </div>
      </div>

      {showNote && !result && !errorText && (
        <p className="hint speak__privacy">
          {tx(
            'Chrome and Edge send what you say to Google or Microsoft to turn it into text. <link>Privacy and offline options</link>',
            { link: <Link to="/settings#mic-title" /> },
          )}
        </p>
      )}

      {!rec.listening && micBlocked && (
        <div className="speak__actions">
          {onDone && (
            <>
              <button
                type="button"
                className="btn btn--primary btn--small"
                onClick={() => markDone({ correct: true, soft: true })}
              >
                <CheckIcon width={18} height={18} /> {t('I read it aloud')}
              </button>
              {!repeat && !noSkip && (
                <button type="button" className="btn btn--quiet btn--small" onClick={() => onDone({ correct: false })}>
                  {t('Skip')}
                </button>
              )}
            </>
          )}
          <button type="button" className="btn btn--quiet btn--small" onClick={listen}>
            <MicIcon width={18} height={18} /> {t('Try the microphone again')}
          </button>
        </div>
      )}

      {!rec.listening && noRecogniser && (
        <div className="speak__actions">
          <button type="button" className="btn btn--primary btn--small" onClick={() => setFallback(true)}>
            <MicIcon width={18} height={18} /> {t('Record yourself instead')}
          </button>
          {onDone && !repeat && !noSkip && (
            <button type="button" className="btn btn--quiet btn--small" onClick={() => onDone({ correct: false })}>
              {t('Skip')}
            </button>
          )}
        </div>
      )}

      {!rec.listening && !micBlocked && !noRecogniser && (result || errorText) && result?.status !== 'correct' && (
        <div className="speak__actions">
          <button type="button" className="btn btn--primary btn--small" onClick={listen}>
            <MicIcon width={18} height={18} /> {t('Try again')}
          </button>
          {canSay(target) && (
            <button type="button" className="btn btn--quiet btn--small" onClick={() => speak(target)}>
              <SpeakerIcon width={18} height={18} /> {t('Hear it')}
            </button>
          )}
          <details className="speak__more">
            <summary>{t('More options')}</summary>
            <div className="speak__more-list">
              <button type="button" className="btn btn--quiet btn--small" onClick={() => setFallback(true)}>
                {t('Record and compare')}
              </button>
              {onDone && (
                <>
                  <button
                    type="button"
                    className="btn btn--quiet btn--small"
                    onClick={() => markDone({ correct: true, soft: true })}
                  >
                    {t('I said it right')}
                  </button>
                  {!repeat && (
                    <button
                      type="button"
                      className="btn btn--quiet btn--small"
                      onClick={() => onDone({ correct: false })}
                    >
                      {t('Skip')}
                    </button>
                  )}
                </>
              )}
            </div>
            {onDone && (
              <p className="hint">
                {t('Speech engines struggle with single syllables. Mark it right if you’re sure.')}
              </p>
            )}
          </details>
        </div>
      )}
    </div>
  );
}
