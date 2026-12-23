import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import AccountPanel from '../components/AccountPanel.jsx';
import SpeakCheck from '../components/SpeakCheck.jsx';
import { num, t, tx } from '../i18n/index.js';
import { AUDIO_VOICES, audioVoice, hasClips } from '../lib/audio.js';
import { useSpeech } from '../speech/SpeechContext.jsx';
import { installOnDevice, onDeviceStatus, recognitionSupported } from '../speech/useRecognizer.js';
import { useAccount } from '../state/AccountContext.jsx';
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
    name: t('Windows'),
    text: t(
      'Settings → Time & language → Speech → Manage voices → Add voices → Korean, then restart the browser. Microsoft Edge has natural Korean voices built in.',
    ),
  },
  {
    os: 'android',
    name: t('Android'),
    text: t(
      'Settings → search “Text-to-speech” → Preferred engine: Speech Services by Google → gear icon → Install voice data → Korean (한국어). Then reload this page.',
    ),
  },
  {
    os: 'ios',
    name: 'iPhone / iPad',
    text: t(
      'Settings → Accessibility → Spoken Content → Voices → Korean → download a voice such as Yuna. Turn off Silent mode.',
    ),
  },
  {
    os: 'mac',
    name: t('Mac'),
    text: t('System Settings → Accessibility → Spoken Content → System voice → Manage voices → Korean.'),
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
  const { status, voices, voice, setVoice, speak, audible, recorded } = useSpeech();
  const account = useAccount();
  const clipVoice = AUDIO_VOICES[audioVoice(settings.audioVoice)];
  const haveClips = hasClips(audioVoice(settings.audioVoice));
  const [device, setDevice] = useState('checking');
  const [confirmReset, setConfirmReset] = useState(false);
  const [os] = useState(detectOS);

  useEffect(() => {
    onDeviceStatus().then(setDevice);
  }, []);

  const statusText = {
    checking: t('Looking for a Korean voice…'),
    ready: t('Korean voice: {name}', { name: voice?.name ?? '' }),
    'no-korean': t('No Korean voice on this device.'),
    unsupported: t('This browser can’t play speech.'),
  }[status];

  return (
    <div className="settings">
      <h1>{t('Voice & settings')}</h1>

      <section id="voice" className="panel" aria-labelledby="voice-title">
        <h2 id="voice-title">{t('Listening: the Korean voice')}</h2>
        {haveClips && (
          <fieldset className="sound-source">
            <legend>{t('Which voice reads Korean')}</legend>
            <label className="toggle">
              <input
                type="radio"
                name="voice-source"
                checked={settings.voiceSource !== 'device'}
                onChange={() => updateSettings({ voiceSource: 'recorded' })}
              />
              <span>
                {t('Recorded voice: {name} (recommended)', { name: clipVoice.label })}
                <span className="sound-source__desc">
                  {t('Every letter and word in the lessons, recorded in advance. Works on any device.')}
                </span>
              </span>
            </label>
            <label className="toggle">
              <input
                type="radio"
                name="voice-source"
                checked={settings.voiceSource === 'device'}
                onChange={() => updateSettings({ voiceSource: 'device' })}
              />
              <span>
                {t('This device’s voice')}
                <span className="sound-source__desc">{t('The Korean voice built into your browser or system.')}</span>
              </span>
            </label>
          </fieldset>
        )}
        {recorded && (
          <p className="note">
            {t(
              'Korean you type yourself, such as in the syllable splitter, has no recording, so this device’s voice reads it.',
            )}
          </p>
        )}
        <p
          className={`status-line status-line--${status === 'ready' ? 'good' : status === 'checking' ? 'wait' : 'bad'}`}
        >
          {statusText}
        </p>
        {voices.length > 1 && (
          <p className="field">
            <label htmlFor="voice-select">{t('Voice')}</label>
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
          <label htmlFor="rate">{t('Speed: {rate}×', { rate: num(settings.rate.toFixed(2)) })}</label>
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
        {audible ? (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => speak('안녕하세요. 아이, 오이, 우유, 여우.')}
          >
            {t('Test the voice')}
          </button>
        ) : (
          <p className="note">
            {t('Nothing to test yet. Add a Korean voice using the steps below, then reload this page.')}
          </p>
        )}
        {/* Open by default when it's needed: that's why the learner came here. */}
        <details className="help" open={(!audible && (status === 'no-korean' || status === 'unsupported')) || undefined}>
          <summary>{t('No sound? How to add a Korean voice')}</summary>
          <ul>
            {[...HELP]
              .sort((a, b) => (b.os === os) - (a.os === os))
              .map((h) => (
                <li key={h.os}>
                  <b>
                    {h.name}
                    {h.os === os ? ` ${t('(this device)')}` : ''}:
                  </b>{' '}
                  {h.text}
                </li>
              ))}
            <li>
              {t(
                'Chrome and Edge on a computer usually have a Korean voice already, so trying one of them is the quickest fix.',
              )}
            </li>
          </ul>
        </details>
      </section>

      <section id="mic" className="panel" aria-labelledby="mic-title">
        <h2 id="mic-title">{t('Speaking: the microphone')}</h2>
        {recognitionSupported ? (
          <>
            <p>
              {tx('Say {strong} (hello) to check that your microphone and Korean recognition work.', {
                strong: <strong lang="ko">안녕하세요</strong>,
              })}
            </p>
            <SpeakCheck item={MIC_TEST} />
          </>
        ) : (
          <p className="note">
            {t(
              'This browser has no speech recognition (Firefox doesn’t support it). Speaking questions will ask you to record yourself and compare. For automatic checking, use Chrome, Edge or Safari.',
            )}
          </p>
        )}
        <p className="privacy">
          {t(
            'Privacy: to turn your voice into text, Chrome sends it to Google, Edge to Microsoft and Safari to Apple, unless you switch on offline recognition below. Recordings you make for comparison stay in this tab and are never uploaded.',
          )}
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
              {t('Recognise speech on this device (offline, nothing sent)')}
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
                {t('Download the Korean speech model')}
              </button>
            )}
            {device === 'downloading' && <span className="note">{t('Downloading…')}</span>}
          </div>
        )}
      </section>

      <section id="practice" className="panel" aria-labelledby="practice-title">
        <h2 id="practice-title">{t('Practice questions')}</h2>
        <p>{t('Leave out the questions you can’t do where you usually practise. This is kept until you change it.')}</p>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.noMic}
            onChange={(e) => updateSettings({ noMic: e.target.checked })}
          />{' '}
          {t('Leave out speaking questions')}
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.noAudio}
            onChange={(e) => updateSettings({ noAudio: e.target.checked })}
          />{' '}
          {t('Leave out listening questions, and don’t read answers aloud')}
        </label>
      </section>

      <section id="typing" className="panel" aria-labelledby="type-title">
        <h2 id="type-title">{t('Typing Korean')}</h2>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.onScreenKeys}
            onChange={(e) => updateSettings({ onScreenKeys: e.target.checked })}
          />{' '}
          {t('Show the on-screen Korean keyboard (hides the phone keyboard)')}
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.qwertyMap}
            onChange={(e) => updateSettings({ qwertyMap: e.target.checked })}
          />{' '}
          {t('Type Korean with an English keyboard (r = ㄱ, k = ㅏ, d = ㅇ…)')}
        </label>
        <p className="hint">
          {t('Turn the second option off if you have a Korean keyboard installed on your computer or phone.')}
        </p>
      </section>

      <section className="panel" aria-labelledby="data-title">
        <h2 id="data-title">{t('Your progress')}</h2>
        <p>
          {account.user
            ? t('Progress is saved on this device and in your account.')
            : t('Progress is saved in this browser on this device. Clearing browser data removes it.')}
        </p>
        {account.available ? (
          <AccountPanel />
        ) : (
          <p id="account">
            {t('Logging in isn’t set up on this copy of the app yet, so progress stays on this device.')}
          </p>
        )}
        {account.user && (
          <p>{tx('Change your name and photo on <link>your profile</link>.', { link: <Link to="/profile" /> })}</p>
        )}
        {confirmReset ? (
          <div className="confirm" role="alertdialog" aria-labelledby="reset-q">
            <p id="reset-q">{t('Reset all progress, review schedules and homework? This can’t be undone.')}</p>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
            >
              {t('Reset progress')}
            </button>
            <button type="button" className="btn btn--quiet" onClick={() => setConfirmReset(false)}>
              {t('Keep my progress')}
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn--quiet" onClick={() => setConfirmReset(true)}>
            {t('Reset progress…')}
          </button>
        )}
      </section>
    </div>
  );
}
