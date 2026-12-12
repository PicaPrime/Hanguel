// Shadowing: hear the model, record yourself, play both back and judge.
// Used on its own and as the fallback when speech recognition isn't available.
import { romanize } from '../lib/hangul.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { useRecorder } from '../speech/useRecorder.js';
import { MicIcon, PlayIcon, SpeakerIcon, StopIcon } from './Icons.jsx';

export default function RecordCompare({ text, onDone }) {
  const { speak, audible } = useSpeech();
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
        This browser can’t record audio. Say the word out loud{audible ? ' after the model voice' : `: [${sound}]`}{' '}
        instead.
      </p>
    );
  }

  return (
    <div className="record">
      {!audible && (
        <p className="hint">
          No Korean voice to compare with, so read it as <strong>[{sound}]</strong>, then play yours back.
        </p>
      )}
      <div className="record__buttons">
        {audible && (
          <button type="button" className="btn btn--quiet" onClick={() => speak(text)}>
            <SpeakerIcon /> Hear it
          </button>
        )}
        {rec.recording ? (
          <button type="button" className="btn btn--live" onClick={rec.stop}>
            <StopIcon /> Stop
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={rec.start}>
            <MicIcon /> {rec.url ? 'Record again' : 'Record yourself'}
          </button>
        )}
        {rec.url && !rec.recording && (
          <>
            <button type="button" className="btn btn--quiet" onClick={rec.play}>
              <PlayIcon /> Play mine
            </button>
            {audible && (
              <button type="button" className="btn btn--quiet" onClick={playBoth}>
                <PlayIcon /> Model, then mine
              </button>
            )}
          </>
        )}
      </div>
      {rec.recording && (
        <p className="record__live" role="status">
          <span className="pulse" aria-hidden="true" /> Recording… say <span lang="ko">{text}</span>
        </p>
      )}
      {rec.error && (
        <p className="note note--error" role="alert">
          {rec.error}
        </p>
      )}
      {rec.url && !rec.recording && onDone && (
        <div className="record__judge">
          <span>{audible ? 'Did yours sound like the model?' : `Did yours sound like [${sound}]?`}</span>
          <button type="button" className="btn btn--good" onClick={() => onDone({ correct: true, soft: true })}>
            Sounded the same
          </button>
          <button type="button" className="btn btn--quiet" onClick={() => onDone({ correct: false })}>
            Not yet
          </button>
        </div>
      )}
    </div>
  );
}
