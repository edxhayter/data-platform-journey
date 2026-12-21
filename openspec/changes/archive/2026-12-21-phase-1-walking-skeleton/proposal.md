# Proposal

## Why

The goal is a web page where someone answers branching questions about their data needs and watches an interactive graph (a DAG) of the relevant Snowflake and Databricks capabilities build up as they go. The graph is the main output, and drawing and growing it live is the riskiest part to build. This change delivers a thin slice that runs from end to end on dummy data, so the graph experience is tested before any time goes into writing real content.

## What Changes

- New static site, with no build step and no backend, built to be served by GitHub Pages from `main`. Publishing it was moved to the `deploy-to-github-pages` change.
- A question panel that asks one question at a time. Questions can be single- or multi-select. Each answer adds tags, and the tags decide which question comes next.
- A journey graph that grows live as the user answers, laid out left to right, with pan, zoom and fit to view. Each chosen answer is a labelled edge from its question to a group (a capability set) of the capabilities it unlocks, and the set leads on to the next question. An answer that unlocks nothing new goes straight to the next question, each capability appears once (where it is first unlocked), and a completed journey ends at an End node.
- Capability nodes carry SF and DB badges showing which platforms cover them.
- Clicking a capability node opens a deep-dive panel that compares Snowflake and Databricks side by side, including a "why it's here" line built from the user's path.
- Clicking a question node reopens it so it can be re-answered. Later answers are dropped and the graph regrows. A Restart control clears the whole journey.
- JSON content files (questions and capabilities), a check that the content is valid, and a small dummy dataset that covers the awkward cases: multi-select fan-out and rejoin, a question shown only by a tag rule, and a capability available on only one platform.
- An "As of end of 2026" label in the tool.

### Out of scope for this change

Real content, visual design and branding, mobile layout, a text-list fallback for accessibility, iframe tuning, shareable links and image export.

### Later phases (each a future change)

1. **Phase 2, content:** the full question set and capability content for both platforms.
2. **Phase 3, polish and embedding:** visual design, mobile layout, a text-list fallback alongside the graph for accessibility, an "open full screen" link, and tidying the fixed-height iframe.
3. **Phase 4, extras (optional):** a shareable link to a journey, exporting the graph as an image, and other ideas.

## Capabilities

### New Capabilities

- `journey-content`: the content model (questions, answers, tags and capabilities with optional Snowflake and Databricks entries), and the checks that keep the content valid.
- `question-flow`: asking questions, single- and multi-select answering, tag-based choice of the next question, re-answering an earlier question, and restarting.
- `journey-graph`: drawing the user's journey as a DAG that grows live, covering node types, layout, platform badges, pan and zoom, and what each node does when clicked.
- `capability-deep-dive`: the side-by-side Snowflake and Databricks panel for a capability, including the "why it's here" line and the content date.

### Modified Capabilities

None. This is the first change in the project.

## Impact

- **New code:** a static HTML/CSS/JS site at the repo root, with the engine kept separate from rendering.
- **Dependencies:** Cytoscape.js and cytoscape-dagre, at pinned versions committed to the repo. Tests use only Node's built-in test runner.
- **Systems:** GitHub Pages publishing from the `main` branch. On a free personal account this needs a public repo.
