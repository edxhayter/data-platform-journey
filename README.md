# Data Platform Journey

Answer a few questions about your data needs and watch a graph of the relevant Snowflake and Databricks capabilities grow. Click a capability to compare how each platform handles it.

It's a static site with no build step and no backend, served by GitHub Pages.

## Run it locally

The page loads its content with `fetch`, so it has to be served over HTTP. Opening `index.html` directly won't work.

```sh
npm run serve          # or: python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Tests and content check

Both need Node 20 or later and install nothing.

```sh
npm test               # unit tests for the engine and the content check
npm run check          # checks content/*.json; exits non-zero if there are problems
```

Run `npm run check` after every content edit.

## Editing content

All content is in two JSON files. Changing it needs no code changes.

### `content/questions.json`

Questions are asked in the order they appear in this file. Each one is skipped unless its `showIf` rule is met.

```json
{
  "id": "freshness",
  "prompt": "How fresh does your data need to be?",
  "selection": "single",
  "showIf": { "any": ["streaming", "data-eng"] },
  "answers": [
    { "id": "seconds", "label": "Seconds", "tags": ["real-time"] },
    { "id": "daily", "label": "Daily is fine", "tags": ["batch"] }
  ]
}
```

| Field | Rules |
|---|---|
| `id` | Unique across all questions. |
| `prompt` | The question text. |
| `selection` | `"single"` (choose exactly one) or `"multi"` (choose one or more). |
| `showIf` | Optional. `any`: at least one of these tags. `all`: every one of these tags. With both, both must hold. With no `showIf`, the question is always asked. |
| `answers` | At least two. Each answer needs an `id` (unique within its question), a `label`, and `tags` (a list, which can be empty). |

When someone chooses an answer, its tags are added to their journey. The next question is the first one in file order that hasn't been asked yet and whose `showIf` is met.

### `content/capabilities.json`

A chosen answer **unlocks** a capability when the answer adds at least one of the capability's `tags`. In the graph, each answer is a labelled edge from its question to a dashed box (a capability set) holding the capabilities it unlocks, and the box leads on to the next question. A capability appears only once, in the box of the first answer that unlocks it. Later answers that unlock it again don't repeat it, though its deep dive lists every answer that unlocks it. An answer that unlocks nothing new goes straight to the next question.

```json
{
  "id": "streaming-ingestion",
  "name": "Streaming ingestion",
  "summary": "Continuous, low-latency loading of event data.",
  "tags": ["streaming", "real-time"],
  "snowflake": {
    "products": ["Snowpipe Streaming"],
    "summary": "Two to four sentences on how Snowflake does this.",
    "links": [{ "label": "Snowflake documentation", "url": "https://docs.snowflake.com/" }]
  },
  "databricks": { "products": ["..."], "summary": "...", "links": [{ "label": "...", "url": "https://..." }] }
}
```

| Field | Rules |
|---|---|
| `id` | Unique across all capabilities. |
| `name`, `summary` | Shown on the node and at the top of the deep dive. |
| `tags` | At least one, and each must be added by some answer. |
| `snowflake`, `databricks` | At least one is required. A missing one shows "No direct equivalent". |
| `products` | One or more product names. |
| `links` | One to three, each with a `label` and an `https://` URL. |

The current content is **dummy data for phase 1**. Real content arrives in phase 2.

## Project layout

```
index.html, styles.css   page shell and styles
src/engine.js            journey logic and graph building (pure functions, unit tested)
src/content-check.js     content rules (shared by `npm run check` and the tests)
src/content.js           loads content in the browser
src/state.js             journey state store
src/question-panel.js    question panel view
src/graph-view.js        Cytoscape graph view
src/deep-dive.js         deep-dive panel view
content/                 questions and capabilities
vendor/                  pinned Cytoscape and cytoscape-dagre (see vendor/README.md)
openspec/                specs, design and tasks (OpenSpec)
```

In the browser console, `window.dataPlatformJourney` gives you `{ store, cy }` for debugging.
