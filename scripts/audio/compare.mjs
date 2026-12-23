// Makes the comparison clips: the same TEST_SET from every service that has
// keys in .env.local, one folder per service + voice ("lane"), for the blind
// listening page at /dev/compare-audio. Clips already made are skipped, so a
// rerun only fills gaps and never pays twice.
//
//   npm run audio:compare                     every service with keys
//   npm run audio:compare -- --only=clova     one service
//   npm run audio:compare -- --list-elevenlabs  print your ElevenLabs voice ids
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ROOT, loadEnv } from './env.mjs';
import { PROVIDERS, missingKeys } from './providers/index.mjs';
import { elevenlabs } from './providers/elevenlabs.mjs';
import { TEST_SET } from './test-set.mjs';

loadEnv();
const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--only='))?.slice(7);
const OUT = `${ROOT}public/audio-compare`;

if (args.includes('--list-elevenlabs')) {
  if (!process.env.ELEVENLABS_API_KEY) throw new Error('Add ELEVENLABS_API_KEY to .env.local first.');
  await elevenlabs.listVoices();
  process.exit(0);
}

const slug = (s) => s.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
let made = 0;
let failed = 0;

for (const provider of PROVIDERS) {
  if (only && provider.id !== only) continue;
  const missing = missingKeys(provider);
  if (missing.length) {
    console.log(`– ${provider.label}: skipped, add ${missing.join(' and ')} to .env.local`);
    continue;
  }
  for (const voice of provider.voices()) {
    const lane = `${provider.id}-${slug(voice)}`;
    const dir = `${OUT}/${lane}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/lane.json`, JSON.stringify({ id: lane, service: provider.label, voice }, null, 2));
    let laneFailed = 0;
    for (const [i, item] of TEST_SET.entries()) {
      const file = `${dir}/${i}.mp3`;
      if (existsSync(file)) continue;
      try {
        writeFileSync(file, await provider.synth(item.text, voice));
        made++;
      } catch (err) {
        laneFailed++;
        if (laneFailed === 1) console.log(`  ! ${lane} ${item.text}: ${String(err.message).slice(0, 300)}`);
      }
    }
    failed += laneFailed;
    console.log(`✓ ${provider.label} / ${voice}${laneFailed ? ` (${laneFailed} failed)` : ''}`);
  }
}

// The page reads this index: the test items and every lane that has clips.
mkdirSync(OUT, { recursive: true });
const lanes = readdirSync(OUT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(`${OUT}/${d.name}/lane.json`))
  .map((d) => ({
    ...JSON.parse(readFileSync(`${OUT}/${d.name}/lane.json`, 'utf8')),
    clips: TEST_SET.map((_, i) => (existsSync(`${OUT}/${d.name}/${i}.mp3`) ? `/audio-compare/${d.name}/${i}.mp3` : null)),
  }));
writeFileSync(`${OUT}/index.json`, JSON.stringify({ items: TEST_SET, lanes }, null, 2));
console.log(`\n${made} clips made, ${failed} failed, ${lanes.length} voices ready. Open /dev/compare-audio in the dev server.`);
