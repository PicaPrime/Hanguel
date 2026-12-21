// ElevenLabs text-to-speech. Voices are ids from your own ElevenLabs voice
// library: run `npm run audio:compare -- --list-elevenlabs` to see them.
import { list } from '../env.mjs';

const API = 'https://api.elevenlabs.io';

export const elevenlabs = {
  id: 'elevenlabs',
  label: 'ElevenLabs',
  needs: ['ELEVENLABS_API_KEY', 'ELEVENLABS_VOICE_IDS'],
  // For the app's own clips (generate.mjs), which name the voice themselves.
  keyNeeds: ['ELEVENLABS_API_KEY'],
  voices: () => list('ELEVENLABS_VOICE_IDS', ''),
  // `model` and `format` override the defaults; a fixed `seed` keeps re-runs alike.
  async synth(text, voice, { model = process.env.ELEVENLABS_MODEL || 'eleven_v4', format = 'mp3_44100_64', seed } = {}) {
    const res = await fetch(`${API}/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=${format}`, {
      method: 'POST',
      headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
      // Multilingual v2 rejects language_code; the newer models use it to stay in Korean.
      body: JSON.stringify({
        text,
        model_id: model,
        ...(model === 'eleven_multilingual_v2' ? {} : { language_code: 'ko' }),
        ...(seed === undefined ? {} : { seed }),
      }),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return Buffer.from(await res.arrayBuffer());
  },
  /** Prints the voices in your library, so you can pick ids for ELEVENLABS_VOICE_IDS. */
  async listVoices() {
    const res = await fetch(`${API}/v2/voices?page_size=100`, { headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY } });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const { voices } = await res.json();
    for (const v of voices) {
      const l = v.labels ?? {};
      console.log(`${v.voice_id}  ${v.name}  ${[l.gender, l.accent, l.language].filter(Boolean).join(', ')}`);
    }
  },
};
