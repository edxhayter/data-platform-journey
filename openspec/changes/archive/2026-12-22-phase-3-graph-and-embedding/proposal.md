# Proposal

## Why

With the phase 2 content, a reader who ticks everything gets a graph about 5,900 px wide. "Fit to view" can only show it at about 0.15 zoom, where nothing can be read, and inside the 600 px blog iframe it is worse. The deep dive also covers the right of the graph, the "Why it's here" box reads oddly for capabilities every journey needs, and there is no way to use the journey without the graph (screen readers, phones) or to leave the iframe for more room. Phase 3 fixes how the journey is shown before the visual design (a separate change) styles it.

## What Changes

- **Lifecycle stages in the graph.** Each question names its stage (Get it in, Store it, Keep it fresh, Prepare it, Query and protect it, Use it, Watch it). The graph draws each stage as a labelled box around its questions and capability sets.
- **Stages nest with zoom.** Zoomed out, the graph collapses into a stage overview: one labelled box per stage with its capability count. Zooming in, or clicking a box, opens the stages again.
- **Stages fold and unfold with the screen.** When the open graph would not fit the canvas at a readable zoom, earlier stages fold into single boxes, oldest first. The reader can unfold or fold any stage by clicking its box, and that choice holds until restart. A spike showed folding five of seven stages halves the busiest journey's width.
- **Deep dive beside the graph.** On a wide screen the deep dive takes its own column and the graph shrinks to the space left, so the selected capability stays visible. On a narrow screen it covers the graph, as now.
- **"Why it's here" for capabilities every journey needs.** When every answer of a question unlocks a capability (the catalog, orchestration, the warehouse), the deep dive says that every data platform needs it, instead of listing an answer that reads as unrelated.
- **A list view.** A "Diagram / List" switch shows the same journey as a list: stages, questions, chosen answers, and the capabilities as buttons that open the deep dive. It works with a keyboard and a screen reader. On a phone, the list is shown first.
- **Open full screen.** Inside an iframe, an "Open full screen" link opens the site in a new tab with the reader's journey carried across in the link.
- **Phone layout.** The question panel, the switch and the active view fit a phone screen with no sideways scrolling.

## Capabilities

### New Capabilities
- `journey-list`: the list view of the journey, as an accessible alternative to the graph.
- `site-layout`: how the page arranges itself for wide screens, phones and the blog iframe, including the "Open full screen" link and carrying the journey across.

### Modified Capabilities
- `journey-content`: questions gain a required `stage`.
- `journey-graph`: stage boxes, the zoomed-out stage overview, folding stages, and fitting and following within the area the deep dive leaves visible.
- `capability-deep-dive`: the panel sits beside the graph on wide screens, and "Why it's here" covers capabilities every journey needs.

## Impact

- `content/questions.json`: a `stage` on every question. The content check requires it.
- `src/engine.js`: stage nodes, a fold step, and a test for "every answer of a question unlocks it". All pure and unit tested.
- `src/graph-view.js`: stage styles, the stage overview, fold and unfold, and following and fitting in the visible area.
- New `src/journey-list.js`, a view switch in `index.html`, and layout changes in `styles.css`.
- `src/deep-dive.js` and `src/main.js`: the new "Why it's here" wording, the side-by-side layout, the full-screen link, and reading a journey from the link.
- No new libraries. Visual design (colours, type, branding) stays functional and is left to the `phase-3-visual-design` change.
