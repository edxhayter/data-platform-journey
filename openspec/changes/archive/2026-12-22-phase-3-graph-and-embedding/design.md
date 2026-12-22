# Design

## Context

See proposal.md for why. The current state:

- `src/engine.js` builds the graph as plain nodes and edges from the content and the journey. Pure functions with unit tests. Capability sets are compound nodes holding capability nodes.
- `src/graph-view.js` draws it with Cytoscape and cytoscape-dagre (left to right), diffing element ids so the graph grows and prunes. It feeds dagre the top-level elements in reverse and each set's cards forwards, so answers and cards read top to bottom in file order.
- The deep dive is an `aside` that slides over the right of the canvas. On screens under 700 px the question panel stacks above the canvas.
- The busiest journey is about 5,900 px wide. "Fit to view" needs about 0.15 zoom.

**Spike (this change, before planning).** On a scratch copy:
- Nesting worked. Each question and its sets were put inside a stage node (stage > set > capability, three levels). Dagre laid this out with no overlapping stages and no console errors.
- Zoom-based detail worked. Below 0.45 zoom, stage titles were drawn at 120 px and everything inside was faded. At the busiest fit (0.14) all seven stage titles could be read, and nothing moved.
- Folding worked. A post-processing step replaced the first five stages with single boxes and re-pointed the edges. The busiest journey went from 6,559 px to 3,117 px wide (fit zoom 0.14 to 0.29), and unfolding restored the original layout.

## Goals / Non-Goals

**Goals:**
- The busiest journey can be read at every zoom: a stage overview when far out, nodes when near.
- The graph's model stays in the engine, as pure functions, so the list view and the graph share the same rules.
- No new libraries.

**Non-Goals:**
- Colours, type, branding and the final look (the `phase-3-visual-design` change). New elements get plain, functional styles that the design change will replace.
- A visible "share this journey" feature. The journey is carried in the link only for "Open full screen". A share button can come in phase 4.
- Exporting the graph as an image.

## Decisions

### 1. Stage is a content field; the engine draws stage boxes

Each question gets a required `stage` string. The engine adds one stage node per stage, in journey order, and makes it the parent of that stage's question nodes and capability sets. Capabilities stay inside their sets.

The content check requires `stage` on every question, and requires each stage's questions to be next to each other in file order. A stage split in two would draw two boxes with the same name.

- *Alternative:* a separate `stages` list in the content that names its questions. Rejected: it gives two places to keep in step.
- *Alternative:* group questions by stage in the view only. Rejected: the list view needs the same grouping, so it belongs in the engine.

The stages are: Get it in, Store it, Keep it fresh, Prepare it, Query and protect it, Use it, Watch it.

### 2. Zooming out collapses the graph into a stage overview

*Revised after the owner's review.* The first build only changed the detail when zoomed out: stage titles grew and everything else faded, with nothing moving. The owner expected the stages to nest into higher-level boxes, so zoom now changes the structure.

