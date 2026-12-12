import { useEffect, useState } from 'react';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { installOnDevice, onDeviceStatus, recognitionSupported } from '../speech/useRecognizer.js';
import { useProgress } from '../state/ProgressContext.jsx';

const MIC_TEST = {
  id: 'test',
  kind: 'word',
  hangul: '안녕하세요',
  syllable: '안녕하세요',
  roman: 'an-nyeong-ha-se-yo',
  speech: [],
};

const HELP = [
  {
    os: 'windows',
    name: 'Windows',
    text: 'Settings → Time & language → Speech → Manage voices → Add voices → Korean, then restart the browser. Microsoft Edge has natural Korean voices built in.',
  },
  {
    os: 'android',
    name: 'Android',
    text: 'Settings → search “Text-to-speech” → Preferred engine: Speech Services by Google → gear icon → Install voice data → Korean (한국어). Then reload this page.',
  },
  {
    os: 'ios',
    name: 'iPhone / iPad',
    text: 'Settings → Accessibility → Spoken Content → Voices → Korean → download a voice such as Yuna. Turn off Silent mode.',
  },
  {
    os: 'mac',
    name: 'Mac',
    text: 'System Settings → Accessibility → Spoken Content → System voice → Manage voices → Korean.',
  },
];

const detectOS = () => {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua) || (/mac/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/mac/i.test(ua)) return 'mac';
  if (/windows/i.test(ua)) return 'windows';
  return '';
};

export default function Settings() {
  const { settings, updateSettings, resetProgress } = useProgress();
  const { status, voices, voice, setVoice, speak } = useSpeech();
  const [device, setDevice] = useState('checking');
  const [confirmReset, setConfirmReset] = useState(false);
  const [os] = useState(detectOS);

  useEffect(() => {
    onDeviceStatus().then(setDevice);
  }, []);

  const statusText = {
    checking: 'Looking for a Korean voice…',
    ready: `Korean voice: ${voice?.name ?? ''}`,
    'no-korean': 'No Korean voice on this device.',
    unsupported: 'This browser can’t play speech.',
  }[status];

  return (
    <div className="settings">
      <h1>Voice &amp; settings</h1>

      <section id="voice" className="panel" aria-labelledby="voice-title">
        <h2 id="voice-title">Listening: the Korean voice</h2>
        <p
          className={`status-line status-line--${status === 'ready' ? 'good' : status === 'checking' ? 'wait' : 'bad'}`}
        >
          {statusText}
        </p>
        {voices.length > 1 && (
          <p className="field">
            <label htmlFor="voice-select">Voice</label>
            <select id="voice-select" value={voice?.voiceURI ?? ''} onChange={(e) => setVoice(e.target.value)}>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                </option>
              ))}
            </select>
          </p>
        )}
        <p className="field">
          <label htmlFor="rate">Speed: {settings.rate.toFixed(2)}×</label>
          <input
            id="rate"
            type="range"
            min="0.5"
            max="1.2"
            step="0.05"
            value={settings.rate}
            onChange={(e) => updateSettings({ rate: Number(e.target.value) })}
          />
        </p>
        {status === 'ready' ? (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => speak('안녕하세요. 아이, 오이, 우유, 여우.')}
          >
            Test the voice
          </button>
        ) : (
          <p className="note">Nothing to test yet. Add a Korean voice using the steps below, then reload this page.</p>
        )}
        {/* Open by default when it's needed: that's why the learner came here. */}
        <details className="help" open={status === 'no-korean' || status === 'unsupported' || undefined}>
          <summary>No sound? How to add a Korean voice</summary>
          <ul>
            {[...HELP]
              .sort((a, b) => (b.os === os) - (a.os === os))
              .map((h) => (
                <li key={h.os}>
                  <b>
                    {h.name}
                    {h.os === os ? ' (this device)' : ''}:
                  </b>{' '}
                  {h.text}
                </li>
              ))}
            <li>
              Chrome and Edge on a computer usually have a Korean voice already, so trying one of them is the quickest
              fix.
            </li>
          </ul>
        </details>
      </section>

      <section className="panel" aria-labelledby="mic-title">
        <h2 id="mic-title">Speaking: the microphone</h2>
        {recognitionSupported ? (
          <>
            <p>
              Say <strong lang="ko">안녕하세요</strong> (hello) to check that your microphone and Korean recognition
              work.
            </p>
            <SpeakCheck item={MIC_TEST} />
          </>
        ) : (
          <p className="note">
            This browser has no speech recognition (Firefox doesn’t support it). Speaking questions will ask you to
            record yourself and compare. For automatic checking, use Chrome, Edge or Safari.
          </p>
        )}
        <p className="privacy">
          Privacy: to turn your voice into text, Chrome sends it to Google, Edge to Microsoft and Safari to Apple,
          unless you switch on offline recognition below. Recordings you make for comparison stay in this tab and are
          never uploaded.
        </p>
        {device !== 'unsupported' && device !== 'checking' && (
          <div className="ondevice">
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.onDevice}
                disabled={device !== 'available'}
                onChange={(e) => updateSettings({ onDevice: e.target.checked })}
              />{' '}
              Recognise speech on this device (offline, nothing sent)
            </label>
            {device === 'downloadable' && (
              <button
                type="button"
                className="btn btn--quiet btn--small"
                onClick={async () => {
                  setDevice('downloading');
                  const ok = await installOnDevice();
                  setDevice(ok ? 'available' : await onDeviceStatus());
                }}
              >
                Download the Korean speech model
              </button>
            )}
            {device === 'downloading' && <span className="note">Downloading…</span>}
          </div>
        )}
      </section>

      <section id="practice" className="panel" aria-labelledby="practice-title">
        <h2 id="practice-title">Practice questions</h2>
        <p>Leave out the questions you can’t do where you usually practise. This is kept until you change it.</p>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.noMic}
            onChange={(e) => updateSettings({ noMic: e.target.checked })}
          />{' '}
          Leave out speaking questions
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.noAudio}
            onChange={(e) => updateSettings({ noAudio: e.target.checked })}
          />{' '}
          Leave out listening questions, and don’t read answers aloud
        </label>
      </section>

      <section className="panel" aria-labelledby="type-title">
        <h2 id="type-title">Typing Korean</h2>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.onScreenKeys}
            onChange={(e) => updateSettings({ onScreenKeys: e.target.checked })}
          />{' '}
          Show the on-screen Korean keyboard (hides the phone keyboard)
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.qwertyMap}
            onChange={(e) => updateSettings({ qwertyMap: e.target.checked })}
          />{' '}
          Type Korean with an English keyboard (r = ㄱ, k = ㅏ, d = ㅇ…)
        </label>
        <p className="hint">
          Turn the second option off if you have a Korean keyboard installed on your computer or phone.
        </p>
      </section>

      <section className="panel" aria-labelledby="data-title">
        <h2 id="data-title">Your progress</h2>
        <p>Progress is saved in this browser on this device. Clearing browser data removes it.</p>
        {confirmReset ? (
          <div className="confirm" role="alertdialog" aria-labelledby="reset-q">
            <p id="reset-q">Reset all progress, review schedules and homework? This can’t be undone.</p>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
            >
              Reset progress
            </button>
            <button type="button" className="btn btn--quiet" onClick={() => setConfirmReset(false)}>
              Keep my progress
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn--quiet" onClick={() => setConfirmReset(true)}>
            Reset progress…
          </button>
        )}
      </section>
    </div>
  );
}
