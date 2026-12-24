# Hanguel

A single page app for learning to read, write, type and say Hangeul. It is built with React and React Router in plain JavaScript (no TypeScript).

Lesson 1, "Korean Introduction & Basic Vowels", opens with one letter and its sound, then covers the ten basic vowels, where the silent ㅇ goes, the 천지인 strokes, an optional history of Hangeul, the speed-reading drills and the homework. Lesson 2 covers the eleven compound vowels. Lesson 3, "Basic Consonants", covers the 14 basic consonants, the five root shapes, plain and aspirated pairs, the consonant + vowel syllable chart, its first real words and a build-and-write worksheet. Lesson 4, "Double Consonants & Reading Words", covers the five double consonants, side-by-side and top-to-bottom blocks, joining blocks into words, the full 19 × 10 syllable chart, and exercises for building and matching words. Lesson 5, "Final Consonants", covers the letter at the bottom of a block (받침), the seven sounds it can make, which letters share each sound, and why 낫, 낮, 낯 and 낱 sound the same.

## Run it

You need Node 20.19 or newer (or 22.12+), which Vite 8 requires.

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server with hot reload |
| `npm test` | Runs the unit tests for Hangul composition, answer checking, the review schedule and the Bangla version |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run android:sync` | Builds the site and copies it into the Android app (`android/`) |
| `npm run android:open` | Opens the Android app in Android Studio |

The built site is fully static. If you host it anywhere other than the domain root, set `base` in `vite.config.js`. Configure the host to serve `index.html` for unknown paths, so links like `/lesson/1/words` work on reload.

## Finding your way around

The home page has an **app map** above the lessons: a tree of every area and what it's for, with "Start here" for new learners and "You left off here" for returning ones. **Hide the map** folds it away and **Show the map** in the same place brings it back. Its branches are in `src/data/appMap.js`; keep their names the same as the top bar.

At the right of the top bar are **Log in** (Google sign-in, which becomes your photo once you're signed in and opens your profile), the language switch, and a gear that opens **Voice & settings**. Until Supabase is set up, Log in opens the settings page, which says so.

**Roadmap** in the top bar shows Hangeul in eight stages, from the first vowels to sound changes. Each stage says what it covers, why it comes there and how to tell you're ready to move on, and counts the letters you know. Stage 7 has no lesson yet and says so. Stages are in `src/data/roadmap.js`. When you add a lesson for one, give the stage its `lesson` id and remove `soon`.

## English and Bangla

The **EN | বাংলা** switch, between Log in and the gear in the top bar, changes the whole app: pages, lessons, word meanings, hints and answer feedback. The choice is remembered in this browser, and progress is the same in both. Korean stays Korean, and "type the sound" answers are still typed in English letters.

English is written in the code, wrapped in `t()` (`tn()` for lines with a count, `tx()` for lines with links or other elements in them), and doubles as the key to the Bangla line. Text in `src/data/` is translated by `localize()`, which only touches the fields listed in `src/i18n/index.js`. To add or change text:

1. Write the English line inside `t('…')`, or in a data file.
2. Add its Bangla to `src/i18n/bn-interface.js` (buttons, messages, pages) or `src/i18n/bn-content.js` (lessons, words, roadmap).
3. Run `npm test`. It lists lines with no Bangla, lines no longer used, and any `{placeholder}` or `<link>` that doesn't match.

Text written straight into a page without `t()` stays English in both languages, and the test can't see it.

## What's in a lesson

- **Learn**: the lesson, step by step.
- **Letters**: each vowel with its sound, mouth shape, a tip and a "say it" check.
- **Words**: flash cards. Read the word, tap to check, hear it, then say it.
- **Build a syllable**: ㅇ + vowel, plus a box that splits any Korean you type into its letters.
- **Drills & homework**: speed-reading lines (listen, read aloud, time yourself), the "say each vowel 5 times" task, and the read-aloud checklist.
- **Practise**: short mixed sessions of listen-and-pick, read-and-choose, type in Hangeul, type the sound, and speak.

Tap any block of Hangeul to hear it. Blocks stay silent only while they are the question: in practice sessions, sound checks and words you haven't read yet.

**Review** brings back letters and words on a spaced-repetition schedule. **Voice & settings** is where you pick a voice, test the microphone and change typing options.

## Learn to read

**Learn to read** in the top bar is a faster way in, separate from the lessons: 12 short rounds that teach 34 letters through words an English speaker mostly knows already, such as 피자, 커피 and 택시. Each round introduces a few letters, checks their sounds, takes one keyword apart block by block, and then asks you to read real words by typing how they sound. The meaning appears once you've answered.

Rounds are written in `src/data/reading.js`. A round may only use letters from itself and earlier rounds; `npm test` checks this. Round results are saved with the rest of your progress, but the words aren't added to **Review**.

## Learn writing

**Learn writing** in the top bar shows how each of the 40 letters is written: pick one and it's drawn stroke by stroke, with numbers marking where each stroke starts. This is the only page with stroke animation; the lessons show letters standing still and link here. Beside the drawing is a pad to trace the letter on. Stroke paths are in `src/data/strokes.js`.

## Voice support

| | Chrome / Edge | Safari | Firefox |
| --- | --- | --- | --- |
| Hear the lessons | Yes (recorded voice) | Yes (recorded voice) | Yes (recorded voice) |
| Hear Korean you type | Yes, if a Korean voice is installed | Yes | Yes, if a Korean voice is installed |
| Speak and get checked | Yes | Yes | No. You get record-and-compare instead |

- **Recorded voice**: every letter, syllable and word the app says has a recorded clip (voice: Hana, made with ElevenLabs), so the lessons sound the same on every device, including ones with no Korean voice. Korean you type yourself has no clip, so the device voice reads it. Voice & settings can switch to the device voice for everything.
- **Korean voice**: Windows often has no Korean voice until you add the Korean language pack (Settings → Time & language → Language & region → Add a language → Korean, with speech). Chrome on desktop also offers online Google voices. When the recorded voice is off and no Korean voice is found, the app shows a notice, and Voice & settings has steps for each platform.
- **Microphone**: the browser asks for permission the first time you tap the mic. In Chrome and Edge, your speech is sent to the browser maker's service to be transcribed. Recordings you make for record-and-compare stay in the page and are never uploaded.
- **Short syllables**: speech recognition is built for sentences, so a single syllable like 이 or 오 is sometimes misheard. The app accepts likely mishearings, shows what it heard, and always offers "I said it right".

### Making the recorded clips

Clips live in `public/audio/<voice>/`, named by the text's code points (가 is `ac00.mp3`, 피자 is `d53c-c790.mp3`). `src/data/audio-manifest.json` lists which texts each voice has; the app only asks for clips that are listed.

```
npm run audio:list                    # how many clips the app needs; --all lists them
npm run audio:generate -- --dry-run   # what's missing and what it would cost
npm run audio:generate                # make the missing clips
```

`audio:generate` needs `ELEVENLABS_API_KEY` in `.env.local` (never committed). It only makes clips that don't exist yet, so after adding a lesson it makes just the new ones. `--redo=가,카` remakes chosen clips. `npm test` fails if any Korean the app says has no clip, and names the missing ones.

**Licence:** the clips are made on the ElevenLabs free plan. That allows non-commercial use only, and ElevenLabs must be credited, so the footer says "Korean voice (Hana) by elevenlabs.io" whenever clips are present. Keep that credit. If the app ever earns money (ads, fees or paid features), remake the clips on a paid plan first, or switch to a voice whose licence allows it. The free plan gives 10,000 credits a month; the full set needs about 860. Voices are set in `scripts/audio/generate.mjs`: another voice, such as a male one, is one more entry there and one more `--voice=` run. On the free plan the API refuses the voices in ElevenLabs' shared library, so design the voice in the ElevenLabs account the key belongs to and use its id, as was done for Hana.

## Typing Korean without a Korean keyboard

Every Hangul answer box accepts:

- a Korean keyboard, if you have one;
- an English keyboard, where keys follow the standard Korean layout (d = ㅇ, k = ㅏ, l = ㅣ, so `dkdl` types 아이);
- the on-screen keyboard, which has the lesson's letters highlighted.

If you already use a Korean keyboard, choose "I have a Korean keyboard" under any answer box to turn off the English mapping.

## Progress and accounts

Progress, streak and settings are always saved on the device first, in local storage under `hangeul-study:v1`, so the app works offline. Voice & settings has a button to reset everything.

Learners can also sign in with Google (**Log in** at the top right, or Voice & settings → Your progress). Their progress is then kept in a shared Supabase database, and the website and the Android app use the same account. Each device merges its copy with the account's (`src/lib/sync.js`): the newest record of each item wins, visited pages are joined, counts and scores keep the higher value, and a reset on one device clears the others. The device's chosen voice and offline recognition stay on each device. Signing out clears the progress from that device; it stays in the account.

Signed-in learners also have a profile page (`/profile`) with a name, a goal and a photo. Photos are cut to a 320 px square on the device and kept in a private `avatars` storage bucket that only their owner can open. Until they choose their own, the name and photo from Google are used. **Delete account…**, under Account there and in Voice & settings, deletes the learner's photos, then their account with its progress and profile, then this device's copy.

The privacy page (`/privacy`, `src/pages/Privacy.jsx`), linked in the footer, says what is kept, where and for whom. It describes what the code does, so change it whenever the app starts storing or sending something new.

Without the Supabase settings the app works as before, with progress on the device only. To turn accounts on:

1. Create a free project at [supabase.com](https://supabase.com).
2. In the project's SQL editor, run `supabase/migrations/20261221000000_progress.sql`. It makes the `progress` table, and rules so each learner can only read and write their own row. Then run `supabase/migrations/20261223000000_profiles.sql` the same way: it makes the `profiles` table and the private `avatars` bucket. Last, run `supabase/migrations/20261225000000_delete_account.sql`: without it, **Delete account…** can't delete anything and says so.
3. Turn on Google sign-in: in [Google Cloud console](https://console.cloud.google.com), create an OAuth client ID of type *Web application* and add your Supabase callback URL (`https://<project>.supabase.co/auth/v1/callback`) under *Authorized redirect URIs*. No billing account is needed. Then in Supabase, go to Authentication → Sign In / Providers → Google, turn it on, and paste the client ID and secret.
4. In Supabase, open Authentication → URL Configuration. Set the Site URL to where the website is hosted, and add these redirect URLs: `http://localhost:5173/**`, your website's address followed by `/**`, and `com.hangeulstudy.app://auth/callback` for the Android app.
5. Copy `.env.example` to `.env.local`, fill in the project URL and publishable key, and restart `npm run dev`. Put the same two values in `.env.production`, which is committed: every build uses it, on Vercel and GitHub Actions too. Both are public; never put a secret key there.

