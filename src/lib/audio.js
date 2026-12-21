// Recorded Korean clips: which texts each voice has, and where its files are.
// The clips are made by scripts/audio/generate.mjs into public/audio/<voice>/,
// which also writes the list in src/data/audio-manifest.json.
import manifest from '../data/audio-manifest.json';
import { clipFile } from './clipFile.js';

export const AUDIO_VOICES = manifest.voices;
export const DEFAULT_AUDIO_VOICE = manifest.default;

const CLIPS = Object.fromEntries(Object.entries(manifest.voices).map(([id, v]) => [id, new Set(v.texts)]));

/** The voice to use: the chosen one if it still exists, otherwise the default. */
export const audioVoice = (chosen) => (CLIPS[chosen] ? chosen : DEFAULT_AUDIO_VOICE);

/** True when the voice has any clips at all. */
export const hasClips = (voice) => (CLIPS[voice]?.size ?? 0) > 0;

export const hasClip = (voice, text) => !!text && !!CLIPS[voice]?.has(text);

export const clipUrl = (voice, text) => `${import.meta.env.BASE_URL}audio/${voice}/${clipFile(text)}`;
