// Azure AI Speech, REST text-to-speech with a resource key.
import { list } from '../env.mjs';

const escapeXml = (s) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

export const azure = {
  id: 'azure',
  label: 'Microsoft Azure',
  needs: ['AZURE_SPEECH_KEY', 'AZURE_SPEECH_REGION'],
  voices: () => list('AZURE_TTS_VOICES', 'ko-KR-SunHiNeural,ko-KR-JiMinNeural'),
  async synth(text, voice) {
    const res = await fetch(`https://${process.env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'hangeul-study-audio',
      },
      body: `<speak version='1.0' xml:lang='ko-KR'><voice xml:lang='ko-KR' name='${escapeXml(voice)}'>${escapeXml(text)}</voice></speak>`,
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return Buffer.from(await res.arrayBuffer());
  },
};
