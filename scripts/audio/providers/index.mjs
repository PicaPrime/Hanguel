// Every service has the same shape: { id, label, needs, voices(), synth(text, voice) → mp3 Buffer }.
import { azure } from './azure.mjs';
import { clova } from './clova.mjs';
import { elevenlabs } from './elevenlabs.mjs';
import { google } from './google.mjs';

export const PROVIDERS = [clova, google, azure, elevenlabs];

export const missingKeys = (provider) => provider.needs.filter((name) => !process.env[name]);
