# Data Platform Journey

Answer a few questions about your data needs and watch a graph of the relevant Snowflake and Databricks capabilities grow. Click a capability to compare how each platform handles it.

It's a static site with no build step and no backend, served by GitHub Pages.

## Run it locally

The page loads its content with `fetch`, so it has to be served over HTTP. Opening `site/index.html` directly won't work.

```sh
npm run serve          # serves site/ with browser caching off
```

Then open <http://localhost:8000>.

## Using it

- **Tour.** On a first visit a short "How to use this guide" tour opens. "How to use" in the footer opens it again, and "About and sources" opens how it works, sources and the trademark notice.
- **Diagram and List.** The switch above the view swaps between the graph and a text list of the same journey. The list works with a keyboard and a screen reader, and it is shown first on screens narrower than 700 px.
- **Stages.** The graph groups questions into lifecycle stages, each a labelled box. When the graph gets too wide to read, the oldest stages fold into single boxes ("Keep it fresh · 3 capabilities"). Click a folded stage to open it, or an open stage's title to fold it. Your choice stays until Start over.
- **Stage overview.** Zoom out far enough and every stage collapses into its box, giving a one-line view of the whole journey. Zoom back in, or click a box, to open the stages again. The zoom buttons sit at the corner of the graph; "Zoom to fit" shows the overview, wrapped onto rows, when the whole graph would be too small to read.
- **Deep dive.** On screens 1000 px and wider it opens beside the graph and takes half the width. On narrower screens it covers the view.
- **Embedding.** The page fits a fixed-height iframe (600 px or taller). Inside an iframe it shows an "Open in new tab" link, which opens a new tab with the same answers. The introduction is hidden in an iframe; the footer shows everywhere.
- **Links with answers.** An address ending in `#j=` followed by answers, for example `#j=arrival:files,records;storage:open`, opens with those answers in place. Each part is `question:answer,answer`, and parts are separated by `;`. Loading stops at the first part that names a question or answer the content doesn't have, or a question that isn't next, and keeps the answers before it.

## Tests and content check

Both need Node 20 or later and install nothing.

```sh
npm test               # unit tests for the engine and the content check
npm run check          # checks site/content/*.json; exits non-zero if there are problems
npm run drafts         # writes reference/research/drafts-for-review.md from the content
```

Run `npm run check` after every content edit.

## Editing content

All content is in two JSON files. Changing it needs no code changes. Run `npm run check` after every edit.

The content follows the data lifecycle in seven stages: Get it in, Store it, Keep it fresh, Prepare it, Query and protect it, Use it, Watch it. It is as of the end of 2026.

### `site/content/questions.json`

Questions are asked in the order they appear in this file. Each one is skipped unless its `showIf` rule is met.

```json
{
  "id": "sensitive-data",
  "prompt": "Is there data that not everyone should see?",
  "keyPhrase": "not everyone should see",
  "stage": "Query and protect it",
  "selection": "single",
  "hint": "Hiding values or rows from some users is called masking or row-level security.",
  "answers": [
    {
      "id": "yes",
      "label": "Yes, limit who sees it",
      "description": "For example email addresses, salaries or health data.",
      "tags": ["masking"]
    },
    { "id": "no", "label": "No, everyone sees it all", "description": "Everyone who can use a table can see all of it.", "tags": [] }
  ]
}
```

| Field | Rules |
|---|---|
| `id` | Unique across all questions. |
| `prompt` | The question text. |
| `stage` | The lifecycle stage the question belongs to, shown as a box in the graph and a heading in the list. Questions in the same stage must be next to each other in the file. |
| `selection` | `"single"` (choose exactly one) or `"multi"` (choose one or more). |
| `showIf` | Optional. `any`: at least one of these tags. `all`: every one of these tags. With both, both must hold. With no `showIf`, the question is always asked. |
| `keyPhrase` | Optional. Part of the prompt shown in heavier type in the headline. It must appear exactly once in the prompt. |
| `hint` | Optional. A plain-English explanation of the jargon, shown only when the reader opens the (i) button. |
| `answers` | At least two. Each answer needs an `id` (unique within its question), a `label` of at most 30 characters (it is drawn on the graph edge), and `tags` (a list, which can be empty). |
| `description` | Optional, on an answer. A situational sentence shown under the option. |
| `exclusive` | Optional, on an answer in a `multi` question: `true` for an answer such as "None of these" that can't be chosen with any other. Choosing it clears the others, and choosing another clears it. |

When someone chooses an answer, its tags are added to their journey. The next question is the first one in file order that hasn't been asked yet and whose `showIf` is met.

**Capabilities every journey needs.** The catalog, orchestration and the warehouse appear whatever the reader picks. Every answer of the question they belong to carries a shared tag for them (`stored`, `orchestration`, `queried`). Keep that tag on every answer if you add one to those questions.

