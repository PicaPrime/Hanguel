// Google Cloud Text-to-Speech, v1 text:synthesize, with an API key.
import { list } from '../env.mjs';

export const google = {
  id: 'google',
  label: 'Google Cloud',
  needs: ['GOOGLE_TTS_API_KEY'],
  // One clear standard neural voice and one of the newest (Chirp 3 HD) to hear the difference.
  voices: () => list('GOOGLE_TTS_VOICES', 'ko-KR-Neural2-A,ko-KR-Chirp3-HD-Kore'),
  async synth(text, voice) {
    const res = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(process.env.GOOGLE_TTS_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text },
          voice: { languageCode: 'ko-KR', name: voice },
          audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000 },
        }),
      },
    );
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const { audioContent } = await res.json();
    return Buffer.from(audioContent, 'base64');
  },
};
