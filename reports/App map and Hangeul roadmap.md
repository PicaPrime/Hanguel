# Show newcomers one start, eight stages

Put a small, always-visible tree in the landing page itself, directly above the lessons. It should have one marked start ("Start here: Lesson 1"), every area named exactly as in the navbar, and a short line saying what you do there. Number the lessons and their six steps, because they have an order; group everything else under "Use any time". Pair the map with an eight-stage roadmap that keeps the app's own lesson order, runs from vowels to sound changes, and replaces day counts with readiness checks. One controlled test found that upfront tutorials did not help, and older studies favour compact, static maps, but no study found tested a "how to use this app" map on a landing page. The roadmap's broad shape is well supported, while no source shows that one letter order beats another. Stages 5 to 7 have no lesson in the app yet, and the page must say so.

## Tutorials did not help, so put the map in the page

A pop-up tour is the wrong tool. In a test of 70 people across four iPhone apps, **reading a tutorial did not improve task success: 91% for readers against 94% for skippers**, a non-significant gap, and readers rated the tasks harder ([NN/g 2020](https://www.nngroup.com/articles/mobile-tutorials/)).

The map must sit in the reader's path, because few people look for one: **only 7% of users turned to a site map** when learning a site's structure. The same research favoured compact, static maps that show everything in one view, and saw interactive maps cause failures ([NN/g 2008](https://www.nngroup.com/articles/site-map-usability/)). Novices were also less disoriented by a hierarchical map than a network one, in a study of just 24 adults ([Amadieu et al. 2009](https://research.ou.nl/ws/files/1022307/Amadieu-etal_LI_2009.pdf)).

Duolingo met the same confusion: learners were unsure they were using it the "correct" way, so it moved to a single path ([Duolingo 2022](https://blog.duolingo.com/new-duolingo-home-screen-design/)). Long-time users then objected to losing lesson choice ([NBC News 2022](https://www.nbcnews.com/tech/tech-news/duolingos-update-redesign-luis-von-ahn-interview-rcna44655)). So **recommend a route but lock nothing**.

## One numbered branch, with the rest open at any time

GOV.UK uses numbered steps only when a journey has a start, an end and a helpful order, not for a set of options ([GOV.UK Design System](https://design-system.service.gov.uk/patterns/step-by-step-navigation)). That gives this tree its shape (the wording below is suggested, not tested).

| Branch | Task line | When to use it | Numbered? |
|---|---|---|---|
| **Lessons** (Start here: Lesson 1) | Learn the letters from zero | First; six steps each | Yes |
| **Learn to read** | Read real words in short rounds | Alongside or after the lessons | No |
| **Learn writing** | Watch a letter drawn, then trace it | With any lesson | No |
| **Review** | Bring back what you are forgetting | After your first lesson | No |
| **Voice & settings** | Fix sound, microphone or typing | When something doesn't work | No |

The task lines matter because the names overlap. "Learn" (a lesson step), "Learn to read" and "Learn writing" sound alike, as do "Drills", "Practise" and "Review". NN/g advises against vague labels such as "Learn" and against "I want to…" as a navigation label ([NN/g 2023](https://www.nngroup.com/articles/3-ia-mistakes/)). Keep the navbar names so the two match, and let a line of about eight words separate the areas.

Show the six lesson steps once, under Lessons, linked to the learner's current lesson. Drawing all 18 steps or all 12 reading rounds would bury the structure. The new Roadmap page needs its own navbar link and a place in the map. That makes six branches, so recheck any layout planned for five.

Once progress is saved, shrink the map to the next step plus a "Show the app map" button. Guidance supports reducing help for returning users and keeping it easy to find again ([NN/g 2023](https://www.nngroup.com/articles/onboarding-tutorials/)), but no evidence was found on the best moment.

## Plain nested links beat an ARIA tree

Use nested lists of links inside a labelled `<nav>`. W3C says few sites need the keyboard behaviour the ARIA tree role requires, and warns of support gaps on touch devices ([W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/)).

Use one set of markup with two layouts: an indented vertical tree on phones, and the root on top with columns below from about 1024px. Content must reflow without sideways scrolling at 320 CSS pixels ([W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)). The research prototype (five branches, 15 leaves) did so, but was **about 1,050px tall on a 375px screen**. If that pushes the lessons too far down, cut leaf descriptions first. Keep branches open, since content inside accordions can be missed altogether ([NN/g](https://www.nngroup.com/articles/accordions-on-desktop/)). NN/g does favour accordions on long mobile pages ([NN/g mobile](https://www.nngroup.com/articles/mobile-accordions/)), but this map is already an overview.

Draw connectors as CSS borders. Forced-colours mode removes shadows and gradient backgrounds but keeps borders in a replacement colour ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors)). Make each whole node a link at least 44px high, and write "Start here" and "Done" as visible words, because colour cannot be the only cue ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)).

## Eight stages take learners from vowels to sound changes

Courses disagree on order. A review of textbooks since 2007 found most go from simple vowels to first consonants, then compound vowels, then the remaining consonants ([Woorimal Education Field Studies 2018](https://scholar.kyobobook.co.kr/article/detail/4010027138831)). This app teaches all the vowels first, a minority choice that Korea University's textbook also made ([Choi](https://cks.pccu.edu.tw/var/file/277/1277/img/1238/07.pdf)). **Keep the app's order**: no evidence of a cost was found, and a roadmap that contradicts the lesson numbers would create new confusion. The checks below, including "9 in 10", are editorial suggestions.

| Stage | What you learn | Where in the app | Move on when… |
|---|---|---|---|
| 1. Blocks and basic vowels | How a block works, silent ㅇ, ten vowels | Lesson 1 | You read all ten in random order and write them from memory |
| 2. Compound vowels | Eleven joined vowels | Lesson 2 | You know about 9 in 10; ㅐ and ㅔ sounding alike is fine |
| 3. Basic consonants | 14 consonants, consonant + vowel | Lesson 3 | You read new syllables without romanization |
| 4. Real words | Loanwords, read aloud | Learn to read (can run beside 1–3) | You sound out about 9 in 10 unseen words |
| 5. Double consonants | ㄲ ㄸ ㅃ ㅆ ㅉ | Round 12 and Learn writing; **no lesson yet** | You read and write all five |
| 6. Final consonants | Seven final sounds | Partly in Learn to read; **no lesson yet** | You can say why 낫, 낮, 낯 and 낱 sound the same |
| 7. Sound changes | Linking first, then the others | **No lesson yet** | You read 한국어 as [한구거] |
| 8. Beyond Hangeul | Words, sentences, grammar, listening | Outside this app | No end point |

Hangeul has **40 letters: 21 vowels and 19 consonants** ([NIKL](https://www.korean.go.kr/hangeul/cpron/01_elementary/02_vowel.htm)), with 27 possible finals ([NIKL](https://www.korean.go.kr/nkview/news/12/128.htm)) pronounced as only seven sounds ([Standard Pronunciation, Rule 8](https://ko.wikisource.org/wiki/표준어_규정)). Sound changes follow finals because they act on them; their internal order is a judgement. The reading course omits ㅒ ㅖ ㅙ ㅚ ㅞ ㅢ, so it cannot replace Lesson 2.

Show three habits beside every stage. Self-testing and spaced practice were the two study techniques rated high utility ([Dunlosky et al. 2013](https://scholars.duke.edu/publication/954654)). Handwriting is the third: 42 adults learning Arabic letters learned faster with pen and paper than by typing or watching ([ScienceDaily on Wiley & Rapp 2021](https://www.sciencedaily.com/releases/2021/07/210708111508.htm)). On-screen tracing was not tested, so suggest paper too.

Do not promise "Hangeul in an hour". No measured learning time was found, and the "couple of hours" claim comes without evidence from a company selling a course ([TTMIK](https://blog.talktomeinkorean.com/learn-to-read-korean/)).

## What the evidence could not settle

Burch et al. 2011, the closest study of tree orientation, could not be opened, so this report makes no research claim for top-down over left-to-right. A 2025 study of syllable-first Hangul teaching refused access and was seen only as a search summary, as were reports of King Sejong Institute's order; neither supports anything here. The handwriting study was read through a news summary, not the paper. The pronunciation rule comes from a Wikisource transcription with small typos, so check it against NIKL's current text before quoting it.

The site-map figures date from 2008 or earlier. The prototype was checked only in headless Chrome, without Firefox, Safari, real Windows High Contrast or a screen reader.

## Conclusion

The map says where things are; the roadmap says what comes next and how you know you are ready. Keep them separate, and make both match the navbar and lesson numbers word for word.

To close the biggest evidence gap cheaply, watch about five newcomers and ask, "Where would you start?" and "Where would you practise writing?" The roadmap also shows what to build next: a final-consonants lesson, because it unlocks sound changes.
