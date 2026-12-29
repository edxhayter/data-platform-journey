# Design

## Context

After phase 3 and the design tidy-up, the deep dive fills the full width under a graph band (no taller than 200 px) on windows at least 1000 px wide and more than 720 px high, and covers the graph on smaller windows. It grows out of the capability tile and shrinks back into it on close. It shows the crumbs, the name, "in Snowflake and Databricks", the summary, "Why you're seeing this", then the platform rows (Product, How it works, Note, Docs). The look is the house style after the design tidy-up: square boxes, few borders, navy for capabilities, no rounded corners, no tinted callout boxes, and no rules between rows. Content is in `site/content/capabilities.json` and is checked by `site/js/content-check.js`. The owner decides which facts go in, through fact cards, and reviews wording in the files.

## Goals / Non-Goals

**Goals:**
- A diagram and an example sentence on every capability, consistent across all 23.
- Content that is easy to change later: plain fields in the content file, checked for length.
- Neutral between the platforms: the new content describes the capability, never a product.

**Non-Goals:**
- Related-capability links (considered and left out by the owner).
- Bespoke drawings per capability, vendor screenshots or logos.
- Changes to the graph, the question panel or the tour, other than re-capturing tour frames if the deep dive frame changes.

## Decisions

### 1. Content shape: `fits: { in, out }` and `example`
Two short phrases and one sentence per capability. Phrases are at most 40 characters so the boxes stay small and do not wrap past two lines at the panel's narrowest; the example is at most 30 words. The content check enforces both, and refuses an example that names Snowflake or Databricks, so neutrality is checked, not only reviewed. A product name check is not attempted: product names are many and change; the owner's review covers them.

Alternative considered: a free-form list of diagram steps. Rejected: more to write and review, and the diagrams would stop looking alike.

### 2. The diagram is HTML and CSS, not an image
Three boxes and two connecting lines in a flex row, built in `deep-dive.js`. It uses the site's font and tokens, scales with the panel, and needs no image files. The in and out boxes have the pale ground fill and no border (the design tidy-up removed tile borders), and the capability box is navy with white text, like the chosen capability in the graph. Lines are plain rules with no arrowheads, as the graph's edges are. When the diagram's own space is narrower than 420 px (a container query), the row becomes a column with vertical lines: on phones, and in the narrow left column of the large-screen layout on windows near 1000 px.

The diagram is a `figure` with `aria-hidden` boxes and a visually hidden sentence ("Files in cloud storage go into File loading, which gives tables ready to query.") so a screen reader hears one sentence, not three fragments.

Alternative considered: SVG generated per capability. Rejected: text wrapping in SVG is manual, and HTML gets it free.

### 3. Placement and heading
Under the summary and before "Why you're seeing this", as the owner chose: the picture backs up the definition before the platform detail. The example follows the diagram under a small "In practice" label in the same style as the row labels (Product, How it works), so it adds no new visual device.

### 4. Content process, as phase 2
1. Draft the in and out phrases and the example for all 23 capabilities into `reference/research/fact-cards/05-where-it-fits.md`, with `ed-writing-style` and an ASD-STE100 fallback.
2. The owner reviews the file and edits it.
3. The agreed text goes into `site/content/capabilities.json`, and the check runs.

The drafts follow the agreed content rules: facts only, no "better", no GA status, current names, and the example describes the capability, not a platform.

## Risks / Trade-offs

- [Some capabilities are not a flow, such as the catalog, masking or cost management] → The in and out phrases still work as "what it acts on" and "what you get": for example the catalog takes "Tables, files and models" and gives "One place to find and control them". Drafts will show this for the owner to judge.
- [Examples can drift into marketing] → One sentence, a plain situation, no product names, and the owner's review.
- [The panel gets longer] → The diagram is one row of small boxes and the example one sentence; the platform rows still start within the first screen at 1440 × 900.