## Android app

`android/` is the same app packaged for Android with [Capacitor](https://capacitorjs.com). It runs the built site from inside the app, so it works offline. In the app, Android's own text-to-speech and speech recognition stand in for the browser's (`src/native/speech.js`), and Google sign-in opens in a browser tab and comes back through the link `com.hangeulstudy.app://auth/callback`.

To build it on your computer, install [Android Studio](https://developer.android.com/studio), which brings Java and the Android SDK, then:

```powershell
npm run android:sync
```

```powershell
npm run android:open
```

In Android Studio, press Run to start it on a phone or emulator, or use Build → Build App Bundle(s) / APK(s) → Build APK(s). Run `npm run android:sync` again after every change to the web code. The Supabase settings in `.env.production` are built into the app at that step.

Without Android Studio, the *Android APK* workflow in GitHub Actions builds a debug APK in the cloud: run the workflow from the Actions tab, and download `hangeul-debug-apk`.

The app ID is `com.hangeulstudy.app` (`capacitor.config.json`). It can't change once the app is on Google Play, so change it before the first release if you want a different one: update it in `capacitor.config.json`, `android/app/build.gradle`, the sign-in link in `src/lib/supabase.js` and `AndroidManifest.xml`, and the Supabase redirect URL.

## Project layout

```
src/
  data/        lesson content (lessons.js), reading rounds (reading.js), stroke paths (strokes.js),
               the app map (appMap.js) and the roadmap (roadmap.js)
  i18n/        the language switch's engine (index.js) and the Bangla text
  lib/         Hangul composition and keyboard logic, answer checking,
               question building, spaced-repetition schedule, progress merging (with tests)
  speech/      sound (recorded clips first, then the device voice), recognition and recording hooks
  state/       progress and settings, saved to localStorage, and the account that syncs them
  native/      Android stand-ins for the browser's speech features (loaded only in the app)
  components/  practice square, stroke order, Hangul input and keyboard,
               speak check, record and compare, writing pad
  pages/       one file per route
  styles/      base, component and page styles
```

`android/` is the Capacitor Android project, `supabase/migrations/` the database table and its rules.

`docs/RESEARCH.md` lists the UX and speech research behind the design, with sources.
