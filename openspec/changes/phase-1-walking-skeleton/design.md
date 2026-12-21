# Design

## Context

The repo is new and holds no code yet. The site must be a static site served by GitHub Pages, with no backend. It may later be embedded in a company blog through an iframe of fixed height, so everything has to work inside a fixed-size box. See proposal.md for motivation and scope, and the four specs for the behaviour.

## Goals / Non-Goals

**Goals:**
- Prove that a DAG which grows live, with multi-select fan-out and rejoin, is readable and pleasant to explore.
- Keep the journey logic separate from the screen, so it can be tested on its own and so phase 3's text-list fallback can reuse it.
- Make phase 2 content work a matter of editing JSON, with no code changes.

**Non-Goals:**
- Visual polish, branding, mobile layout and accessibility beyond basic keyboard use (phase 3).
- Keeping state across page reloads, or putting it in the URL (phase 4).
- Performance tuning for very large graphs. Phase 1 data is small, and phase 2 will show whether it's needed.

## Decisions

### 1. No build step: plain HTML, CSS and ES modules
The site is `index.html`, a stylesheet and JavaScript modules loaded natively by the browser. GitHub Pages serves the repo as it is.
- *Alternative:* Vite or a similar bundler. It's not worth the toolchain at this size, and it would add a build stage to deploys.

### 2. Cytoscape.js with cytoscape-dagre, committed to the repo
Cytoscape provides pan, zoom, fit, click events, styling by node type and adding or removing elements followed by a new layout. Dagre gives a layered layout that suits a DAG. It runs left to right (`rankDir: LR`), so the journey reads like a timeline. The plan started top to bottom, and Ed changed it to left to right after reviewing the skeleton. The trade-off: in a narrow blog-column iframe, a left-to-right graph grows wider than the space available, so it relies more on following the newest nodes and on fit to view. Phase 3 should look at the panel layout for narrow embeds. Pinned files are committed under `vendor/` so nothing depends on a CDN being up. cytoscape-dagre 4.x includes its own copy of dagre, so only two library files are needed: Cytoscape 3.35.1 and cytoscape-dagre 4.1.0. See `vendor/README.md`.
- *Alternative:* Mermaid. It's quick to start, but it redraws the whole diagram each time, which makes growing it live awkward and gives poor control over clicks.
- *Alternative:* D3 with d3-dag. Full control, but much more code for pan, zoom and interaction.
- *Alternative:* ELK, through cytoscape-elk. It handles crossings better, but it's larger. Switch to it only if dagre lays out fan-out and rejoin badly (see Risks).

### 3. Three layers: content, engine, views
```
  content/*.json --> [loader + content check] --> [engine: pure functions]
                                                       |
                                       journey state --+--> [graph view]     (Cytoscape)
                                                       +--> [question panel]
                                                       +--> [deep-dive panel]
```
- **Engine** (no DOM access): `eligible(question, tags)`, `nextQuestion(content, journey)`, `answer(journey, questionId, answerIds)`, `reanswer(...)`, and `buildGraph(content, journey)`, which returns a plain list of nodes and edges.
- **Journey state** is an ordered list of `{questionId, answerIds}` steps. Tags are always worked out from the steps, never stored separately, so they can't drift out of step with the answers. Re-answering step *i* keeps steps 0 to *i-1*, replaces step *i* and drops the rest. If step *i*'s selection hasn't changed, nothing is dropped.
- **Views** subscribe to state changes. The graph view compares `buildGraph` output with what Cytoscape is currently showing, by element id: it adds what's new, removes what's gone, then re-runs the layout with animation. A full redraw would make the graph jump.
- *Alternative:* a framework such as React or Svelte for state. Not needed, because three views and one state object can be handled with a small publish/subscribe module.

### 4. Content format: two JSON files
`content/questions.json` and `content/capabilities.json`. JSON is parsed natively in the browser and in Node.
- Show-if rule: `"showIf": { "any": ["streaming", "ml"], "all": ["enterprise"] }`. Both keys are optional, both must hold when present, and a missing `showIf` means the question is always eligible.
- Capability: `{ id, name, summary, tags[], snowflake?: Entry, databricks?: Entry }`, where an Entry is `{ products[], summary, links[{label, url}] }`.
- *Alternative:* YAML. It's nicer to write long text in, but it needs a parser in the browser. This can be revisited in phase 2 if writing long text in JSON becomes painful. A build-time conversion from YAML to JSON would keep the site itself build-free.

### 5. Graph element ids are fixed and derived from the content
Question nodes use `q:<questionId>`, capability set nodes `s:<questionId>:<answerId>`, capability nodes `c:<capabilityId>` and the End node `end`. Answer edges use `e:<questionId>:<answerId>`, and the edge from a set to whatever follows uses `e:<questionId>:<answerId>:next`. Edge ids are keyed on the answer, not on the nodes at each end, because two answers can both run straight from the same question to the same next question. Because the ids are fixed, comparing old and new graphs (Decision 3) is a simple set operation, and a capability unlocked by two answers is one node.

### 6. The content check runs in Node, and the site checks lightly when it loads
`scripts/check-content.mjs` runs the full content check (the journey-content spec) and exits non-zero if there are problems. It reuses the same check module the engine imports. The site itself only fails clearly if loading or parsing fails, so a small content mistake never stops the page from loading. Running the check is part of the test task.

