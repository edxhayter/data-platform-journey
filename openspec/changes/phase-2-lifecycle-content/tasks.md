# Tasks

## 1. Content model and check

- [x] 1.1 Extend `src/content-check.js`: optional `hint` on a question, optional `description` on an answer, optional `note` on a platform entry (each a non-empty string if present), an answer label limit of 30 characters, word limits (summary 60, platform write-up 40, note 30) and one or two links per platform. Done when: `npm run check` still passes on the current content.
- [x] 1.2 Add content-check tests for every new scenario in the `journey-content` delta spec (valid and invalid hint, description, note; label of 30 and 31 characters; each word limit at and over the limit; zero and three links). Done when: `npm test` passes.

## 2. Question panel

- [x] 2.1 Show each answer's description under its option in `src/question-panel.js`, and style it in `styles.css`. Done when: an answer with a description shows it, and one without shows only the label.
- [x] 2.2 Add the hint (i) button next to the prompt: a `<button>` with `aria-expanded` and `aria-describedby`; hover and focus show the hint; click or tap toggles it; no button when there is no hint. Done when: a browser check covers hover, focus, tap twice, and a question without a hint.

## 3. Deep dive

- [x] 3.1 Show the capability summary as a paragraph in `src/deep-dive.js`. Done when: a 60-word summary reads cleanly at the panel's width.
- [x] 3.2 Show a platform entry's note after the write-up in that column of `src/deep-dive.js`, marked as a note. Done when: a browser check shows a note in one column and none in the other.

## 4. Questions

- [x] 4.1 Write the 10 questions (9 after the owner review in 7.1) in `content/questions.json` in lifecycle order (design Decision 3): prompt, mode, hint where a term needs explaining, and answers with a label (at most 30 characters), a description and tags. Use the shared tags `stored` and `queried` (Decision 6) and the `semantic` tag on both Use it answers (Decision 7). Decide where "None of these" is needed.
- [x] 4.2 Replace `content/capabilities.json` with the capabilities from Decision 4: id, name, one-line summary and tags, with placeholder summaries and platform entries. Done when: `npm run check` passes and every capability can appear.

## 5. Fact cards (one stage at a time)

For each stage: Claude researches current vendor documentation and writes the stage's fact cards in `research/fact-cards/` (design Decision 9). Then the project owner and Claude go through them and agree which points go in. A stage is done when its points are agreed.

- [x] 5.1 Fact cards for Get it in and Store it (5 capabilities; file landing areas merged into file loading). Points agreed.
- [x] 5.2 Fact cards for Keep it fresh and Prepare it (6 capabilities, including AI-assisted development). Points agreed.
- [x] 5.3 Fact cards for Query it and Protect it (4 capabilities; serverless merged into the warehouse; including Fail-safe for the time travel note). Points agreed.
- [x] 5.4 Fact cards for Use it and Watch it (8 capabilities, including AI for business users for the natural-language questions note). Points agreed.

## 6. Drafts in the project owner's voice

Drafts are written with the `ed-writing-style` skill from the agreed points only, within the limits in Decision 10, then edited by the project owner.

- [ ] 6.1 Drafts for Get it in and Store it, edited and approved.
- [ ] 6.2 Drafts for Keep it fresh and Prepare it, edited and approved.
- [ ] 6.3 Drafts for Query it and Protect it, edited and approved.
- [ ] 6.4 Drafts for Use it and Watch it, edited and approved. Dashboards kept to the summary and one sentence per platform.
- [x] 6.5 Every documentation link opens a live vendor page about that product. Done when: `npm run check` passes with no placeholder text left.

## 7. Review

- [x] 7.1 The project owner reviews all question wording (including reworking Query it, whose answers now all unlock only the warehouse), answer labels, descriptions and hints. Apply their edits.
- [ ] 7.2 The project owner reads every deep dive in the browser, start to finish, for overload and fairness. Apply their edits.

## 8. Verify

- [x] 8.1 Browser check of the busiest journey (every multi-select answer ticked): the graph lays out without overlaps, "Fit to view" shows it all, and no console errors. Record a screenshot and any readability problems as phase 3 notes in this design.
- [x] 8.2 Browser check of the shortest journey, and of re-answering the storage question (the catalog stays; open table formats come and go).
- [x] 8.3 Browser check inside the 600px-high test iframe.
- [x] 8.4 Update `README.md` for the new content fields, the word limits and `research/fact-cards/`. Done when: `npm test` and `npm run check` pass.
