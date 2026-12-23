// Makes the app's recorded clips: one MP3 per text from collect.mjs, for one
// voice, into public/audio/<voice>/, then lists them in src/data/audio-manifest.json.
// Clips that already exist are skipped, so a rerun only makes what's new and
// never pays twice.
//
//   npm run audio:generate -- --dry-run        what's missing and what it would cost
//   npm run audio:generate                     make the missing clips (default voice)
//   npm run audio:generate -- --voice=hana     one voice
//   npm run audio:generate -- --redo=가,카      make these again (a clip that sounded wrong)
//
// To add a voice (a male one, say), add it to VOICES, run this with --voice=<id>,
// and it appears in the manifest; the app plays the manifest's default voice.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { ROOT, loadEnv } from './env.mjs';
import { collectTexts } from './collect.mjs';
import { elevenlabs } from './providers/elevenlabs.mjs';
import { clipFile } from '../../src/lib/clipFile.js';

export const VOICES = {
  hana: {
    label: 'Hana',
    service: 'ElevenLabs',
    // Made on the ElevenLabs free plan: allowed for this free, non-commercial app only if ElevenLabs
    // is credited. The app shows this in its footer. A paid plan is needed before the app earns money.
    credit: { name: 'elevenlabs.io', url: 'https://elevenlabs.io' },
    provider: elevenlabs,
    // Our own designed voice, saved in the ElevenLabs account the key belongs to. The free plan's API
    // refuses the shared library voices (402), so a new voice has to be designed too.
    id: '3rwnaV9zEgVY5qHjMa6m',
    // 24 kHz at 48 kbps: clear enough for consonant bursts, about 5 KB a clip.
    options: { model: 'eleven_v4', format: 'mp3_24000_48', seed: 7 },
  },
};

loadEnv();
const MANIFEST = `${ROOT}src/data/audio-manifest.json`;
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const voiceId = arg('voice') ?? manifest.default;
const voice = VOICES[voiceId];
if (!voice) throw new Error(`Unknown voice "${voiceId}". Known: ${Object.keys(VOICES).join(', ')}`);

const dir = `${ROOT}public/audio/${voiceId}`;
mkdirSync(dir, { recursive: true });
const texts = await collectTexts();
const redo = new Set((arg('redo') ?? '').split(',').map((s) => s.trim()).filter(Boolean));
for (const text of redo) rmSync(`${dir}/${clipFile(text)}`, { force: true });
const missing = texts.filter((text) => !existsSync(`${dir}/${clipFile(text)}`));
const chars = missing.reduce((n, t) => n + t.replace(/[ .,?!]/g, '').length, 0);

console.log(`${voice.label}: ${texts.length} clips, ${texts.length - missing.length} made, ${missing.length} to make (~${chars} characters, about ${chars} ElevenLabs credits).`);

if (!process.argv.includes('--dry-run') && missing.length) {
  const needs = (voice.provider.keyNeeds ?? voice.provider.needs).filter((name) => !process.env[name]);
  if (needs.length) throw new Error(`Add ${needs.join(' and ')} to .env.local first.`);
  let made = 0;
  const failed = [];
  // Two at a time: fast enough, and inside every plan's concurrency limit.
  const queue = [...missing];
  const worker = async () => {
    for (let text = queue.shift(); text !== undefined; text = queue.shift()) {
      try {
        writeFileSync(`${dir}/${clipFile(text)}`, await voice.provider.synth(text, voice.id, voice.options));
        made++;
        if (made % 25 === 0) console.log(`  ${made} / ${missing.length}`);
      } catch (err) {
        failed.push(text);
        if (failed.length <= 3) console.log(`  ! ${text}: ${String(err.message).slice(0, 300)}`);
        // Out of credits or a bad key: every later call fails the same way.
        if (/quota|401|unauthorized|payment/i.test(err.message)) queue.length = 0;
      }
    }
  };
  await Promise.all([worker(), worker()]);
  console.log(`${made} made${failed.length ? `, ${failed.length} failed: ${failed.slice(0, 20).join(' ')}` : ''}.`);
}

// The manifest lists only clips that exist, so the app never asks for a missing file.
manifest.voices[voiceId] = {
  label: voice.label,
  service: voice.service,
  credit: voice.credit,
  texts: texts.filter((text) => existsSync(`${dir}/${clipFile(text)}`)),
};
writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Manifest: ${manifest.voices[voiceId].texts.length} clips listed for ${voice.label}.`);
