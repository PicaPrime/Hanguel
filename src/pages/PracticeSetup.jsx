import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';
import ProgressSquares, { ProgressLegend } from '../components/ProgressSquares.jsx';
import { num, t, tn, tx } from '../i18n/index.js';
import { PRACTICE_MODES } from '../lib/questions.js';
import { isDue } from '../lib/srs.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { recognitionSupported } from '../speech/useRecognizer.js';
import { recordingSupported } from '../speech/useRecorder.js';
import { useProgress } from '../state/ProgressContext.jsx';

const SETS = [
  { id: 'both', label: t('Both') },
  { id: 'vowels', label: t('Letters') },
  { id: 'words', label: t('Words') },
];
// The same three inside a sentence.
const SET_NAMES = { both: t('both letters and words'), vowels: t('letters'), words: t('words') };
const SIZES = [5, 10, 20];

export default function PracticeSetup() {
  const { lesson, items } = useOutletContext();
  const { items: records, settings, updateSettings } = useProgress();
  const { audible, status } = useSpeech();
  const navigate = useNavigate();
  const canSpeak = recognitionSupported || recordingSupported;

  // Why a mode can't be used right now, or '' when it can.
  const blocked = (id) => {
    if (id === 'speak' && !canSpeak) return t('This browser can’t use a microphone.');
    if (id === 'speak' && settings.noMic) return t('Speaking is turned off below.');
    if (id === 'listen' && settings.noAudio) return t('Listening is turned off below.');
    if (id === 'listen' && !audible && status !== 'checking') return t('Needs a Korean voice on this device.');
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
        <ProgressSquares items={items.filter((i) => i.kind !== 'word')} records={records} />
        <ProgressLegend />
        <p>
          {due > 0
            ? tn(
                due,
                '{n} item is due for review and will come first.',
                '{n} items are due for review and will come first.',
              )
            : t('Nothing due yet: you’ll get new and weaker items first.')}
        </p>
      </div>

      {!open ? (
        <div className="setup__quick">
          <p>
            <strong>{modeTitle}</strong>, {SET_NAMES[set]}, {t('{n} questions.', { n: size })}{' '}
            <button type="button" className="link-btn" onClick={() => setOpen(true)}>
              {t('Change')}
            </button>
          </p>
          <button type="submit" className="btn btn--primary btn--large">
            {t('Start {size} questions', { size })}
          </button>
        </div>
      ) : (
        <>
          <fieldset className="setup__modes">
            <legend>{t('How do you want to practise?')}</legend>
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
                      <span className="mode__why">
                        {' '}
                        {t('Without a Korean voice, listening questions are left out.')}
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
            {!recognitionSupported && canSpeak && (
              <p className="note">
                {t(
                  'This browser can’t check speech, so speaking questions ask you to record yourself and compare. Chrome and Edge can check it for you.',
                )}
              </p>
            )}
          </fieldset>

          <fieldset className="setup__toggles">
            <legend>{t('Leave out, on this device')}</legend>
            <label className="toggle">
              <input type="checkbox" checked={settings.noMic} onChange={toggleOff('noMic', 'speak')} />{' '}
              {t('Speaking questions')}
            </label>
            <label className="toggle">
              <input type="checkbox" checked={settings.noAudio} onChange={toggleOff('noAudio', 'listen')} />{' '}
              {t('Listening questions, and answers read aloud')}
            </label>
            <p className="hint">
              {tx('Kept until you change it, here or in <link>Settings</link>.', {
                link: <Link to="/settings#practice" />,
              })}
            </p>
          </fieldset>

          <div className="setup__row">
            <fieldset className="segmented-field">
              <legend>{t('What to practise')}</legend>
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
              <legend>{t('Questions')}</legend>
              <div className="segmented">
                {SIZES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={size === n ? 'is-on' : ''}
                    aria-pressed={size === n}
                    onClick={() => setSize(n)}
                  >
                    {num(n)}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <button type="submit" className="btn btn--primary btn--large">
            {t('Start {size} questions', { size })}
          </button>
        </>
      )}
    </form>
  );
}
