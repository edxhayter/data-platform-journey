# Design

## Context

See proposal.md for why. The agreed reference is `mockups/b2-worktop-map.html`, a static HTML mock-up. The real site draws the graph differently from the mock-up, which shapes most of the decisions below:

- The graph is drawn by Cytoscape on a canvas, laid out by dagre left to right (`src/graph-view.js`). The mock-up uses positioned HTML. Cytoscape styles are set in JavaScript, not CSS, and cannot read CSS custom properties directly.
- The graph has elements the mock-up leaves out: capability **sets** (compound nodes holding the capabilities one answer brings in), the **End** node, and stages as compound parents with folding and a stage overview.
- Everything else (question panel, deep dive, list, page frame) is HTML styled by `styles.css`, with labels in `src/question-panel.js`, `src/deep-dive.js`, `src/journey-list.js` and `src/main.js`.
- Browser checks in the scratchpad harness assert some label text ("Fit to view", "Restart", "Open full screen") and must change with the wording.

## Goals / Non-Goals

**Goals:**
- Match the mock-up's look in the real site at 1440 px, in a 760 × 600 iframe and at 390 px.
- Keep one source of truth for colours and type, shared by the CSS and the Cytoscape styles.
- Keep every existing behaviour (folding, overview, deep dive, list, links, phone layout) working.

**Non-Goals:**
- No change to the journey engine or to how questions, answers and capabilities relate. The only content change is the optional key-phrase field.
- No dark mode, no new animation, no new interactions beyond the zoom buttons.
- No logo files. The setting exists, but stays off and the files are not added.
- No byline: the owner chose to leave it out.

## Decisions

### 1. Design tokens as CSS custom properties, read once into the Cytoscape style
All colours, the font stack and the shadow are defined as custom properties on `:root` in `styles.css`. When the graph starts, `graph-view.js` reads them with `getComputedStyle(document.documentElement)` and builds its Cytoscape stylesheet from them. The tokens are the mock-up's values: ground `#f1f4f9`, panel `#fff`, ink `#262b3a`, muted `#687083`, line `#dfe4ec`, wire `#9aa2b1`, Snowflake `#1a9ad6` (text `#0a6d9e`), Databricks `#ff6b4a` (text `#c2401f`).
*Alternative:* a shared `tokens.js` imported by both. Rejected because CSS would then need the values copied or injected, which is two sources again.

### 2. Lexend served locally, loaded before the first layout
`fonts/lexend.ttf` and `fonts/lexend-OFL.txt` ship with the site, declared with `@font-face`. Cytoscape measures label sizes on a canvas, so a label measured before the font loads keeps the wrong width. `main.js` therefore waits for `document.fonts.load('400 14px Lexend')` (with a short timeout so a font failure never blocks the tool) before the graph's first layout.
*Alternative:* a Google Fonts link. Rejected: it adds a third-party request from inside the employer's blog, and the spec forbids it.

### 3. Square nodes and taxi edges in Cytoscape
Node shapes change from `round-rectangle` and `cut-rectangle` to `rectangle`. Edges use `curve-style: taxi` with `taxi-direction: rightward`, which gives the mock-up's horizontal and vertical runs and fits dagre's left-to-right ranks. Answer labels are placed near the target end of their edge (`target-label` with `target-text-offset`), so each label sits on its own run into its set, as in the mock-up. The navy left bar on capability nodes is a narrow background image (a 3 px navy SVG strip at the left), because Cytoscape has no per-side border.
*Alternative:* replace Cytoscape with positioned HTML, as in the mock-up. Rejected: folding, the overview, panning, zooming and the layout all depend on Cytoscape and dagre, and rewriting them is far outside a visual change.

### 4. Capability sets become invisible containers
A set keeps its role in the layout but is drawn with no fill and no border, so the answer's line appears to run straight to its capabilities, as in the mock-up. Open stages are drawn as light panels (`#fbfcfe` with a `line` border) headed by the stage name and count.

### 5. The stage overview wraps with a preset layout
In the overview, every stage is one folded node. When the canvas is narrower than the width seven boxes need at a readable zoom, the overview uses a `preset` layout: boxes are placed in rows of N (N chosen from the canvas width, at least 2), in journey order, left to right then down. Edges between boxes use taxi routing; the edge from the end of one row to the start of the next drops down between the rows and runs back to the left, as in the mock-up. On a wide canvas the overview stays one row, as now.
*Alternative:* let dagre lay out the overview with a wrapping constraint. dagre has no wrapping, so this is not available.

### 6. Platform marks: text only, colour in the deep dive
The "SF" and "DB" badge images are removed. A capability node shows "Snowflake only" or "Databricks only" as a second line when one entry is missing, and nothing otherwise. Platform colour appears only in the deep dive, as column-heading underlines and as the platform names in the "in Snowflake and Databricks" line (using the darker text shades). A `SHOW_LOGOS = false` constant in `src/config.js` controls the logo slots in the deep-dive headings; when it is false, no `<img>` is created and no logo path is referenced.

