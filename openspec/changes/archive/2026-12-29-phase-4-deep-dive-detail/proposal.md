# Proposal

## Why

On a large screen the deep dive ends halfway down its panel: the left column stops after "Why you're seeing this" and the platform comparison after Docs, leaving the lower half empty. The content itself also stops short for two of the site's readers. A newcomer to data engineering reads a definition but meets words they don't know and has no picture of how each platform does the job. A reader who builds pipelines sees product names but not what using them looks like. More detail, chosen to suit each capability, fills the space with something useful and still ranks neither platform.

A generic "where it fits" diagram (in → capability → out) was built first and dropped after the owner's review: it repeated the summary and added nothing.

## What Changes

- **In practice.** Each capability gets one plain example sentence of the capability in a real situation, shown under the summary. It describes the capability, not either platform, so it stays neutral.
- **Step by step (optional, per platform).** A small drawing of three to five steps in each platform's column, built from that platform's own parts (for example, Snowflake: a stage, a pipe started by a storage event, a table; Databricks: a volume, Auto Loader with its checkpoint, a Delta table). It shows how the platforms differ in practice.
- **In code (optional, per platform).** A short SQL or Python snippet per platform showing the smallest working setup, for capabilities where code is how you use it. Left out where it isn't (for example, cost management).
- **Key terms (optional).** Two to five terms a newcomer will meet on the topic, each with a one-line meaning, in the left column.
- **Content check.** The check requires the example on every capability and limits every new field, including line length and line count for code, so no content can break the layout.
- **New content.** Drafted for all 23 capabilities, stage by stage, from vendor documentation, and agreed with the owner in the same fact-card way as phase 2. Each capability gets only the optional sections that suit it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `journey-content`: capabilities gain a required example and optional key terms; platform entries gain optional steps and code, all with limits in the content check.
- `capability-deep-dive`: the deep dive shows the example, key terms, steps and code.
- `platform-identity`: the deep dive's platform columns are told apart by a faint tint of each platform's colour instead of a coloured underline (owner's choice).

## Impact

- `site/content/capabilities.json`: the example on all 23 capabilities; steps, code and key terms where they suit.
- `site/js/content-check.js` and its tests: rules for the new fields.
- `site/js/deep-dive.js` and `site/styles.css`: the new sections, in the existing two-column comparison and the left column.
- `reference/research/fact-cards/05-deep-dive-detail.md`: drafts and sources for the owner's review.
- Browser checks: the new sections at 2560, 1440, the 760 × 600 iframe and 390 px.
- Tour frames: re-captured if the deep dive frame changes.