### 7. Layout of the screen
On a wide screen: the question panel on the left, at about 320px, and the graph canvas filling the rest. The deep-dive panel slides in from the right over the canvas. On a narrow screen in phase 1, the question panel stacks above the canvas. This is functional rather than polished, and proper mobile work is phase 3. The canvas fills its container, so it works inside a fixed-height iframe.

### 8. Tests
`node --test` with no dependencies. Unit tests cover the engine (eligibility, choosing the next question, re-answering with and without a change, building the graph including rejoin and capability de-duplication) and the content check (one failing fixture per rule). The graph view and the panels are checked by hand against a short checklist in tasks.md.

### 9. Graph model: answers are edges, capabilities sit in sets
Reviewing the skeleton showed that answer nodes were confusing. Each answer node had two kinds of output, the capabilities it unlocked and the next question, and they looked the same. The graph now flows one way:

```
                  Streaming     +---------------------+
 [Q1 Workloads?]--------------->| Streaming ingestion |---+
        |                       +---------------------+   |
        |         Analytics     +---------------------+   +-->[Q2 Freshness?]--Seconds-->[Q3]
        +---------------------->| SQL analytics / BI  |---+
        |                       +---------------------+   |
        +--------------- Machine learning ----------------+      (unlocks nothing new: goes straight on)
```

- **Answers are labelled edges.** If an answer unlocks new capabilities, its edge leads to a set holding them, and the set leads to the next question. Otherwise the edge goes straight to the next question, or to the End node if the journey is complete.
- **A capability appears once,** in the set of the first answer that unlocks it (in journey order, then answer order). The deep dive's "why it's here" list still shows every answer that unlocks it, so nothing is lost. The alternatives each had a cost. Repeating the capability in every set duplicates nodes, and pointing a later answer back at the earlier set breaks the left-to-right flow.
- **Sets are Cytoscape compound (parent) nodes,** and the capabilities inside them stay clickable. A test with cytoscape-dagre 4.1.0 showed it passes parent nodes to dagre (`setParent`) and lays out an edge to or from a parent as if it connected to the parent's first child. Several capabilities in one set stack in one column without any hidden layout-only edges. Edges that skip the set column (question to question, or question to End) get `minLen: 2`, so every answer label has the same room. Without that, the labels were squashed against the nodes.
- **The End node** exists so that a last answer which unlocks nothing still has somewhere to go.
- *Alternative:* one merged set per question, holding everything unlocked by all its chosen answers. It's simpler, but it loses which answer unlocked what, and multi-select no longer fans out.
- *Alternative:* a single set node listing capability names, with a picker on click. This was the fallback if compound nodes had failed in the test. It's not needed.

## Risks / Trade-offs

- [Dagre lays out fan-out and rejoin with crossings or cramped spacing] → Check with the dummy data during phase 1. Tune the rank and node spacing first, and try ELK if that's still not good enough.
- [The graph gets too big for a fixed iframe once there's real content] → Fit to view, pan and zoom are already in. In phase 2, keep questions to about 6-8 and limit the capabilities per answer. Phase 3 adds an "open full screen" link.
- [The layout jumps on every new node and disorients the user] → Animate the layout. Keep existing nodes roughly in place by setting their current positions as starting points if dagre moves them too much. Check this during phase 1.
  - **Phase 1 outcome (task 5.6):** dagre (`nodeSep 30`, `rankSep 45`) lays out fan-out and rejoin cleanly, with no tangled crossings on the widest dummy journey (4 answers fanned out, 16 nodes), so ELK isn't needed. Most steps move existing nodes by 0–1px. The exceptions are the root re-centring over a wide fan-out (about 350px) and a capability shifting when a second answer starts linking to it (about 180px). Both are animated, and the viewport follows at the same time. Accepted for now. If it feels jarring with real content, translate each new layout so the root keeps its position.
  - **Outcome for the revised model (task 7.3):** dagre doesn't know about the padding Cytoscape adds around a set, so the first attempt packed things too tightly. An answer that went straight on ran through a neighbouring set, and labels overlapped set borders. The fix was spacing: `nodeSep 40`, `rankSep 90`, and `edgeSep 50`. The last one matters most, because dagre spaces a long edge's invisible waypoint by `edgeSep`, not `nodeSep`. A four-way fan-out now reads cleanly, with each answer label on its own path. The cost is that a full four-question journey no longer fits at the minimum auto-zoom, so the view follows the newest nodes and earlier ones scroll off to the left. Fit to view still shows everything.
- [The deep-dive panel covers the right part of the canvas, so a node centred in the canvas can sit behind it] → Phase 3: when the panel is open, treat the visible canvas as the area to its left (for following and for fit to view).
- [Answer labels on edges get crowded on a wide fan-out] → Keep answer labels short (a few words). This is a phase 2 content guideline. Revisit label placement in phase 3.
- [Long text is awkward to write in JSON] → Accepted for phase 1. Option recorded in Decision 4.
- [Vendored library files go out of date] → Accepted. Pinned versions are deliberate, and they can be upgraded in any later change.

## Migration Plan

There's nothing to migrate. Publishing is handled by the `deploy-to-github-pages` change: turn on GitHub Pages from the `main` branch root. To roll back, revert the commit, and Pages redeploys.
