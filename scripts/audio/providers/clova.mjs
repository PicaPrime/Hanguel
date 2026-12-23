// Naver CLOVA Voice Premium, through the NAVER Cloud API gateway.
import { list } from '../env.mjs';

export const clova = {
  id: 'clova',
  label: 'Naver CLOVA Voice',
  needs: ['CLOVA_CLIENT_ID', 'CLOVA_CLIENT_SECRET'],
  // 아라 (nara) is CLOVA's standard female voice; 아라 Pro (vara) is its newer version.
  voices: () => list('CLOVA_TTS_VOICES', 'nara,vara'),
  async synth(text, voice) {
    const res = await fetch('https://naveropenapi.apigw.ntruss.com/tts-premium/v1/tts', {
      method: 'POST',
      headers: {
        'X-NCP-APIGW-API-KEY-ID': process.env.CLOVA_CLIENT_ID,
        'X-NCP-APIGW-API-KEY': process.env.CLOVA_CLIENT_SECRET,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ speaker: voice, text, format: 'mp3', speed: '0' }),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return Buffer.from(await res.arrayBuffer());
  },
};
