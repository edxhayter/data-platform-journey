# Tasks

## 1. Tokens, type and base look

- [x] 1.1 Add `fonts/lexend.ttf` and `fonts/lexend-OFL.txt`, declare Lexend with `@font-face`, and set it as the page font; verify in the browser that computed `font-family` on the question, list and deep dive resolves to Lexend and that no request goes to another host
- [x] 1.2 Define the colour, line, shadow and font tokens as custom properties on `:root` in `styles.css` (values from design Decision 1); verify by a browser check that reads each token
- [x] 1.3 Restyle the page ground, white square panels with soft shadow, and the dark left-edge bar; remove rounded corners from panels, buttons and options; verify with a browser check that the main panels and controls have `border-radius: 0`
- [x] 1.4 Add a visible focus style for every focusable control (navy outline, at least 3:1) and a `prefers-reduced-motion` rule that turns off transitions and graph animation; verify by tabbing through the page and by a browser check with reduced motion emulated

## 2. Page structure, footer and frame

- [x] 2.1 Rebuild the title bar: "Data Platform Journey" with "Journey" picked out, the Diagram/List switch, the corner dot grid, and "Open in new tab" when framed; remove the header date; verify the link text and that it opens a new tab with the journey in the address
- [x] 2.2 Add the footer ("Features as of end of 2026." and the not-affiliated note) below the work area, shown in and out of an iframe; verify in a 760 × 600 iframe that the footer is visible and the page still fits the frame
- [x] 2.3 Set `class="in-frame"` on `<html>` when framed, and add the standalone frame: introduction, byline slot, how-it-works and sources note, and the trademark notice, all hidden under `.in-frame`; verify both cases with browser checks
- [ ] 2.4 Agree the introduction wording with the owner (no byline, at the owner's choice); verify the owner has approved the text

## 3. Question panel

- [x] 3.1 Add the optional `keyPhrase` field to the content check (non-empty, appears exactly once in the prompt) with unit tests for valid, empty, missing-from-prompt and repeated cases; verify with `npm test` and `npm run check`
- [ ] 3.2 Propose a key phrase for each question, agree them with the owner, and add them to `content/questions.json`; verify with `npm run check`
- [x] 3.3 Lay out the panel as in the mock-up: scope line (question number, stage, progress strip with a "Stage N of 7: <stage>" text equivalent, "Choose one" or "Choose all that apply"), light headline with the key phrase in `<strong>`, square options with descriptions, outlined Back, navy Next with a long arrow; verify against the mock-up at 1440 px and by a check on the scope text for question 9
- [x] 3.4 Change "Restart" to "Start over" and the completion message to "All questions answered"; verify by completing the busiest journey in a browser check
- [x] 3.5 Phone and iframe layout of the panel: two-column options without descriptions below 800 px, full-width Back and Next row, single column below 480 px; verify at 760 × 600 and 390 px with no sideways scrolling

## 4. Graph

- [x] 4.1 Build the Cytoscape stylesheet from the CSS tokens, wait for Lexend before the first layout (1.5 s limit, re-layout on late load), and set the node font to Lexend; verify the labels render in Lexend and the layout does not shift after load
- [x] 4.2 Draw questions as navy square nodes, the current question as white with a dashed navy outline, capabilities as white squares with a navy left bar, and the open capability as navy; make sets invisible containers; verify with screenshots and a check on the selected node's style
- [x] 4.3 Switch edges to taxi routing with answer labels on each answer's own run; verify on the busiest journey at all three sizes that labels do not overlap nodes or each other, and apply the fallback in design Decision 3 if they do
- [x] 4.4 Draw open stages as light panels headed by name and count, and folded stages as white boxes with the name and a large count; verify with the folded "Get it in" check
- [x] 4.5 Remove the SF/DB badge images and show "Snowflake only" or "Databricks only" when a capability has one entry; verify with the phase 1 test content, which has one-platform capabilities
- [x] 4.6 Wrap the stage overview onto rows on a narrow canvas with a preset layout and row-to-row edges; put the row placement in a pure function with unit tests; verify in a 760 × 600 iframe that the seven boxes wrap in journey order and are readable
- [x] 4.7 Add the zoom tools at the canvas edge: zoom out, zoom in, "Zoom to fit" and the level readout ("Stage overview" in the overview); verify the buttons zoom about the centre, the readout updates, and the existing overview checks still pass

## 5. Deep dive

- [x] 5.1 Rebuild the panel as in the mock-up: crumbs and close, name, "in Snowflake and Databricks" with the names in their text colours, summary, and "Why you're seeing this" as a left-ruled note; remove the date line; verify the heading text and contrast with the skill's check
- [x] 5.2 Lay out the platform columns as a row-aligned grid (Product, How it works, Note, Docs) with blue and coral heading underlines, leaving out a row both sides lack; verify the Note row starts at the same height in both columns for the warehouse
- [x] 5.3 Add `src/config.js` with `SHOW_LOGOS = false` and the logo slot in the column headings; verify no logo `<img>` or logo path appears with the default setting

## 6. List view

- [x] 6.1 Restyle the list in the brand look, change "Change answer" to "Edit" with the accessible name "Edit: <question>", and change "Journey complete." to "All questions answered"; verify with a screen-reader-name check and the completed-journey check

## 7. Link previews

- [x] 7.1 Copy the cover PNG to `assets/cover.png` and add the title, description, Open Graph and Twitter card tags; verify the tags are present with the 780 × 440 size

## 8. Verification and review

- [x] 8.1 Update every browser check that asserts old labels, then run all browser checks, `npm test` and `npm run check`; verify all pass
- [x] 8.2 Run the design skill's `look.mjs` on the site and on the iframe host page; fix every contrast and clipped-text finding, or record why it is expected (for example, a stage panned off the canvas edge)
- [x] 8.3 Take screenshots at 1440 px, in the 760 × 600 iframe and at 390 px, and compare them with the B2 mock-up; fix differences that are not explained by design Decision 3's canvas limits
- [ ] 8.4 Owner review of the running site at all three sizes; verify the owner approves

## 9. Owner review changes

- [ ] 9.1 Cut the introduction to one sentence; remove the byline; verify the standalone page shows the introduction and no byline
- [ ] 9.2 Move how it works, sources and the trademark notice into an "About and sources" dialog opened from the footer; verify no page scroll at 1280 x 800 and that the dialog opens and closes with Escape
- [ ] 9.3 Widen the deep dive to half the work area (at least 420 px) at 1000 px and wider, and set notes as footnotes (run-in "Note", smaller muted text, no box); verify at 1440 px
- [ ] 9.4 Tighten the graph's rank spacing; verify answer labels still overlap nothing on the busiest journey at all three sizes
- [ ] 9.5 Capture the tour frames from the site into `assets/tour/` with a script, and build the "How to use this guide" dialog: three steps, looping frames, Back, Next, Skip tour, Escape, shown once, reopened from the footer, still frames with reduced motion; verify each scenario in a browser check
- [x] 9.7 Mark "Neither of these" and "None of these" as exclusive answers; the panel clears the other answers when one is ticked, and the engine and content check refuse a mix; verify with unit tests and a browser check
- [ ] 9.6 Rerun all browser checks, `npm test` and `npm run check`; verify all pass

## Workflow follow-up

- Archive the change and sync its specs.
- Merge `feature/phase-3-visual-design` into main when the owner approves.
- In `deploy-to-github-pages`, make the `og:image` URL absolute.
