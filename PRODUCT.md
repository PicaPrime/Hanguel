# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Any beginner teaching themselves Hangeul from zero, not tied to one class. They mostly practise on a phone, in short sessions away from a desk, often without a Korean keyboard installed and sometimes somewhere they can't speak or play sound out loud.

## Product Purpose

A single page app for learning to read, write, type and say Hangeul. Every letter and word can be heard, traced, typed and spoken, and the app checks the learner's answer immediately and says specifically what was wrong. Success means a beginner can read and pronounce each lesson's letters and words unaided, and comes back to review them on schedule.

## Positioning

The curriculum follows Sadia's Korean class handouts in order, starting with Class 01, "Korean Introduction & Basic Vowels", rather than a generic course outline. Practice covers both text (typing Hangeul or romanization) and voice (listening, and speaking with automatic checking), with letter-level feedback that names the exact vowel or block that differs.

## Operating Context

- Learners work through a lesson (learn, letters, words, build a syllable, drills and homework), then short practice sessions of 5, 10 or 20 questions.
- Missed and due items come back on a spaced-repetition schedule (Leitner boxes, from 10 minutes up to 16 days).
- Typing works from a Korean keyboard, an English keyboard mapped to the standard dubeolsik layout, or the on-screen keyboard.
- Voice depends on the browser and device: a Korean speech voice may need installing (often on Windows), and speech recognition works in Chrome, Edge and Safari but not Firefox, where record-and-compare is offered instead.
- Learners can switch off speaking or listening questions when they can't use sound.

## Capabilities and Constraints

- React with React Router, in plain JavaScript (no TypeScript), built with Vite. Static site; no backend.
- Progress, streak and settings are stored in the browser's local storage only.
- Speech uses the browser's Web Speech API. In Chrome and Edge, recognised speech is sent to the browser maker's service; recordings for record-and-compare never leave the page.
- Current content: Lesson 1 (the ten basic vowels, from the Class 01 handout) Lesson 2 (the eleven compound vowels) and Lesson 3 (the 14 basic consonants, from the Class 02 handout).
- Roadmap: add lessons as the handouts progress, until the whole of Hangeul is covered (consonants, final consonants and beyond). The order follows the handouts; the content of future handouts is not known yet.
- Terminology: the app uses "Hangeul" for the alphabet in its interface.

## Brand Commitments

- The lesson content is credited to Sadia's Class 01 handout ("Korean Introduction & Basic Vowels"), and the app says so in its footer and README.
- Words and practice modes carried over from the "First Hangul words" artifact.

## Evidence on Hand

- The Class 01 handout: a 9-page scanned PDF (`lesson one pdf.pdf`) and a digital copy (`Korean Class 01 - Basic Vowels.pdf`), both outside the repository.
- Lesson content in `src/data/lessons.js`, stroke paths in `src/data/strokes.js`.
- UX and speech research with sources in `docs/RESEARCH.md`.
- No testimonials, learner numbers, results data or reviews exist. Don't invent any.

## Product Principles

1. Every letter can be met in every mode: seen, heard, traced, typed and said.
2. Check the answer at once and say exactly what differed; never just "wrong".
3. Never require hardware or software the learner may not have: no Korean keyboard, no Korean voice, no microphone, or no permission to make sound must still leave a way to practise.
4. Follow the handouts' order and content faithfully; don't invent curriculum ahead of them.
5. Short sessions that fit a phone and a few spare minutes.

## Accessibility & Inclusion

- Phone-first: touch targets of at least 44px, no sideways scrolling at 375px.
- Full keyboard use: number keys pick answers, Enter checks and continues, arrow keys move between letters and cards.
- Right and wrong are never shown by colour alone.
- Motion respects reduced-motion settings.
- Learners who can't speak or listen at the moment can turn those question types off.
