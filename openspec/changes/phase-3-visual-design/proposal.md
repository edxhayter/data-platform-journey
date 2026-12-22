# Proposal

## Why

The site works but has only a functional look: stock colours, a purple capability colour, uppercase labels and small coloured "SF" and "DB" badges. It will be published in two places: inside the company's blog posts as a 600 px iframe, and as a standalone site on GitHub Pages. In both it has to look like the company's own work, read clearly for newcomers and business users, and treat both platforms fairly. Without firm direction and real brand material, a visual pass tends to produce a generic, AI-made look. This change fixes the direction first, and names what the owner supplies before the build starts.

## What Changes

- **Design direction.** The agreed reference is `mockups/b2-worktop-map.html`, built from the design-taste-frontend skill's "worktop" starter: the question runs across the top, the graph fills the working area, and the tools sit at its edge. The deep dive is a two-column comparison against a fixed set of rows.
- **Brand layer.** The owner's own visual style, set once as design tokens: a pale blue-grey ground, square white panels with a soft shadow, navy ink, a dark bar down the left edge, a small coral dot grid in the title bar, and the Lexend typeface (OFL). Headlines are light, with the key phrase in a heavier weight. Primary actions are a navy block with a long thin arrow. The company is not named on the site.
- **Graph styling.** Questions are navy square nodes. Answers are labels on square-routed links. Capabilities are white square nodes with a navy edge, and the open capability is filled navy. A finished stage folds into a tile showing its name and capability count. The stage overview wraps onto more than one row when the canvas is narrow, so it can be read in the 600 px iframe.
- **Platform identity.** Blue is used only for Snowflake and coral only for Databricks, as column headings and underlines; text in those colours uses darker shades to meet contrast. Slots for the official Snowflake and Databricks logos are built in, behind one setting that stays off until the owner has written confirmation from the vendors that the use is allowed. A trademark notice names both marks.
- **Deep dive as a comparison table.** Both platform columns use the same rows (product, how it works, note, links), so the two line up row by row.
- **Question panel.** One question at a time, with progress through the lifecycle stages shown.
- **Footer, everywhere.** A slim footer, shown on the standalone site and inside the iframe, gives the "as of end of 2026" date and says the guide is independent and not affiliated with or endorsed by Snowflake or Databricks.
- **Standalone site frame.** On GitHub Pages the site also has a one-sentence introduction (no byline, at the owner's choice), an "About and sources" dialog, and the trademark notice. Inside an iframe these are not shown.
- **Cover image.** A 780 × 440 cover for the blog post and link previews (`mockups/cover/cover.svg`, exported as a 2x PNG), in the same style: navy ground, the title, one line on what the tool does, and a row of stage tiles (names only).
- **Standard interface wording.** Labels change to common interface terms: "Open in new tab" (was "Open full screen"), "Zoom to fit" (was "Fit to view"), "Start over" (was "Restart"), "Edit" (was "Change answer"), "All questions answered" (was "Journey complete"), and "Why you're seeing this" (was "Why it's here"). The owner confirms the final list.
- **Accessibility and motion.** Text and controls meet WCAG 2.2 AA contrast, focus is always visible, and readers who ask for reduced motion get no animation.

### Waiting on the owner

The build does not start until these are settled:

1. **Brand and references:** settled. The owner supplied a LinkedIn promo card, a Tableau dashboard and a blog cover, and approved the B2 mock-up. Exact hex values may be refined if the owner supplies a brand kit. The blog page is not needed before the build.
2. **Byline:** none; the owner chose to leave it out.
3. **Logo permission:** written confirmation from Snowflake and Databricks contacts. Until then the logo setting stays off. Snowflake's Partner Content Guidelines (May 2020) do not allow its icons or logos in partner blogs without a Snowflake co-author and review, but make an exception for its place in architecture diagrams. Databricks' brand portal could not be read and needs checking in a browser.
4. **Wording:** adopted as listed above; the owner can still change any label during review.

## Capabilities

### New Capabilities
- `platform-identity`: one reserved colour per platform (blue for Snowflake, coral for Databricks), always with the name in text; official logos behind a setting that stays off; the trademark notice.
- `visual-style`: the brand look every view follows: tokens, square panels, Lexend served locally, light headlines with a key phrase, navy primary actions, contrast, focus visibility and reduced motion.

### Modified Capabilities
- `journey-content`: questions may carry an optional key phrase, checked against the prompt.
- `journey-graph`: square nodes and straight-run lines; capability nodes drop the badges and name a missing platform in text; zoom buttons and "Zoom to fit" at the canvas edge; the stage overview wraps onto rows on a narrow canvas.
- `capability-deep-dive`: both platform columns use the same aligned rows; the reasons heading becomes "Why you're seeing this"; the date moves to the footer.
- `question-flow`: the panel shows the question number, stage, a stage progress strip and the selection mode; "Restart" becomes "Start over" and the completion message becomes "All questions answered".
- `site-layout`: a footer with the date and independence note, shown everywhere; a standalone introduction shown only outside an iframe; an "About and sources" dialog with the sources note and trademark notice; a first-visit tour; link-preview details with the cover image; "Open full screen" becomes "Open in new tab".
- `journey-list`: "Change answer" becomes "Edit", with the question in its accessible name; the completion line becomes "All questions answered".

## Impact

- `styles.css` (rewritten around design tokens), `index.html` (page frame), `src/graph-view.js` (Cytoscape styles, overview wrapping, badges), `src/deep-dive.js`, `src/question-panel.js`, `src/journey-list.js` and `src/main.js` (labels and the frame).
- New font files with their licence, and logo files only once permission is confirmed.
- `content/questions.json` gains optional key phrases (agreed with the owner); no change to the journey engine.
- Browser checks that assert label text are updated, and the skill's visual check runs at phone, iframe and desktop sizes.
