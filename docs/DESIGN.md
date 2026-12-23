# Design note

## Concept
One sheet of 원고지.

## Thesis
The practice square is the only container. Anything that isn't a letter sits directly on the paper, organised by type and thin rules, and every choice, count, progress mark and result is written into squares, the way a student fills a practice sheet.

## Preserved
- The 원고지 square with dashed centre guides, as the basic unit.
- Progress as a row of squares that fill with ink.
- Heavy serif glyphs at a scale far above the quiet sans interface.
- Taegeuk blue for actions, red only for corrections (a teacher's pen), green for right.
- Thin rules between lessons and table rows.
- Stroke-order drawing, kept to the Learn writing page. Everywhere else letters stand still.

## Pushed
- Home opens on a practice line: one model square, then copy squares where the letter fades out, as in a 따라 쓰기 workbook. The line runs off the right edge of the page.
- Drill lines are written one syllable per cell, so reading aloud happens on manuscript paper.
- Rounded boxes are gone: sections are separated by rules, and settings use a heading column beside the controls.
- Choices that used to be pills (lesson steps, filters, question counts, speeds) are strips of joined cells. Lesson numbers and the due count sit in squares.
- The session summary is a graded row: one square per answer, inked green or marked red. Second tries sit after a ruled line, so the headline counts the first pass ("3 of 5 right first time") and says how many misses were fixed.
- The app map is a tree drawn with the same thin blue rules as the grid: a trunk, one branch per area, and places hanging from a rail as small squares. It's nested lists of links, always open unless hidden, and stacks on narrow screens. The roadmap uses the numbered squares from the lesson list, joined by a road that turns dotted where there are no lessons yet.
- Circles are kept for sound only (play, slow, microphone), echoing the silent ㅇ. Squares mean letters; circles mean listening or speaking. Close, replay, shuffle and the practice-setup choices are square, and homework progress is a row of small squares.
- Known letters are filled with ink, learning ones outlined in blue, new ones only ruled, with the same legend wherever the squares appear.

## Rules the critique enforced
- Red is only for marking an answer: a wrong choice, a missed square, the wrong-order example in Lesson 2. Device problems (no Korean voice, a blocked microphone), validation messages, destructive confirmations and the Continue button after a miss are ink. Recording and listening are blue with a moving ring or dot.
- Every block of Hangeul speaks when tapped, outside tests: practice squares, letter keys, drill cells and progress squares (`SaySquare`, `SayBlock`, `useSayPick`). A block that is the question stays silent until it's answered. The tracing pad is for drawing, so it stays silent too, and the small squares in the app map are links, so they open their page instead.
- Sound is honest. With no Korean voice, sound controls are struck through and explain themselves when tapped, tappable words show their romanization instead, listening questions are left out, and Listen mode says why it can't be picked. Drills light up each word at reading pace instead of playing, and record-and-compare shows the romanization to read.
- Single choices and multiple choices never look alike: the practice mode is a chosen row (a blue rule in the margin and a wash), while "Leave out" uses real checkboxes.
- Right and wrong never rest on colour alone: a miss is a dashed open square, and answered choices carry a tick or a cross.
- Grading is honest: a romanization slip that makes another real syllable (yoyu for 요요) is a wrong vowel, not a typo, and the answer names the block that differs. A second try in the same session keeps the item in the first review box.
- Dark mode is the same sheet at night: graphite paper, chalk-white ink, the grid still printed in blue. It follows the device setting.
- Bangla is set in Hind Siliguri beside the Korean type, with taller headings so the signs above and below the letters don't touch, and Bangla digits throughout. The language switch is two joined cells at the top right, each named in its own language. It sits between Log in, which becomes the learner's photo once they're signed in, and the settings gear. Below 980px the links move to their own line so these three keep that corner. The gear is the one icon-only link in the bar, so it carries its name as a label and tooltip.
- On phones the six lesson sections are two rows of joined cells, so Practise is always in view; the lesson head is one line and the learn steps show numbers only.

## Why it works
A beginner's first Korean notebook is the most familiar object in this subject, and its grid already does the job cards were doing: it groups, it shows progress, and it gives each letter the same space. Removing the containers lets the glyphs carry the hierarchy, which is the point of the app.

## Removed as generic
- A card around every section, and the 2×2 grid of radio cards in practice setup.
- The same six controls repeated under every drill, with four identical blue buttons. Speed is now one control for the page, and the per-drill buttons are quiet so the syllable lines lead.
- Pill-shaped steps, filters, tags and badges, and pill backgrounds on the active nav link.
- The split hero with a headline on the left and a picture on the right.
- A centred summary built around one large percentage.
- Small "Lesson 1" labels above headings, and decorative visited dots on tabs.
- Red lips on the mouth diagrams (red is reserved for corrections).
- A red banner about the device on every page; it is now a quiet, dismissible ruled line.
- A turtle icon for slow playback; the button now says "slow".
- A 10px radius on every control.