### 7. Deep dive as a row-aligned matrix
The columns become one CSS grid with two columns. Each row label spans both columns and is followed by the two cells, so rows line up whatever the text lengths. A row is left out when both cells are empty. The "As of end of 2026" line is removed from the deep dive, since the footer now carries it. The panel stays beside the graph at 1000 px and wider, at half the work area (`max(420px, 50%)`): at 34% the two columns were too narrow to read, and the owner chose half over a third. A note is set like a footnote: a run-in "Note" in ink, then smaller muted text, with no box or colour bar. A tinted box with a coloured bar was tried and rejected by the owner as generic AI styling; the Note row's spanning label goes, since the run-in names it.

### 8. Page structure, footer and frame
`index.html` gains a title bar (title, Diagram/List switch, "Open in new tab" when framed), a footer, and a standalone frame (a one-sentence introduction). How it works, sources and the trademark notice move into an "About and sources" `<dialog>` opened from the footer: as a section below the tool they made the page scroll. `main.js` already detects an iframe; it now also sets `class="in-frame"` on `<html>`, and CSS hides the frame parts under that class. The footer is in the normal flow below the work area, so the 600 px fit still holds: the work area is the flexible row, and the footer is one or two short lines.

### 9. Question panel layout from the worktop starter
The panel uses the mock-up's grid: a scope line (question number, stage, progress strip, "Choose one" or "Choose all that apply") across the top, the headline below it, then the options on the left with Back and Next on the right. Below 800 px, the options become a two-column grid without descriptions, and Back and Next form a full-width row. The headline is set from the prompt, wrapping the content's key phrase, if any, in `<strong>`. The progress strip is `aria-hidden`, with a visually hidden "Stage 7 of 7: Watch it" beside it.

### 10. Wording
Interface labels change to: "Open in new tab", "Zoom to fit", "Start over", "Edit" (accessible name "Edit: <question>"), "All questions answered" and "Why you're seeing this". The existing "Update answer" and the re-answer warning in the question panel stay as they are.

### 11. Link previews
`index.html` gets `og:title`, `og:description`, `og:image`, `og:image:width` and `og:image:height`, and `twitter:card` set to `summary_large_image`. The cover PNG is copied to `assets/cover.png`. LinkedIn needs an absolute image URL, which is not known until the site is deployed, so the tag uses a relative path here and the `deploy-to-github-pages` change makes it absolute.

### 12. How it is checked
- Unit tests cover the new content rule (key phrase) and any pure helpers (overview row placement).
- The browser checks are updated for the new labels and extended with style checks: square corners on the main panels, Lexend in use, the overview wrapping into rows in a 760 × 600 frame, the footer visible in the frame, and the frame parts hidden in an iframe.
- The design skill's `look.mjs` runs at its standard sizes, and its contrast and clipped-text findings are fixed or explained.
- Screenshots at 1440 px, 760 × 600 in the iframe host and 390 px are compared with the mock-up before the owner review.

### 13. The tour: a native dialog with captured frame loops
"How to use this guide" is a `<dialog>` opened with `showModal()` on the first visit (a `localStorage` flag; if storage is blocked, as in some third-party iframes, the tour shows once per page load). There is no video encoder on the build machine and a GIF is large, so each step is a short sequence of WebP screenshots of the real site, captured by a script and shown in turn with CSS, like a GIF. Frames live in `assets/tour/`. The capture script sits with the browser checks and is re-run when the look changes. With reduced motion, only the last frame of each step shows.

### 14. Tighter graph spacing
Rank spacing drops so a whole unfolded journey fits more often before stages fold: the gap between ranks falls to fit an answer label of at most 100 px, and edges between stages carry no label, so they need no extra room.

## Risks / Trade-offs

- [Taxi edges and labels look busy where dagre puts many sets close together] → Check the busiest journey at each size. If labels collide, fall back to centred labels on the horizontal run, with a white text background.
- [A canvas graph cannot match the mock-up exactly (no CSS shadows on nodes, limited text weight control)] → Match the shapes, colours, type and spacing; leave out node shadows. The owner reviews the result against the mock-up.
- [Font loading delays the first draw] → Wait at most 1.5 s for the font, then lay out anyway and re-run the layout once the font arrives.
- [Footer and frame squeeze the 600 px iframe] → The frame parts are hidden in an iframe, and the footer is at most two lines; the existing 600 px fit check guards it.
- [Share image needs an absolute URL] → Left to the deploy change, and noted there.

## Open Questions

- Exact brand hex values, if the owner later supplies a brand kit. They change only the token values.
