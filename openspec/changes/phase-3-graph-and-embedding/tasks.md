# Tasks

## 1. Stages in the content

- [x] 1.1 Require `stage` in `src/content-check.js`: a non-empty string on every question, with each stage's questions next to each other. Add tests for a missing stage, an empty stage and a split stage. Done when: `npm test` passes.
- [x] 1.2 Add `stage` to every question in `content/questions.json` (Get it in, Store it, Keep it fresh, Prepare it, Query and protect it, Use it, Watch it). Done when: `npm run check` passes.

## 2. Engine

- [x] 2.1 Add stage nodes to `buildGraph`: one per stage in journey order, parent of that stage's question nodes and capability sets. Unit tests: two questions in one stage share one stage node; the stage order follows the journey. Done when: `npm test` passes.
- [x] 2.2 Add folding: `buildGraph(content, journey, { folded })` removes everything inside each folded stage, marks the stage folded with its capability count, and re-points and de-duplicates the edges crossing its border. Unit tests: folding a middle stage, folding the first stage, a folded stage's count, and no dangling edges. Done when: `npm test` passes.
- [x] 2.3 Add the "every answer of an asked question brings it in" check for a capability. Unit tests: the catalog is reported, and a capability brought in by one answer is not. Done when: `npm test` passes.
- [x] 2.4 Add `buildList(content, journey)`, giving stages, then questions, then chosen answers, then the capabilities each answer brings in for the first time, and marking the current question and completion. Unit tests mirror the `journey-list` scenarios. Done when: `npm test` passes.

## 3. Graph view

- [x] 3.1 Draw stage boxes (title at the top, padding around the contents), and keep answers and cards ordered top to bottom inside nested boxes. Done when: a browser check shows both Prepare it questions inside one "Prepare it" box, with no overlapping stages on the busiest journey.
- [x] 3.2 Add zoom-based detail: below zoom 0.45 every element gets `far`, stage titles become large and everything else fades. Done when: a browser check at the busiest fit confirms no node moved when the class changed, and a screenshot shows all seven stage titles readable.
- [x] 3.5 Replace the faded far view with the stage overview (design Decision 2, revised after review): zooming out past 0.45 collapses every stage into a box, zooming in past 0.7 or clicking a box opens them, keeping the reader's place, and Fit to view shows the overview when the open graph would be unreadable. Done when: a browser check zooms out and in with the mouse wheel, fits the busiest journey and clicks a box.
- [x] 3.3 Add `stageOverrides` to the store (set by clicking a stage; cleared by Restart), and stage clicks: a folded stage unfolds, and an open stage's title folds it. Done when: a browser check folds and unfolds a stage by clicking.
- [x] 3.4 Add automatic folding (design Decision 4): record open stage sizes after each layout, predict the fit zoom, fold the oldest stages until it is readable or only the current stage is open, never fold a stage being re-answered, let overrides win, and do one correction pass if the prediction misses. Done when: a browser check in the 600 px iframe shows earlier stages folded on the Use it question with Use it readable, and a check at 1440 px wide shows no folding on a short journey.

## 4. Deep dive

- [x] 4.1 Show "Every data platform needs this, so it's part of every journey." in "Why it's here" for capabilities from task 2.3, instead of that question's answers. Done when: a browser check on the warehouse shows the sentence and no safety-nets answers.
- [x] 4.2 At widths of 1000 px and above, put the open deep dive in its own grid column, resize the graph, and centre the chosen capability in the remaining area. Fit and follow use the remaining area. Below 1000 px, keep the overlay. Done when: a browser check at 1280 px shows the chosen node inside the narrowed canvas, not under the panel, and a check at 600 px shows the overlay.

## 5. List view

- [x] 5.1 Add `src/journey-list.js`: stage headings, questions with a re-answer button, chosen answers, and capability buttons that open the deep dive, re-rendered on every store change. Done when: a browser check covers Enter on a capability and re-answer from the list.
- [x] 5.2 Add the "Diagram / List" switch as an ARIA tab list, with the list as the default under 700 px and the diagram above. Switching leaves the journey unchanged. Done when: a browser check switches both ways mid-journey and finds the same answers.

## 6. Embedding and phone

- [x] 6.1 Read a `#j=` journey from the address on load, replay it through the store, and stop at the first invalid or ineligible part. Unit-test the parsing and encoding. Done when: `npm test` passes, and a browser check loading a hash with one bad answer keeps the answers before it.
- [x] 6.2 Show "Open full screen" only inside an iframe, building its `target="_blank"` link with the current journey when clicked. Done when: a browser check in the test iframe opens a new tab with the same graph, and the link is absent outside an iframe.
- [x] 6.3 Phone layout at under 700 px: the question panel above the switch and view, nothing wider than the screen, and the deep dive covering the view. Done when: a browser check at 390 x 844 finds no element wider than the viewport and completes a journey with the list.

## 7. Verify and document

- [x] 7.1 Re-run every browser check (phase 1 and phase 2 checks updated for stage boxes, plus this change's checks) with no console errors, including the busiest journey in the 600 px iframe. Done when: all checks pass and screenshots are reviewed.
- [ ] 7.2 The project owner tries the site at full width, in the iframe and on a phone-sized window. Apply their changes. Done when: the owner approves.
- [x] 7.3 Update `README.md` for `stage`, folding, the list view and the `#j=` link. Done when: `npm test` and `npm run check` pass.

## Workflow follow-up

- Archive this change and merge `feature/phase-3-graph-and-embedding` into main once the owner approves.
- Then create the `phase-3-visual-design` change, using design-taste-frontend and the owner's assets.
