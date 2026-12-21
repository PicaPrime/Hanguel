import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { collectTexts } from '../../scripts/audio/collect.mjs';
import { ROOT } from '../../scripts/audio/env.mjs';
import manifest from '../data/audio-manifest.json';
import { clipFile } from './clipFile.js';

const voices = Object.entries(manifest.voices);
const generated = voices.filter(([, v]) => v.texts.length > 0);

describe('clip file names', () => {
  it('are the code points in hex', () => {
    expect(clipFile('가')).toBe('ac00.mp3');
    expect(clipFile('피자')).toBe('d53c-c790.mp3');
  });

  it('never repeat', async () => {
    const texts = await collectTexts();
    expect(new Set(texts.map(clipFile)).size).toBe(texts.length);
  });
});

describe('recorded clips', () => {
  it('have a default voice', () => {
    expect(manifest.voices[manifest.default]).toBeDefined();
  });

  // Before the first `npm run audio:generate` there are no clips, and the app uses the device voice.
  it.skipIf(!generated.length)('exist for every Korean text the app says', async () => {
    const texts = await collectTexts();
    for (const [id, voice] of generated) {
      const have = new Set(voice.texts);
      const missing = texts.filter((text) => !have.has(text));
      expect(missing, `${id} is missing clips: run npm run audio:generate -- --voice=${id}`).toEqual([]);
    }
  });

  it.skipIf(!generated.length)('are files on disk for every text in the manifest', () => {
    for (const [id, voice] of generated) {
      const lost = voice.texts.filter((text) => !existsSync(`${ROOT}public/audio/${id}/${clipFile(text)}`));
      expect(lost, `${id} lists clips with no file`).toEqual([]);
    }
  });
});
