import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';
import ProgressSquares, { ProgressLegend } from '../components/ProgressSquares.jsx';
import { PRACTICE_MODES } from '../lib/questions.js';
import { isDue } from '../lib/srs.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { recognitionSupported } from '../speech/useRecognizer.js';
import { recordingSupported } from '../speech/useRecorder.js';
import { useProgress } from '../state/ProgressContext.jsx';

const SETS = [
  { id: 'both', label: 'Both' },
  { id: 'vowels', label: 'Letters' },
  { id: 'words', label: 'Words' },
];
const SIZES = [5, 10, 20];

export default function PracticeSetup() {
  const { lesson, items } = useOutletContext();
  const { items: records, settings, updateSettings } = useProgress();
  const { audible, status } = useSpeech();
  const navigate = useNavigate();
  const canSpeak = recognitionSupported || recordingSupported;

  // Why a mode can't be used right now, or '' when it can.
  const blocked = (id) => {
    if (id === 'speak' && !canSpeak) return 'This browser can’t use a microphone.';
    if (id === 'speak' && settings.noMic) return 'Speaking is turned off below.';
    if (id === 'listen' && settings.noAudio) return 'Listening is turned off below.';
    if (id === 'listen' && !audible && status !== 'checking') return 'Needs a Korean voice on this device.';
    return '';
  };
  const saved = settings.practice;
  const fallbackMode = audible ? 'mixed' : 'text';
  const [mode, setMode] = useState(saved && !blocked(saved.mode) ? saved.mode : fallbackMode);
  const [set, setSet] = useState(saved?.set ?? 'both');
  const [size, setSize] = useState(saved?.size ?? 10);
  // Everyone starts in one tap with sensible defaults; the options open on request.
  const [open, setOpen] = useState(false);
  const due = items.filter((i) => isDue(records[i.id])).length;
  const modeTitle = PRACTICE_MODES.find((m) => m.id === mode)?.title;

  const start = (e) => {
    e.preventDefault();
    updateSettings({ practice: { mode, set, size } });
    navigate(`/practice/${lesson.id}?mode=${mode}&set=${set}&n=${size}`);
  };

  const toggleOff = (key, modeId) => (e) => {
    updateSettings({ [key]: e.target.checked });
    if (e.target.checked && mode === modeId) setMode(fallbackMode);
  };

  return (
    <form className="setup" onSubmit={start}>
      <div className="setup__status">
        <ProgressSquares items={items.filter((i) => i.kind === 'vowel')} records={records} />
        <ProgressLegend />
        <p>
          {due > 0
            ? `${due} item${due > 1 ? 's are' : ' is'} due for review and will come first.`
            : 'Nothing due yet: you’ll get new and weaker items first.'}
        </p>
      </div>

      {!open ? (
        <div className="setup__quick">
          <p>
            <strong>{modeTitle}</strong>, {SETS.find((s) => s.id === set).label.toLowerCase()}
            {set === 'both' ? ' letters and words' : ''}, {size} questions.{' '}
            <button type="button" className="link-btn" onClick={() => setOpen(true)}>
              Change
            </button>
          </p>
          <button type="submit" className="btn btn--primary btn--large">
            Start {size} questions
          </button>
        </div>
      ) : (
        <>
          <fieldset className="setup__modes">
            <legend>How do you want to practise?</legend>
            {PRACTICE_MODES.map((m) => {
              const reason = blocked(m.id);
              return (
                <label key={m.id} className={`mode${mode === m.id ? ' is-on' : ''}${reason ? ' is-disabled' : ''}`}>
                  <input
                    type="radio"
                    name="mode"
                    value={m.id}
                    checked={mode === m.id}
                    disabled={!!reason}
                    onChange={() => setMode(m.id)}
                  />
                  <span className="mode__title">{m.title}</span>
                  <span className="mode__desc">
                    {m.description}
                    {reason && <span className="mode__why"> {reason}</span>}
                    {m.id === 'mixed' && !audible && status !== 'checking' && !settings.noAudio && (
                      <span className="mode__why"> Without a Korean voice, listening questions are left out.</span>
                    )}
                  </span>
                </label>
              );
            })}
            {!recognitionSupported && canSpeak && (
              <p className="note">
                This browser can’t check speech, so speaking questions ask you to record yourself and compare. Chrome
                and Edge can check it for you.
              </p>
            )}
          </fieldset>

          <fieldset className="setup__toggles">
            <legend>Leave out, on this device</legend>
            <label className="toggle">
              <input type="checkbox" checked={settings.noMic} onChange={toggleOff('noMic', 'speak')} /> Speaking
              questions
            </label>
            <label className="toggle">
              <input type="checkbox" checked={settings.noAudio} onChange={toggleOff('noAudio', 'listen')} /> Listening
              questions, and answers read aloud
            </label>
            <p className="hint">
              Kept until you change it, here or in <Link to="/settings#practice">Settings</Link>.
            </p>
          </fieldset>

          <div className="setup__row">
            <fieldset className="segmented-field">
              <legend>What to practise</legend>
              <div className="segmented">
                {SETS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={set === s.id ? 'is-on' : ''}
                    aria-pressed={set === s.id}
                    onClick={() => setSet(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="segmented-field">
              <legend>Questions</legend>
              <div className="segmented">
                {SIZES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={size === n ? 'is-on' : ''}
                    aria-pressed={size === n}
                    onClick={() => setSize(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <button type="submit" className="btn btn--primary btn--large">
            Start {size} questions
          </button>
        </>
      )}
    </form>
  );
}