### `site/content/capabilities.json`

A chosen answer **unlocks** a capability when the answer adds at least one of the capability's `tags`. In the graph, each answer is a labelled edge from its question to the group of capabilities it unlocks, and the group leads on to the next question. Questions sit on one centre line, with their answers stacked evenly around them. A capability appears only once, in the box of the first answer that unlocks it. Later answers that unlock it again don't repeat it, though its deep dive lists every answer that unlocks it. An answer that unlocks nothing new goes straight to the next question. Answers, and the capabilities inside a box, are drawn top to bottom in file order.

```json
{
  "id": "masking",
  "name": "Masking and row filters",
  "summary": "Up to 60 words that explain the idea once, for both platforms.",
  "tags": ["masking"],
  "snowflake": {
    "products": ["Masking policies", "Row access policies"],
    "summary": "Up to 40 words on how Snowflake does it.",
    "note": "Optional, up to 30 words: a related feature or a difference.",
    "links": [{ "label": "Column-level security", "url": "https://docs.snowflake.com/en/user-guide/security-column-intro" }]
  },
  "databricks": { "products": ["..."], "summary": "...", "links": [{ "label": "...", "url": "https://..." }] }
}
```

| Field | Rules |
|---|---|
| `id` | Unique across all capabilities. |
| `name` | Shown on the node and at the top of the deep dive. |
| `summary` | At most 60 words. Explains the idea once, for both platforms. |
| `tags` | At least one, and each must be added by some answer. |
| `snowflake`, `databricks` | At least one is required. A missing one shows "No direct equivalent", and the graph node says "Snowflake only" or "Databricks only". |
| `products` | One or more product names, using current names only. |
| `summary` (platform) | At most 40 words: what is different on this platform. |
| `note` | Optional, at most 30 words. Shown like a footnote in that platform's column. |
| `links` | One or two, each with a `label` and an `https://` URL to the vendor's documentation. |

### Writing rules

- State facts. Never say one platform is better.
- Where both platforms have an equivalent, mention it on both sides. The two columns don't have to match point for point.
- Use current product names only, with no "formerly" and no release status (such as GA).

### Research behind the content

`reference/research/fact-cards/` holds one file per lifecycle stage. Each card lists the facts found in the vendor documentation, which of them were chosen for the write-up, and why. Check the cards before changing what a deep dive says. `npm run drafts` writes `reference/research/drafts-for-review.md`: every deep dive's text with word counts, for reviewing outside the JSON.

## Publishing

Every push to `main` publishes the site to https://edxhayter.github.io/data-platform-journey/ through the workflow in `.github/workflows/pages.yml`. The workflow runs `npm run check` and `npm test` first, and publishes nothing if either fails. It uploads only the `site/` folder. The link-preview image (`og:image` in `site/index.html`) uses the full live address, because LinkedIn and other sites can't follow a relative link.

## Project layout

Four folders, grouped by purpose. Only `site/` is published.

```
site/                    the website: everything GitHub Pages serves
  index.html             page shell
  styles.css             styles (brand tokens are CSS custom properties at the top)
  js/                    the code
    engine.js            journey logic and graph building (pure functions, unit tested)
    content-check.js     content rules (shared by `npm run check` and the tests)
    content.js           loads content in the browser
    state.js             journey state store
    question-panel.js    question panel view
    graph-view.js        Cytoscape graph view: layout, alignment, folding, overview, zoom
    overview-layout.js   where stage boxes go when the overview wraps (unit tested)
    deep-dive.js         deep-dive panel view
    journey-list.js      list view and the Diagram/List switch
    tour.js              the first-visit tour and the About and sources dialog
    config.js            SHOW_LOGOS (off until written permission from both vendors)
    main.js              wires the views together; reads `#j=` and shows "Open in new tab"
  content/               questions and capabilities
  assets/                the link-preview cover image, the tour frames and the Lexend font (SIL Open Font License)
  vendor/                pinned Cytoscape and cytoscape-dagre (see site/vendor/README.md)
tools/                   not published
  scripts/               the content check, the drafts file, the local server and the tour capture
  tests/                 unit tests
reference/               working material, not published
  research/              fact cards and the drafts-for-review file
  design/                the approved B2 design mock-up and the cover image source
openspec/                specs, design and tasks (OpenSpec)
```

### Tour frames

The tour shows screenshots of the site in `site/assets/tour/`. Re-capture them after changing the look. The script needs Chrome and a copy of `puppeteer-core`, which this project does not install:

```sh
python3 tools/scripts/serve.py 8080 site &
PUPPETEER=/path/to/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js node tools/scripts/capture-tour.mjs
```

In the browser console, `window.dataPlatformJourney` gives you `{ store, cy }` for debugging.
