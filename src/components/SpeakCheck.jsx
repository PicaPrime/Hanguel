// Say a word out loud and get checked by speech recognition. Shows what was
// heard, how it differs, and lets you retry, listen, or record yourself instead.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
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

export default function SpeakCheck({ item, onDone, onBlocked, compact = false }) {
  const { settings } = useProgress();
  const { speak, audible } = useSpeech();
  const rec = useRecognizer({ onDevice: settings.onDevice });
  const [result, setResult] = useState(null);
  const [tries, setTries] = useState(0);
  const [fallback, setFallback] = useState(false);
  const [showNote] = useState(() => !noteSeen());
  const target = item.kind === 'vowel' ? item.syllable : item.hangul;
  const micBlocked = MIC_BLOCKED.includes(rec.error);
  const noRecogniser = NO_RECOGNISER.includes(rec.error);

  useEffect(() => {
    if (micBlocked) onBlocked?.();
  }, [micBlocked, onBlocked]);

  if (!rec.supported || fallback) {
    return (
      <div className="speak">
        {!rec.supported && (
          <p className="note">
            This browser can’t check your speech (Firefox has no speech recognition). Record yourself and compare
            instead, or open the app in Chrome or Edge.
          </p>
        )}
        <RecordCompare text={target} onDone={onDone} />
      </div>
    );
  }

  const listen = async () => {
    setResult(null);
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

  const errorText = rec.error ? (RECOGNITION_ERRORS[rec.error] ?? `Speech recognition stopped (${rec.error}).`) : '';

  return (
    <div className={`speak${compact ? ' speak--compact' : ''}`}>
      <div className="speak__controls">
        {rec.listening ? (
          <button type="button" className="mic is-listening" onClick={rec.stop} aria-label="Stop listening">
            <StopIcon width={28} height={28} />
          </button>
        ) : (
          <button
            type="button"
            className="mic"
            onClick={listen}
            disabled={result?.status === 'correct' && !!onDone}
            aria-label={`Start speaking: say ${target}`}
          >
            <MicIcon width={28} height={28} />
          </button>
        )}
        <div className="speak__status" role="status" aria-live="polite">
          {rec.listening && (
            <>
              <strong>Listening…</strong> say <span lang="ko">{target}</span>
              {rec.interim && (
                <span className="speak__interim" lang="ko">
                  {' '}
                  “{rec.interim}”
                </span>
              )}
            </>
          )}
          {!rec.listening && !result && !errorText && (
            <span>{compact ? 'Tap the mic and say it.' : 'Tap the microphone, then say the word clearly.'}</span>
          )}
          {!rec.listening && result?.status === 'correct' && (
            <span className="speak__ok">
              <CheckIcon /> Heard <span lang="ko">“{result.heard}”</span>. That’s it.
            </span>
          )}
          {!rec.listening && result && result.status !== 'correct' && (
            <span className={result.status === 'close' ? 'speak__close' : 'speak__miss'}>
              {result.status === 'close' ? 'Almost. ' : 'Not quite. '}
              Heard <span lang="ko">“{result.heard}”</span>
              {result.heardRoman ? ` (${result.heardRoman})` : ''}.{result.detail ? ` ${result.detail}` : ''}
            </span>
          )}
          {!rec.listening && errorText && <span className="speak__err">{errorText}</span>}
        </div>
      </div>

      {showNote && !result && !errorText && (
        <p className="hint speak__privacy">
          Chrome and Edge send what you say to Google or Microsoft to turn it into text.{' '}
          <Link to="/settings#mic-title">Privacy and offline options</Link>
        </p>
      )}

      {!rec.listening && micBlocked && (
        <div className="speak__actions">
          {onDone && (
            <>
              <button
                type="button"
                className="btn btn--primary btn--small"
                onClick={() => onDone({ correct: true, soft: true })}
              >
                <CheckIcon width={18} height={18} /> I read it aloud
              </button>
              <button type="button" className="btn btn--quiet btn--small" onClick={() => onDone({ correct: false })}>
                Skip
              </button>
            </>
          )}
          <button type="button" className="btn btn--quiet btn--small" onClick={listen}>
            <MicIcon width={18} height={18} /> Try the microphone again
          </button>
        </div>
      )}

      {!rec.listening && noRecogniser && (
        <div className="speak__actions">
          <button type="button" className="btn btn--primary btn--small" onClick={() => setFallback(true)}>
            <MicIcon width={18} height={18} /> Record yourself instead
          </button>
          {onDone && (
            <button type="button" className="btn btn--quiet btn--small" onClick={() => onDone({ correct: false })}>
              Skip
            </button>
          )}
        </div>
      )}

      {!rec.listening && !micBlocked && !noRecogniser && (result || errorText) && result?.status !== 'correct' && (
        <div className="speak__actions">
          <button type="button" className="btn btn--primary btn--small" onClick={listen}>
            <MicIcon width={18} height={18} /> Try again
          </button>
          {audible && (
            <button type="button" className="btn btn--quiet btn--small" onClick={() => speak(target)}>
              <SpeakerIcon width={18} height={18} /> Hear it
            </button>
          )}
          <details className="speak__more">
            <summary>More options</summary>
            <div className="speak__more-list">
              <button type="button" className="btn btn--quiet btn--small" onClick={() => setFallback(true)}>
                Record and compare
              </button>
              {onDone && (
                <>
                  <button
                    type="button"
                    className="btn btn--quiet btn--small"
                    onClick={() => onDone({ correct: true, soft: true })}
                  >
                    I said it right
                  </button>
                  <button
                    type="button"
                    className="btn btn--quiet btn--small"
                    onClick={() => onDone({ correct: false })}
                  >
                    Skip
                  </button>
                </>
              )}
            </div>
            {onDone && (
              <p className="hint">Speech engines struggle with single syllables. Mark it right if you’re sure.</p>
            )}
          </details>
        </div>
      )}
    </div>
  );
}
