// Record a short clip of the learner's voice to play back next to the model audio.
import { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '../i18n/index.js';

export const recordingSupported =
  typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && 'MediaRecorder' in window;

export function useRecorder({ maxSeconds = 4 } = {}) {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const mediaRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      if (mediaRef.current?.state === 'recording') mediaRef.current.stop();
    },
    [],
  );

  const start = useCallback(async () => {
    setError('');
    if (!recordingSupported) {
      setError(t('This browser can’t record audio.'));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearTimeout(timerRef.current);
        setRecording(false);
        if (chunks.length) setUrl(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
      };
      mediaRef.current = rec;
      rec.start();
      setRecording(true);
      timerRef.current = setTimeout(() => rec.state === 'recording' && rec.stop(), maxSeconds * 1000);
    } catch (e) {
      setError(
        e?.name === 'NotAllowedError'
          ? t('The microphone is blocked. Allow it from the lock icon next to the address, then try again.')
          : t('No microphone was found. Connect one or check your sound settings.'),
      );
    }
  }, [maxSeconds]);

  const stop = useCallback(() => {
    if (mediaRef.current?.state === 'recording') mediaRef.current.stop();
  }, []);

  const play = useCallback(
    () =>
      new Promise((resolve) => {
        if (!url) return resolve();
        const audio = new Audio(url);
        audio.onended = resolve;
        audio.onerror = resolve;
        audio.play().catch(resolve);
      }),
    [url],
  );

  return { supported: recordingSupported, recording, url, error, start, stop, play };
}
