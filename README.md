# Hanguel

A single page app for learning to read, write, type and say Hangeul. It is built with React and React Router in plain JavaScript (no TypeScript).

Lesson 1, "Korean Introduction & Basic Vowels", covers the history of Hangeul, the 천지인 strokes, the ten basic vowels, where the silent ㅇ goes, the speed-reading drills and the homework. Lesson 2 covers the eleven compound vowels. Lesson 3, "Basic Consonants", covers the 14 basic consonants, the five root shapes, plain and aspirated pairs, the consonant + vowel syllable chart, its first real words and a build-and-write worksheet. Lesson 4, "Double Consonants & Reading Words", covers the five double consonants, side-by-side and top-to-bottom blocks, joining blocks into words, the full 19 × 10 syllable chart, and exercises for building and matching words.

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

The built site is fully static. If you host it anywhere other than the domain root, set `base` in `vite.config.js`. Configure the host to serve `index.html` for unknown paths, so links like `/lesson/1/words` work on reload.

## Finding your way around

The home page has an **app map** above the lessons: a tree of every area and what it's for, with "Start here" for new learners and "You left off here" for returning ones. It can be hidden, and **App map** in the top bar brings it back. Its branches are in `src/data/appMap.js`; keep their names the same as the top bar.

**Roadmap** in the top bar shows Hangeul in eight stages, from the first vowels to sound changes. Each stage says what it covers, why it comes there and how to tell you're ready to move on, and counts the letters you know. Stages 5 to 7 have no lesson yet and say so. Stages are in `src/data/roadmap.js`. When you add a lesson for one, give the stage its `lesson` id and remove `soon`.

## English and Bangla

The **EN | বাংলা** switch at the right of the top bar changes the whole app: pages, lessons, word meanings, hints and answer feedback. The choice is remembered in this browser, and progress is the same in both. Korean stays Korean, and "type the sound" answers are still typed in English letters.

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

## Progress

Progress, streak and settings are saved in this browser's local storage under `hangeul-study:v1`. Nothing is sent to a server. Voice & settings has a button to reset everything.

## Project layout

```
src/
  data/        lesson content (lessons.js), reading rounds (reading.js), stroke paths (strokes.js),
               the app map (appMap.js) and the roadmap (roadmap.js)
  i18n/        the language switch's engine (index.js) and the Bangla text
  lib/         Hangul composition and keyboard logic, answer checking,
               question building, spaced-repetition schedule (with tests)
  speech/      sound (recorded clips first, then the device voice), recognition and recording hooks
  state/       progress and settings, saved to localStorage
  components/  practice square, stroke order, Hangul input and keyboard,
               speak check, record and compare, writing pad
  pages/       one file per route
  styles/      base, component and page styles
```

`docs/RESEARCH.md` lists the UX and speech research behind the design, with sources.
