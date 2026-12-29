# Tasks

Build only after phase 3 is approved, archived and merged; then merge main into this branch.

## 1. Content rules

- [x] 1.1 Add the `fits` (`in`, `out`, each at most 40 characters) and `example` (at most 30 words, no "Snowflake" or "Databricks") rules to the content check, with unit tests for valid, missing, empty, too long and platform-named cases; verify with `npm test`

## 2. Content

- [x] 2.1 Draft the in and out phrases and the example for all 23 capabilities into `reference/research/fact-cards/05-where-it-fits.md`, grouped by stage; verify every draft meets the length limits
- [ ] 2.2 Owner review of the drafts; verify the owner has approved or edited every capability
- [ ] 2.3 Add the agreed text to `site/content/capabilities.json`; verify with `npm run check`

## 3. Deep dive

- [x] 3.1 Build the "where it fits" diagram under the summary: three square boxes joined by lines, the capability box navy, a one-sentence text equivalent; verify the order and the hidden sentence in a browser check
- [x] 3.2 Stack the diagram top to bottom when its space is narrower than 420 px; verify at 390 px that the boxes stack and no text is cut off
- [x] 3.3 Show the example under the diagram, headed "In practice" in the row-label style; verify the heading and text in a browser check

## 4. Verification and review

- [ ] 4.1 Re-capture the tour frames if the deep dive frame changed; run all browser checks, `npm test` and `npm run check`; verify all pass
- [ ] 4.2 Owner review of the deep dive at 1440 px, in the 760 × 600 iframe and at 390 px; verify the owner approves
