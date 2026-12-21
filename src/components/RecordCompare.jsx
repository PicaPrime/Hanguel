// Shadowing: hear the model, record yourself, play both back and judge.
// Used on its own and as the fallback when speech recognition isn't available.
import { t, tx } from '../i18n/index.js';
import { romanize } from '../lib/hangul.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { useRecorder } from '../speech/useRecorder.js';
import { MicIcon, PlayIcon, SpeakerIcon, StopIcon } from './Icons.jsx';

export default function RecordCompare({ text, onDone }) {
  const { speak, canSay } = useSpeech();
  const audible = canSay(text);
  const rec = useRecorder({ maxSeconds: 4 });
  const sound = romanize(text);

  const playBoth = async () => {
    await speak(text);
    await new Promise((r) => setTimeout(r, 300));
    await rec.play();
  };

  if (!rec.supported) {
    return (
      <p className="note">
        {audible
          ? t('This browser can’t record audio. Say the word out loud after the model voice instead.')
          : t('This browser can’t record audio. Say the word out loud instead: [{sound}].', { sound })}
      </p>
    );
  }

  return (
    <div className="record">
      {!audible && (
        <p className="hint">
          {tx('No Korean voice to compare with, so read it as {sound}, then play yours back.', {
            sound: <strong>[{sound}]</strong>,
          })}
        </p>
      )}
      <div className="record__buttons">
        {audible && (
          <button type="button" className="btn btn--quiet" onClick={() => speak(text)}>
            <SpeakerIcon /> {t('Hear it')}
          </button>
        )}
        {rec.recording ? (
          <button type="button" className="btn btn--live" onClick={rec.stop}>
            <StopIcon /> {t('Stop')}
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={rec.start}>
            <MicIcon /> {rec.url ? t('Record again') : t('Record yourself')}
          </button>
        )}
        {rec.url && !rec.recording && (
          <>
            <button type="button" className="btn btn--quiet" onClick={rec.play}>
              <PlayIcon /> {t('Play mine')}
            </button>
            {audible && (
              <button type="button" className="btn btn--quiet" onClick={playBoth}>
                <PlayIcon /> {t('Model, then mine')}
              </button>
            )}
          </>
        )}
      </div>
      {rec.recording && (
        <p className="record__live" role="status">
          <span className="pulse" aria-hidden="true" />{' '}
          {tx('Recording… say {word}', { word: <span lang="ko">{text}</span> })}
        </p>
      )}
      {rec.error && (
        <p className="note note--error" role="alert">
          {rec.error}
        </p>
      )}
      {rec.url && !rec.recording && onDone && (
        <div className="record__judge">
          <span>
            {audible ? t('Did yours sound like the model?') : t('Did yours sound like [{sound}]?', { sound })}
          </span>
          <button type="button" className="btn btn--good" onClick={() => onDone({ correct: true, soft: true })}>
            {t('Sounded the same')}
          </button>
          <button type="button" className="btn btn--quiet" onClick={() => onDone({ correct: false })}>
            {t('Not yet')}
          </button>
        </div>
      )}
    </div>
  );
}
