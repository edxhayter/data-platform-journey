# Tasks

Build only after phase 3 is approved, archived and merged; then merge main into this branch.

## 1. Content rules

- [x] 1.1 Add the `example` rule (at most 30 words, no "Snowflake" or "Databricks") to the content check, with unit tests; verify with `npm test`
- [x] 1.2 Remove the dropped `fits` rule and data; add the optional `terms`, `steps` and `code` rules (limits and pairing from design Decision 5), with unit tests for valid, missing, out-of-bounds and one-sided cases; verify with `npm test` and `npm run check`

## 2. Deep dive layout

- [x] 2.1 Remove the "where it fits" diagram; keep "In practice" under the summary
- [x] 2.2 Add the "Step by step" row: boxes joined by lines, product steps navy, stacking under 480 px, an ordered list for screen readers
- [x] 2.3 Add the "In code" row: language label, monospace block, sideways scroll inside the block only
- [x] 2.4 Add "Key terms" after "Why you're seeing this", in the left column on large screens
- [x] 2.5 With File loading filled in as a sample, and a test capability at every content limit, verify at 2560 × 1440, 1440 × 900, the 760 × 600 iframe and 390 × 844: nothing cut off or overlapping, no sideways page scroll, only code blocks scroll

## 3. Content

- [x] 3.1 Draft the example for all 23 capabilities (in `reference/research/fact-cards/05-where-it-fits.md`)
- [x] 3.2 For each stage: research the vendor documentation and draft steps, code and key terms where they suit into `reference/research/fact-cards/05-deep-dive-detail.md`, with sources; verify every draft meets the limits
- [x] 3.3 Owner review, one stage at a time; verify the owner has approved or edited every capability's example and chosen its sections
- [x] 3.4 Add the agreed text to `site/content/capabilities.json`; verify with `npm run check`

## 4. Verification and review

- [x] 4.1 Re-capture the tour frames if the deep dive frame changed; run the browser checks, `npm test` and `npm run check`; verify all pass
- [x] 4.2 Owner review of the deep dive at 2560 px, 1440 px, in the 760 × 600 iframe and at 390 px; verify the owner approves
