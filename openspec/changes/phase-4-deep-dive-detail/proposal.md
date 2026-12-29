# Proposal

## Why

The deep dive now fills the full width under the graph band on large screens, and it has room for more than the summary and the platform rows. Two of the site's readers need more help than they get today. A newcomer to data engineering sees a definition but no picture of where the capability sits. A business reader sees product names but no situation they recognise. A small "where it fits" diagram and one example sentence per capability round the deep dive out, without adding long text and without ranking the platforms.

## What Changes

- **Where it fits.** Each capability gets a small diagram under its summary: what goes in, the capability, and what comes out (for example, "Files in cloud storage" → File loading → "Tables ready to query"). It is drawn from one shared template in the house style, filled from two short phrases per capability, so it stays consistent and is easy to change.
- **In practice.** Each capability gets one plain example sentence of the capability in a real situation, shown under the diagram. It describes the capability, not either platform, so it stays neutral.
- **New content for all 23 capabilities.** The phrases and examples are drafted, then agreed with the owner in the same fact-card way as phase 2: the owner decides what is relevant, and the owner reviews the wording in the files.
- **Content check.** The check requires the new fields on every capability and limits their length.
- Phase 3 must be approved, archived and merged before this change is built. This change only adds requirements, so it does not depend on phase 3's spec wording.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `journey-content`: capabilities gain a "where it fits" pair (in, out) and an example, with length limits in the content check.
- `capability-deep-dive`: the deep dive shows the "where it fits" diagram and the example under the summary.

## Impact

- `site/content/capabilities.json`: two new fields on all 23 capabilities.
- `site/js/content-check.js` and its tests: rules for the new fields.
- `site/js/deep-dive.js` and `site/styles.css`: the diagram and the example.
- `reference/research/fact-cards/`: a draft file of the new content for the owner's review.
- Browser checks: the diagram, its text equivalent, and its layout in a narrow panel.
- Tour frames: re-captured if the deep dive frame changes.
