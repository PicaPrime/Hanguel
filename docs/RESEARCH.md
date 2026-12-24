# Research notes

What I read before building, and what each finding changed in the app. This file covers how the app teaches and checks its lessons.

## 1. Lesson flow and feedback

**Findings**

- Long-running reviews of Duolingo point to the same few habits: very short lessons, one new idea at a time, an answer checked the moment it's given, and a fixed feedback bar at the bottom with one obvious "Continue" button. Missed items come back later in the same session, not at the very end of a course.
- Feedback that is identical every time stops being read. The Luxembourg thesis on gamified learning describes this as feedback fatigue; varied wording and a specific reason for the mistake hold attention better than a plain "Wrong".
- Independent write-ups question how well streaks and badges teach anything on their own. They help people come back; the practice is what does the teaching.

**What the app does**

- A practice session is 5, 10 or 20 questions. Question types rotate, so you don’t get the same kind of question twice in a row when another kind fits.
- The feedback footer appears after each answer, says what was right or wrong in one line and moves focus to Continue, so Enter carries you through.
- Praise and correction lines come from short pools, and the same line never shows twice in a row.
- A wrong answer puts the item back into the queue once, and it comes back as a different question type.
- There is a daily streak, kept low-key: one line on the home page, no badges.

Sources: [Duolingo UX breakdown, 1 year of daily use](https://uxplanet.org/duolingo-ux-breakdown-1-year-of-daily-use-a290f461de2d), [Analyzing Duolingo after 400 days](https://uxplanet.org/analyzing-duolingo-from-product-design-perspective-after-400-days-of-non-stop-practice-c4d4809bdb37), [Atashpendar, PhD thesis on gamified learning (University of Luxembourg)](https://orbilu.uni.lu/bitstream/10993/65895/1/PhD_Thesis-Final-AryobarzanAtashpendar.pdf), [Popular Science: do language apps work?](https://www.popsci.com/science/do-language-apps-duolingo-work/), [What I learned building a language learning app](https://www.lesswrong.com/posts/iBiy7BLhzwzCp2pcS/what-i-learned-building-a-language-learning-app)

## 2. Spaced repetition

**Finding:** reviewing an item just before you would forget it beats cramming. A Leitner box system is the simplest version that still works, and it needs no server.

**What the app does:** every letter and word sits in one of five boxes. A correct answer moves a new or due item up a box; a miss sends it back to box 1. A correct answer before the item is due counts as extra practice and doesn't move it, so repeating a letter in one sitting can't make it "known". Boxes come due after 10 minutes, 1 day, 3 days, 7 days and 16 days. Sessions take due items first, then weak ones, then new ones. Items in box 3 or higher count as "known" and fill in their square on the progress grid. A correct answer given after asking for a hint, or a self-graded "I said it right", counts as a soft pass: the item keeps its box instead of moving up.

## 3. Typing Hangul

**Findings**

- Most beginners don't have a Korean keyboard installed, and many don't want to install one just to try a lesson.
- Those who do install one hit a well-known React problem: while the Korean IME is still composing a syllable, the Enter key fires with `isComposing` true (or `keyCode` 229). Handling Enter at that point submits half a syllable or a duplicate character.
- Hangul syllables are built by arithmetic in Unicode: 0xAC00 + (initial × 21 + vowel) × 28 + final. That makes it cheap to compose, decompose and compare answers letter by letter without a library.
- Existing virtual keyboard packages for Hangul use the standard dubeolsik (two-set) layout, so learners who later install a real Korean keyboard already know where the keys are.

**What the app does**

- Every Hangul answer box has three ways in:
  - a real Korean keyboard, if you have one;
  - an English keyboard, where keys are mapped to the dubeolsik layout (d = ㅇ, k = ㅏ, so "dkdl" types 아이);
  - an on-screen keyboard with the lesson's letters highlighted.
- The mapping happens in `onChange`, not `keydown`, so it also works with mobile keyboards and paste. Enter is ignored while an IME is composing.
- Backspace removes one letter at a time (아 → ㅇ), the way a Korean keyboard does.
- Wrong answers are compared letter by letter, so the feedback can say "The vowel should be ㅓ, not ㅏ" rather than only "Incorrect".
- Romanized answers ignore case, spaces and hyphens, and accept one typo in answers of four letters or more, with a note showing the correct spelling.

Sources: [React IME composition pitfalls (Classmethod)](https://dev.classmethod.jp/en/articles/react-ime-composition-pitfalls/), [Why East Asian users are raging at your Enter key handler](https://dev.to/yukimi-inu/why-16-billion-east-asians-are-quietly-raging-at-your-enter-key-handler-1po0), [React issue 3926 (IME and onChange)](https://www.github.com/facebook/react/issues/3926), [es-hangul by Toss](https://github.com/toss/es-hangul), [hangul-unicode](https://www.github.com/coarchive/hangul-unicode), [Unicode note on Hangul decomposition](https://www.unicode.org/L2/L2006/06310-hangul-decompose9.pdf), [hangul-virtual-keyboard](https://www.npmjs.com/package/hangul-virtual-keyboard), [react-hangul-virtual-keyboard](https://www.npmjs.com/package/react-hangul-virtual-keyboard)

## 4. Hearing Korean (speech synthesis)

**Findings**

- `speechSynthesis` is in every major browser, but whether a Korean voice exists depends on the operating system. Windows often has none until the Korean language pack is added; Chrome on desktop adds online Google voices; Android and iOS usually have one.
- Chrome sometimes drops an utterance that is queued right after `cancel()`.

**What the app does**

- It picks the best Korean voice it can find, preferring natural, online and neural voices.
- If there is no Korean voice, a quiet notice says so (it can be hidden) and links to step-by-step instructions in Voice & settings, which open by default in that case with the detected platform first. Sound buttons are struck through and say why when tapped, tappable words show their romanization instead, and listening questions are left out of practice.
- The default speed is 0.85, with a slider to change it, and every play button has a slow version next to it.
- "Read and type" never plays sound. In the other modes the answer is read aloud after each question unless listening questions are turned off.
- It waits 50 ms after cancelling before speaking again.

Sources: [MDN: Using the Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API), [caniuse: Speech synthesis](https://caniuse.com/web-speech)

## 5. Speaking Korean (speech recognition)

**Findings**

- `SpeechRecognition` works in Chrome, Edge and Safari (prefixed as `webkitSpeechRecognition` in some). Firefox has no support.
- In Chrome the audio is sent to Google's servers to be transcribed. Learners should be told that.
- Newer versions of the spec add on-device recognition (`processLocally`, `SpeechRecognition.available()` and `install()`). Edge documents it behind a flag in preview builds; it isn't something to rely on yet.
- Recognizers are tuned for whole sentences. A single syllable such as 이 or 오 is often heard as a number, a different word, or nothing at all.
- Shadowing apps get around missing recognition by recording the learner and playing the model and the recording one after another.

**What the app does**

- It asks for up to five alternatives and accepts any of them. Some words also carry a list of likely mishearings to accept (for example, 이 often comes back as the digit 2, and 오이 as "5이"), and digits are read back as Korean numbers.
- An answer that is close but not exact (60% or more of the letters match) gets a "close" result. The app shows what it heard, in Hangul and in English letters, and says which letter differed.
- "I said it right" is always on offer. It counts as a soft pass, because the recognizer is sometimes wrong when the speaker isn't.
- Where recognition isn't available (Firefox, for example), the speaking question becomes "Record and compare": hear the model, record yourself, then play the two one after another.
- The privacy note on the settings page explains where audio goes. Recordings stay in the tab and are never uploaded. On-device recognition can be turned on where the browser supports it.
- The drill pages run recognition in continuous mode, so you can read a whole line aloud and see which syllables were heard.

Sources: [MDN: SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [Microsoft Edge: on-device speech recognition](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/speech-recognition-api), [Web Speech API draft spec](https://webaudio.github.io/web-speech-api/), [caniuse: Speech recognition](https://caniuse.com/speech-recognition), [Chrome: Voice-driven web apps](https://developer.chrome.com/blog/voice-driven-web-apps-introduction-to-the-web-speech-api?hl=en)

## 6. Access for everyone

- Practice setup has "Right now I can’t… speak out loud" and "… listen to audio" switches, which drop speaking or listening questions. Duolingo offers the same, and it matters on a bus or in a library.
- Every control can be reached by keyboard: number keys 1 to 4 pick an answer, Enter checks and continues, and the arrow keys move between letters and flash cards.
- Stroke animations respect `prefers-reduced-motion`.
- Right or wrong is never shown by colour alone: the feedback always has a word and an icon too, and missed syllables in drills and missed answers in the summary get a dashed border as well as red.

## 7. Visual direction

The page is styled like a Korean writing notebook (원고지): letters sit in practice squares with dashed centre guides, and lesson progress is a row of those squares filling in. Blue from the taegeuk is used for actions and red only for corrections, so red always means "look again". Glyphs are set in Noto Serif KR, close to handwritten forms, and the interface in IBM Plex Sans KR.

## 8. Showing new learners around

- In a test of 70 people, reading a tutorial first didn't raise task success (91% against 94% for people who skipped it), so the guide is part of the home page, not a pop-up tour.
- Few people look for a site map (7% in one older study), and compact maps that show everything at once work best. The app map sits above the lessons and stays open until the learner hides it.
- Duolingo moved to a single path because learners weren't sure they were using it correctly, and long-time users then missed being able to choose. The map marks one start and locks nothing.
- The map is nested lists of links, not an ARIA tree, which W3C says few sites need. No study was found of a map like this one on a landing page, so watch a few newcomers use it.

Sources: [NN/g: Mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/), [NN/g: Site map usability](https://www.nngroup.com/articles/site-map-usability/), [Duolingo: New home screen](https://blog.duolingo.com/new-duolingo-home-screen-design/), [NBC News on the Duolingo redesign](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655), [W3C: Navigation treeview example](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/)

## 9. The order of the roadmap

- Courses disagree on letter order, and no evidence was found that one order works better. Most Korean textbooks teach some consonants before the compound vowels. Korea University's, like this app, finishes the vowels first.
- Final consonants come before sound changes, because the changes act on them.
- The "ready to move on" checks are our own suggestions. No measured time for learning Hangeul was found, so the roadmap gives none.

Sources: [Choi: Hangeul order in university textbooks](https://cks.pccu.edu.tw/var/file/277/1277/img/1238/07.pdf), [Review of textbooks since 2007](https://scholar.kyobobook.co.kr/article/detail/4010027138831), [National Institute of Korean Language: letters](https://www.korean.go.kr/hangeul/cpron/01_elementary/02_vowel.htm), [Dunlosky et al. 2013](https://scholars.duke.edu/publication/954654)
