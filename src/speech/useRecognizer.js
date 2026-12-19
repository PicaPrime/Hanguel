// Korean speech recognition with the Web Speech API.
import { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '../i18n/index.js';

const Recognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined;

export const recognitionSupported = !!Recognition;

/** Plain-language help for each error the recogniser can raise. */
export const RECOGNITION_ERRORS = {
  'not-allowed': t(
    'The microphone is blocked for this site. Allow it in the browser’s site settings (on a computer, the icon beside the address; on a phone, the browser menu), then try again.',
  ),
  'service-not-allowed': t('This browser won’t allow speech recognition here. Try Chrome or Edge.'),
  'no-speech': t('No speech came through. Speak a little louder, close to the microphone.'),
  'audio-capture': t('No microphone was found. Connect one or check your sound settings.'),
  network: t('Speech recognition in this browser needs an internet connection. Check your connection and try again.'),
  'language-not-supported': t('This browser can’t recognise Korean speech. Try Chrome or Edge.'),
  'phrases-not-supported': t('This browser can’t recognise Korean speech. Try Chrome or Edge.'),
  unsupported: t('This browser has no speech recognition. Use Chrome, Edge or Safari, or record yourself instead.'),
};

/** Whether on-device Korean recognition is available (Edge with the on-device model). */
export async function onDeviceStatus() {
  if (!Recognition?.available) return 'unsupported';
  try {
    return await Recognition.available({ langs: ['ko-KR'], processLocally: true });
  } catch {
    return 'unsupported';
  }
}

export async function installOnDevice() {
  if (!Recognition?.install) return false;
  try {
    return await Recognition.install({ langs: ['ko-KR'], processLocally: true });
  } catch {
    return false;
  }
}

/**
 * listen() starts one recognition turn and resolves with the list of
 * alternative transcripts (best first), or [] when nothing was understood.
 */
export function useRecognizer({ onDevice = false, maxSeconds = 6 } = {}) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const recRef = useRef(null);
  const timerRef = useRef(null);

  const cleanup = () => {
    clearTimeout(timerRef.current);
    recRef.current = null;
  };

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      try {
        recRef.current?.abort();
      } catch {
        /* already stopped */
      }
    },
    [],
  );

  const listen = useCallback(
    ({ continuous = false } = {}) =>
      new Promise((resolve) => {
        setError('');
        setInterim('');
        if (!Recognition) {
          setError('unsupported');
          resolve([]);
          return;
        }
        try {
          recRef.current?.abort();
        } catch {
          /* nothing to abort */
        }
        const rec = new Recognition();
        rec.lang = 'ko-KR';
        rec.interimResults = true;
        rec.maxAlternatives = 5;
        rec.continuous = continuous;
        if (onDevice && 'processLocally' in rec) rec.processLocally = true;
        recRef.current = rec;

        let finals = [];
        let settled = false;
        // A replaced recogniser still fires late events; only the current one may touch state.
        const isCurrent = () => recRef.current === rec;
        const finish = (alts) => {
          if (settled) return;
          settled = true;
          if (isCurrent()) {
            cleanup();
            setListening(false);
          }
          resolve(alts);
        };

        rec.onresult = (e) => {
          let live = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            if (res.isFinal) {
              const alts = Array.from(res, (a) => a.transcript.trim()).filter(Boolean);
              finals = continuous ? [finals.concat(alts[0] ?? '').join(' ')] : alts;
            } else {
              live += res[0].transcript;
            }
          }
          if (isCurrent()) setInterim(live || finals[0] || '');
          if (!continuous && finals.length) {
            try {
              rec.stop();
            } catch {
              /* stopping anyway */
            }
          }
        };
        rec.onerror = (e) => {
          if (!settled && isCurrent() && e.error !== 'aborted') setError(e.error);
          finish([]);
        };
        rec.onend = () => {
          if (!settled && isCurrent() && !finals.length) setError('no-speech');
          finish(finals);
        };

        try {
          rec.start();
          setListening(true);
          timerRef.current = setTimeout(() => {
            try {
              rec.stop();
            } catch {
              /* already stopped */
            }
          }, maxSeconds * 1000);
        } catch {
          setError('not-allowed');
          finish([]);
        }
      }),
    [onDevice, maxSeconds],
  );

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      /* already stopped */
    }
  }, []);

  return { supported: recognitionSupported, listening, interim, error, listen, stop, clearError: () => setError('') };
}
