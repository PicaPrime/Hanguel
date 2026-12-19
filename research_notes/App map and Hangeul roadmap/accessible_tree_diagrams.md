# Accessible, responsive tree diagram (app map) in HTML/CSS

Accessed 2026-12-20. "Prototype" means a throwaway page I built and screenshotted in headless Chrome. It is my own check, not a published source.

## 1. Semantics: nested lists or ARIA tree?

### Takeaway
Use nested `<ul>` links inside a labelled `<nav>`. Do not use `role="tree"`.

### Cited Findings
- The W3C guide says the disclosure pattern suits most sites better, "because few sites need the additional keyboard functionality required to support the ARIA tree role". It also warns of support gaps, "especially for mobile/touch devices". — [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/)
- A tree needs arrow keys, Home/End, type-ahead and expand/collapse. — [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/examples/treeview-navigation/)
- W3C recommends lists for menu structure, so assistive tech can announce the item count, plus a short label on each `<nav>`. Use `<ol>` only when sequence matters. — [W3C WAI](https://www.w3.org/WAI/tutorials/menus/structure/)
- Adrian Roselli (expert opinion) builds site navigation from nested lists in `<nav>` with no menu roles. — [Roselli](https://adrianroselli.com/2019/06/link-disclosure-widget-navigation.html)
- JAWS announces the item count, nesting level and list end. NVDA announces the count and "out of list"; this source does not mention a level for NVDA. A child list must sit inside its parent `<li>`. — [BFIT-Bund](https://publikationen.bfit-bund.de/accessible-uie/liste.html). Carbon's older tests do report a level for NVDA. — [Carbon v10](https://v10.carbondesignsystem.com/components/list/accessibility)
- Safari/VoiceOver drops list semantics under `list-style: none`, except inside `<nav>`. `role="list"` restores them. — [Scott O'Hara](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html). A December 2025 bug reports the problem on iOS, closed as a duplicate in 2026. — [WebKit](https://bugs.webkit.org/show_bug.cgi?id=304137)

### Inferences
- With no collapsing, neither the tree role nor the disclosure pattern is needed.
- `role="list"` is redundant inside `<nav>`, but harmless insurance.

### Gaps
- I found no Roselli or O'Hara article on `role="tree"` for navigation, and did not test with a screen reader.

## 2. Layout and narrow screens

### Takeaway
Indented lists are better for finding things, which is this map's job. No study found matches this exact case. Use an indented tree on phones, and a top-down root with indented columns on wide screens.

### Cited Findings
- 36 novice users (5 later excluded for poor eye-tracking data) compared indented lists with graphs. List users finished faster (p<.02) and searched more efficiently. Graph users processed information more efficiently once they found it. Accuracy did not differ significantly. The graphs were **force-directed** ontology diagrams, not tidy trees, so this is indirect evidence. — [Fu, Noy & Storey](https://www.semantic-web-journal.net/system/files/swj861_0.pdf)
- On small screens, indentation uses up horizontal space and deeper nesting uses more. This is an observation, not a measured result. — [Lam et al. 2006](https://www2.cs.sfu.ca/~stella/papers/2006/ijhci.pdf)
- Reflow (1.4.10, AA): no two-dimensional scrolling at 320 CSS px, equal to 1280px at 400% zoom. Diagrams "required for understanding" are exempt. — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

### Inferences
- A link tree can be shown as an indented list without losing meaning, so do not rely on the diagram exemption.
- Putting 20 leaves in one row is unworkable. Five columns with leaves stacked below fits about 1024px and up.
- Prototype: one DOM (5 branches, 15 leaves) had no sideways overflow at 320, 375 or 1200px. At 375px it was about 1,050px tall with 44px rows.

### Gaps
- Burch et al. 2011 (IEEE TVCG) tested root position in four directions and is the closest orientation study. I could **not open it**; search snippets say only that traditional and orthogonal layouts beat radial. Do not cite it for top-down versus left-to-right.
- I found no study of tree orientation on phones.

## 3. Connector lines, zoom and WCAG

### Takeaway
Draw connectors as CSS borders on `li::before` and `li::after`. They stretch with wrapped text and survive forced colours with no JavaScript.

### Cited Findings
- Non-text contrast (1.4.11, AA): 3:1 for graphic parts "required to understand the content", unless the information is available in another form. — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- Target size (2.5.8, AA): 24×24 CSS px, or enough spacing. The stricter 2.5.5 uses 44×44, which W3C encourages for important controls. — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- Forced colours replaces `border-color`, `background-color` and SVG `fill`/`stroke`, sets `box-shadow` to none, and removes `background-image` values that are not URLs. — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors)

### Inferences
- Indentation and list markup also carry the hierarchy, so lines are arguably exempt from 3:1. Meet it anyway.
- Do not draw lines with gradients, shadows or background fills; forced colours can erase them.
- SVG lines need measured coordinates, recalculated on every wrap, resize or font change.
- Prototype: lines stayed joined with wrapped labels, with root font at 200%, and in emulated high contrast.
- Prototype: at 200% text on 375px, rem indents broke words ("Conson/ants"). Px indents (20px + 12px per level) fixed it.

### Gaps
- Not tested in Firefox, Safari or real Windows High Contrast.

## 4. Always expanded or collapsible?

### Takeaway
Keep everything expanded. Support is expert guidance, not controlled data.

### Cited Findings
- NN/g (opinion based on practice; no data given for this point): show everything when users need most of the content. Content hidden in an accordion "may be missed altogether", and the extra clicks add up. — [NN/g desktop](https://www.nngroup.com/articles/accordions-on-desktop/)
- Counterpoint: NN/g strongly favours accordions for long **mobile** pages, as an overview. The evidence is qualitative. — [NN/g mobile](https://www.nngroup.com/articles/mobile-accordions/)

### Inferences
- The map is itself the overview. Collapsing it would hide the features new users fail to find.
- If it feels too long on phones, drop leaf descriptions before adding toggles.

### Gaps
- I found no experiment on trees of about 20 nodes.

## 5. Marking start, current and done

### Takeaway
Use visible words plus a shape. Colour is only a third cue.

### Cited Findings
- Colour must not be "the only visual means of conveying information" (1.4.1, level A). Adding shape or text satisfies this. — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- `aria-current` takes `page`, `step`, `location` or `true`. Mark only one element per set, and style it separately. — [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current)
- Visual cues needed to identify a state must reach 3:1. — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

### Inferences
- "Start here" is advice, not location. Use text inside the link, not `aria-current`.
- On the landing page, only the root is "you are here": `aria-current="page"`.
- For the learner's next lesson in a roadmap, `aria-current="step"` fits.
- Done: a check icon (`aria-hidden`) plus the visible word "Done". Generated CSS text can be read aloud, so do not put a tick in `content`. — [Ben Myers](https://benmyers.dev/blog/css-can-influence-screenreaders/)

### Gaps
- No user testing found comparing badge styles.

## Implementation recommendations

| # | Do this | Confidence |
|---|---|---|
| 1 | `<nav aria-label="App map">`, root link, nested `<ul role="list">`; child lists inside the parent `<li>`; no tree roles or custom arrow keys | High |
| 2 | One DOM. Base: indented tree. From `64rem`: root on top, five-column grid, leaves still indented | Medium-high |
| 3 | Connectors as 2px borders on pseudo-elements, at least 3:1 | High |
| 4 | Whole node is the link, `min-height: 44px`, 8px gaps, visible focus outline | High |
| 5 | Indents in px, not rem; nodes `min-width: 0`; wrap, never truncate | High |
| 6 | Always expanded, with no toggles | Medium |
| 7 | "Start here" and "Done" as visible text, plus icon or thicker border | High |
| 8 | Check at 320px, 400% zoom, forced colours, and with one screen reader | High |

Connector CSS, condensed from the px prototype:

```css
.map li { position: relative; padding-block-start: .5rem; padding-inline-start: 20px; min-width: 0 }
.map ul { list-style: none; margin: 0 0 0 12px; padding: 0 }
.map li::before { content: ""; position: absolute; inset-inline-start: 0; inset-block: 0;
  border-inline-start: 2px solid var(--line) }
.map li:last-child::before { inset-block-end: auto; block-size: calc(.5rem + 22px) } /* stop at elbow */
.map li::after { content: ""; position: absolute; inset-inline-start: 0;
  inset-block-start: calc(.5rem + 22px); inline-size: 20px; border-block-start: 2px solid var(--line) }
```

On wide screens, override the first level only: `::before` becomes a short vertical drop at 50%, and `::after` a top rail running from 50% on the first column to 50% on the last.
