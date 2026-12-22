# Proposal

## Why

The site works but has only a functional look: stock colours, a purple capability colour, uppercase labels and small coloured "SF" and "DB" badges. It will be published in two places: inside the company's blog posts as a 600 px iframe, and as a standalone site on GitHub Pages. In both it has to look like the company's own work, read clearly for newcomers and business users, and treat both platforms fairly. Without firm direction and real brand material, a visual pass tends to produce a generic, AI-made look. This change fixes the direction first, and names what the owner supplies before the build starts.

## What Changes

- **Design direction.** The design-taste-frontend skill places this as a working tool, not a marketing page. The page as a whole follows its "worktop" direction: the graph fills the screen and the tools sit at its edges. The deep dive follows "ledger room": a comparison against a fixed key. The question panel follows "spotlight": one decision at a time.
- **Brand layer.** Colours, type and logo come from the owner's brand assets, set once as design tokens, so the iframe sits naturally in the blog and the standalone site looks like the company's own. The skill's default type (Instrument Sans) is used only if no brand typeface is supplied.
- **Graph styling.** New styles for question, answer, capability and stage nodes, edges and labels. The stage overview wraps onto more than one row when the canvas is narrow, so it can be read in the 600 px iframe.
- **Platform identity.** Each platform is shown by a name badge in its own colour. Slots for the official Snowflake and Databricks logos are built in, behind one setting that stays off until the owner has written confirmation from the vendors that the use is allowed. A trademark notice names both marks.
- **Deep dive as a comparison table.** Both platform columns use the same rows (product, how it works, note, links), so the two line up row by row.
- **Question panel.** One question at a time, with progress through the lifecycle stages shown.
- **Standalone site frame.** On GitHub Pages the site has a short introduction, a "how this works and sources" note, the "as of end of 2026" date, and a footer with the trademark notice. Inside an iframe only the tool is shown.
- **Standard interface wording.** Labels change to common interface terms: "Open in new tab" (was "Open full screen"), "Zoom to fit" (was "Fit to view"), "Start over" (was "Restart"), "Edit" (was "Change answer"), "All questions answered" (was "Journey complete"), and "Why you're seeing this" (was "Why it's here"). The owner confirms the final list.
- **Accessibility and motion.** Text and controls meet WCAG 2.2 AA contrast, focus is always visible, and readers who ask for reduced motion get no animation.

### Waiting on the owner

The build does not start until these are settled:

1. **Brand assets:** colours, typefaces, logo and its usage rules, and a real blog post to match the iframe against.
2. **References:** two or three sites or tools whose look the owner likes, and anything to avoid.
3. **Logo permission:** written confirmation from Snowflake and Databricks contacts. Until then the logo setting stays off. Snowflake's Partner Content Guidelines (May 2020) do not allow its icons or logos in partner blogs without a Snowflake co-author and review, but make an exception for its place in architecture diagrams. Databricks' brand portal could not be read and needs checking in a browser.
4. **Wording:** the owner accepts or changes the label list above.

## Capabilities

### New Capabilities
- `platform-identity`: how each platform is shown (name badges in platform colours, optional official logos behind a setting, and the trademark notice).
- `visual-style`: the design tokens and rules that every view follows: brand colours and type, contrast, focus visibility and reduced motion.

### Modified Capabilities
- `journey-graph`: capability nodes show platform identity instead of "SF"/"DB" badges; the stage overview wraps onto more than one row on a narrow canvas; the fit control is renamed "Zoom to fit".
- `capability-deep-dive`: both platform columns use the same rows; the reasons heading becomes "Why you're seeing this".
- `question-flow`: the panel shows progress through the stages; "Restart" becomes "Start over" and the completion message becomes "All questions answered".
- `site-layout`: a standalone page frame (introduction, sources note, date, trademark footer) shown only outside an iframe; "Open full screen" becomes "Open in new tab".
- `journey-list`: "Change answer" becomes "Edit", with the question still named for screen readers.

## Impact

- `styles.css` (rewritten around design tokens), `index.html` (page frame), `src/graph-view.js` (Cytoscape styles, overview wrapping, badges), `src/deep-dive.js`, `src/question-panel.js`, `src/journey-list.js` and `src/main.js` (labels and the frame).
- New font files with their licence, and logo files only once permission is confirmed.
- No change to the content files or the journey engine.
- Browser checks that assert label text are updated, and the skill's visual check runs at phone, iframe and desktop sizes.
