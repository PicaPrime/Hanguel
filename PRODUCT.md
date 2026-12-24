# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Any beginner teaching themselves Hangeul from zero, not tied to one class. They mostly practise on a phone, in short sessions away from a desk, often without a Korean keyboard installed and sometimes somewhere they can't speak or play sound out loud.

## Product Purpose

A single page app for learning to read, write, type and say Hangeul. Every letter and word can be heard, traced, typed and spoken, and the app checks the learner's answer immediately and says specifically what was wrong. Success means a beginner can read and pronounce each lesson's letters and words unaided, and comes back to review them on schedule.

## Positioning

The curriculum builds Hangeul up in a fixed order, starting with "Korean Introduction & Basic Vowels", one small set of letters per lesson. Practice covers both text (typing Hangeul or romanization) and voice (listening, and speaking with automatic checking), with letter-level feedback that names the exact vowel or block that differs.

## Operating Context

- Learners work through a lesson (learn, letters, words, build a syllable, drills and homework), then short practice sessions of 5, 10 or 20 questions.
- Learners who want to read first can take "Learn to read", linked from the top bar: 12 rounds, each one short introduction screen followed by at least ten real words, many borrowed from English. It has its own letter order, and each round builds only on earlier rounds.
- New learners are shown around by the app map, a tree on the home page above the lessons with one "Start here". The Roadmap page shows the eight stages of Hangeul and how far the learner has come. Both recommend a route and lock nothing.
- "Learn writing", also in the top bar, is the one place letters are animated: every letter drawn stroke by stroke, with a pad to trace it on. Lesson pages show still letters and link to it. Lesson homework is spoken: say each letter five times.
- Missed and due items come back on a spaced-repetition schedule (Leitner boxes, from 10 minutes up to 16 days).
- Typing works from a Korean keyboard, an English keyboard mapped to the standard dubeolsik layout, or the on-screen keyboard.
- Lesson sound is recorded in advance (one female voice, Hana, made with ElevenLabs), so it works on any device. Korean the learner types is read by the device voice, which may need installing (often on Windows). Speech recognition works in Chrome, Edge and Safari but not Firefox, where record-and-compare is offered instead.
- Learners can switch off speaking or listening questions when they can't use sound.

## Capabilities and Constraints

- React with React Router, in plain JavaScript (no TypeScript), built with Vite. Static site; no backend.
- Progress, streak and settings are stored in the browser's local storage only.
- Recorded clips are static MP3 files in `public/audio/`; the device voice and speech recognition use the browser's Web Speech API. In Chrome and Edge, recognised speech is sent to the browser maker's service; recordings for record-and-compare never leave the page.
- Current content: Lesson 1 (the ten basic vowels), Lesson 2 (the eleven compound vowels), Lesson 3 (the 14 basic consonants), Lesson 4 (the five double consonants, and reading whole words) and Lesson 5 (final consonants).
- Roadmap: add lessons until the whole of Hangeul is covered (sound changes and double final consonants are next).
- Terminology: the app uses "Hangeul" for the alphabet in its interface (হাঙ্গুল in Bangla).
- Languages: the interface and all explanations come in English (the default) and Bangla, chosen with the switch in the top bar. Bangla explains sounds by comparing them with Bangla ones rather than translating the English comparisons. Romanized answers are typed in English letters in both.

## Brand Commitments

- The app and its lessons are an original creation.

## Evidence on Hand

- Lesson content in `src/data/lessons.js`, stroke paths in `src/data/strokes.js`.
- UX and speech research with sources in `docs/RESEARCH.md`.
- No testimonials, learner numbers, results data or reviews exist. Don't invent any.

## Product Principles

1. Every letter can be met in every mode: seen, heard, traced, typed and said.
2. Check the answer at once and say exactly what differed; never just "wrong".
3. Never require hardware or software the learner may not have: no Korean keyboard, no Korean voice, no microphone, or no permission to make sound must still leave a way to practise.
4. Introduce letters in a fixed order, each lesson building only on the ones before it.
5. Short sessions that fit a phone and a few spare minutes.

## Accessibility & Inclusion

- Phone-first: touch targets of at least 44px, no sideways scrolling at 375px.
- Full keyboard use: number keys pick answers, Enter checks and continues, arrow keys move between letters and cards.
- Right and wrong are never shown by colour alone.
- Motion respects reduced-motion settings.
- Learners who can't speak or listen at the moment can turn those question types off.