- **Into the overview.** When the reader zooms out with the wheel or a pinch (Cytoscape's `scrollzoom` and `pinchzoom` events) below 0.45, where 12 px node text drops below about 5.5 px on screen, the view folds every stage. The overview ignores the reader's own fold choices and the protected stages. It uses the same folding step as Decision 3, with no second graph.
- **Out of the overview.** Zooming in past 0.7 opens the stages again: automatic folding and the reader's choices apply as before. The gap between 0.45 and 0.7 stops it flipping back and forth.
- **Keeping the reader's place.** Before the switch, the view records the stage box nearest the middle of the canvas and where it is on screen. The switch lays out without animation, then pans so that stage is in the same place at the same zoom.
- **Other ways in and out.** "Fit to view" shows the overview when fitting the open graph would be below 0.45. Clicking a box opens the stages and fits that stage. Answering, re-answering and folding or unfolding a stage leave the overview, so the view can follow the journey.
- In the overview, boxes use larger text (28 px) and edges lose their labels.
- Only gestures switch the overview. Zooming done by the view itself (following the journey, fitting) never does.

### 3. Folding is a pure step after the graph is built

`buildGraph(content, journey, { folded })` builds the full graph and then folds each named stage. Everything inside a folded stage is removed, and the stage node is marked folded with its capability count. Edges into or out of the stage are re-pointed at the stage node, and duplicates merge. Edge ids for re-pointed edges are derived from their ends, so the diffing in the view keeps working.

This is unit tested like the rest of the engine.

### 4. Which stages fold: the view decides from measured widths

Folding depends on the canvas size, so the view decides it. The engine only applies it.

After each layout, the view records each open stage's width and height. Before the next layout, it predicts the fit zoom if stages were folded: the total width minus each folded stage's width, plus a fixed folded-box width. It then folds the oldest stages until:

- the predicted fit zoom is at least the readable threshold (0.45), or
- only the current question's stage is open (the last stage when the journey is complete).

It never folds the stage of a question being re-answered. A stage is always seen open before it can fold, because the current stage never folds, so its width is always known.

The reader's choices are kept in the store as `stageOverrides` (`{ stage: 'open' | 'folded' }`) and always win. Restart clears them.

- *Alternative:* run a hidden, headless layout to measure each option. Rejected: it adds layout runs and depends on Cytoscape's headless sizing. The width prediction is simple and close enough, because folding only removes columns.
- *Alternative:* fold by a fixed rule (for example, keep the last two stages open). Rejected: it would fold on wide screens that don't need it.

### 5. The deep dive takes a grid column on wide screens

On screens at least 1000 px wide, opening the deep dive adds a third column to the page grid. The graph container narrows, Cytoscape is resized, and the chosen capability is centred in what is left.

The visible area is then simply the container, so following and fitting need no special maths. Below 1000 px the deep dive covers the active view, as now.

- *Alternative:* keep the overlay and offset the fit and follow areas. Rejected: more maths in more places, and the graph is still partly hidden.

### 6. "Every platform needs this" is worked out, not authored

An engine function reports, for a capability, whether some asked question has every answer bringing it in. The deep dive then shows the fixed sentence "Every data platform needs this, so it's part of every journey." instead of listing that question's answers. The function is unit tested.

Today this applies to the catalog, orchestration and the warehouse, and it stays correct if the content changes.

- *Alternative:* an `always: true` flag on the capability. Rejected: it could drift from the tags.

### 7. The list view is built from the same engine model

A pure `buildList(content, journey)` returns stages, then questions, then chosen answers, then the capabilities each answer brings in for the first time. It uses the same rules as `buildGraph`.

`src/journey-list.js` renders it with headings, lists and buttons, and subscribes to the store like the other views. A "Diagram / List" switch (an ARIA tab list) picks the view. The default is the list below 700 px and the diagram above.

### 8. The journey travels in the link hash

"Open full screen" builds its link when clicked: the site's own address plus `#j=` and the journey, for example `#j=arrival:files,records;storage:open`. On load, `main.js` reads the hash and replays the answers through the store in order. It stops at the first question or answer that doesn't exist or isn't eligible, and keeps what came before. The address is not updated while the reader works, so the browser history stays clean.

Iframe detection is `window.self !== window.top`, wrapped in try/catch. The link uses `target="_blank"` and `rel="noopener"`.

## Risks / Trade-offs

- **[Automatic folding moves nodes under the reader]** → It only folds when the graph grows, never while the reader is panning or zooming. The layout animates between states. The reader's own choices always win.
- **[Re-answering a question in a folded stage]** → Click the stage to unfold it, or use the list view's re-answer control. A question being re-answered is never folded.
- **[Width prediction is off]** → If the fit after a layout is still below the threshold, the view folds one more stage and lays out again. That's at most one extra pass per change.
- **[Stage titles at 120 px look heavy]** → They are functional styles. The visual design change will restyle them.
- **[Old hash links after content changes]** → Invalid parts are dropped (site-layout spec). Nothing breaks.

## Migration Plan

Content gains `stage` on every question, in the same commit as the content check rule. There's no deployed site yet, so there's nothing to migrate.
