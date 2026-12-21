# Tasks

## 1. Repo setup

- [x] 1.1 Add `.gitignore` (`.DS_Store`, `node_modules/`, editor files), and a minimal `package.json` with `"type": "module"` and `test` / `check` scripts and no dependencies. Verify `git status` no longer lists `.DS_Store`.
- [x] 1.2 Download pinned versions of Cytoscape.js and cytoscape-dagre (which includes its own copy of dagre) into `vendor/`, recording versions and source URLs in `vendor/README.md`. Verify each file exists and its version matches the README.
- [x] 1.3 Create `index.html` with a question panel, graph canvas and deep-dive panel container, loading `vendor/` scripts and `src/main.js` as a module. Verify that opening it through a local static server (`npx serve` or `python3 -m http.server`) loads with no console errors.

## 2. Content model and check

- [x] 2.1 Write the dummy content in `content/questions.json` and `content/capabilities.json`: 3-4 questions (at least one multi-select and one with a `showIf` rule) and about 6 capabilities (at least one with a single platform, at least one brought in by two different answers). Verify both files parse as JSON.
- [x] 2.2 Implement the content check module in `src/content-check.js`, covering every journey-content rule, plus `scripts/check-content.mjs` to run it. Verify `npm run check` passes on the dummy content.
- [x] 2.3 Add `test/content-check.test.js` with one failing fixture per rule (duplicate ids, too few answers, no platform entry, non-https link, unknown tag, capability that can never appear) and a test that several problems are all reported. Verify `npm test` passes.

## 3. Journey engine

- [x] 3.1 Implement `src/engine.js` as pure functions: tags worked out from steps, `eligible`, `nextQuestion`, `answer`, `reanswer` (dropping later steps only if the selection changed) and `restart`. Verify with `test/engine.test.js`, covering the question-flow scenarios (any/all rules, skipped questions, completion, re-answering with and without a change, restart).
- [x] 3.2 Implement `buildGraph(content, journey)`, returning nodes and edges with the fixed ids from design Decision 5. Verify with tests for: only the current question at the start, multi-select fan-out, rejoin at the next question, a capability shown once with two incoming edges, a capability removed when its only answer is dropped, and platform flags on capability nodes.
- [x] 3.3 Implement the content loader in `src/content.js` with a clear error state. Verify that renaming a content file shows the "content could not be loaded" message in the browser.

## 4. Question panel

- [x] 4.1 Implement `src/state.js` (journey state plus subscribe and notify) and `src/question-panel.js`: radio buttons for single-select, checkboxes for multi-select, a Continue button disabled until something is chosen, a completion message and a Restart control. Verify in the browser by answering the dummy journey from start to finish and restarting.
- [x] 4.2 Support opening a question for re-answering, with the earlier selection already filled in. Verify in the browser that keeping the same choice leaves the journey alone and that changing it drops later questions.

## 5. Journey graph

- [x] 5.1 Implement `src/graph-view.js`: start Cytoscape with the dagre layout running top to bottom, and style the three node types and the current-question marker differently. Verify on load that only the first question node is shown, marked as current.
- [x] 5.2 Update the graph by comparing `buildGraph` output with what's on screen (add new elements, remove gone ones, re-run the animated layout, keep the newest nodes in view). Verify in the browser that answering grows the graph with no full redraw, and that re-answering or restarting prunes it correctly.
- [x] 5.3 Add SF and DB badges to capability nodes. Verify that the single-platform dummy capability shows only one badge.
- [x] 5.4 Add pan, zoom and a fit-to-view control. Verify that after zooming in, fit to view shows the whole graph.
- [x] 5.5 Wire up node clicks: question node opens re-answering, capability node opens the deep dive, answer node does nothing. Verify each in the browser.
- [x] 5.6 Check the layout with the dummy data, looking at fan-out and rejoin, crossings, and how much existing nodes move. Tune dagre spacing, and try cytoscape-elk only if that isn't enough. Record the outcome in design.md under Risks.
- [x] 5.7 Switch the graph to run left to right (`rankDir: LR`), following the review of the skeleton, and update the journey-graph spec. Verify in the browser that answers sit to the right of their question, the next question to the right of the answers, and that the newest nodes stay in view.

## 6. Deep-dive panel

- [x] 6.1 Implement `src/deep-dive.js`: name, summary, the "why it's here" list (question and answer for each answer that brings it in), Snowflake and Databricks columns with "No direct equivalent" for a missing entry, links opening in a new tab (`target="_blank" rel="noopener"`) and the "As of end of 2026" label. Verify in the browser using the dummy capability brought in by two answers and the single-platform one.
- [x] 6.2 Add closing with the close control and Escape, switching when another capability is clicked, and closing automatically when the capability leaves the journey. Verify each in the browser.

## 7. Graph model revision: answers as edges, capability sets

Decided after reviewing the skeleton (design Decision 9). This replaces the answer-node model built in group 5.

- [x] 7.1 Change `buildGraph` to the new model: answer edges labelled with the answer, capability set nodes holding the capabilities each answer unlocks first, sets leading to the next question, answers that unlock nothing new going straight on, an End node for a completed journey, and the ids from design Decision 5. Update `test/engine.test.js` to cover every journey-graph scenario (first-occurrence placement, a capability moving to a remaining answer's set after a re-answer, the End node appearing and disappearing). Verify `npm test` passes.
- [x] 7.2 Update `src/graph-view.js`: compound set nodes, edge labels, `minLen: 2` for edges that skip the set column, End node styling, clicks on sets, edges and End doing nothing, and new nodes growing out of their question. Verify in the browser using the updated graph check.
- [x] 7.3 Re-run the browser checks for the question panel, the graph and the deep dive, then review the layout on the widest dummy journey and in the fixed-height iframe. Record the outcome in design.md under Risks, and update the README's capability section for the first-occurrence rule. Verify that all checks pass with no console errors.

## 8. Deploy and end-to-end check

- [x] 8.1 Add a short `README.md` covering how to run it locally, how to run the tests and content check, how to edit content, and the content file format. Verify by following the README from a fresh clone.
- [ ] 8.2 Turn on GitHub Pages from `main` (root) and push. Verify the live github.io URL loads and the dummy journey works there.
- [ ] 8.3 End-to-end check on the live site and inside a test iframe with a fixed height: run the full journey, multi-select fan-out and rejoin, re-answer, restart, deep dive and fit to view. Verify there are no console errors and every journey-graph scenario holds.

## Workflow follow-up

- Archive the change (`openspec archive phase-1-walking-skeleton`) once phase 1 is reviewed, so its specs become the baseline in `openspec/specs/`.
- Start phase 2 (content) as a new change.
