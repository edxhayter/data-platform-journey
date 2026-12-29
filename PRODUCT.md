# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People interested in the data engineering space who may not have a formal engineering background, and business users. They usually arrive from a company blog post, where the tool is embedded in a fixed-height iframe, or open it full screen. Their job is to find out which Snowflake and Databricks features fit their data, and how the two platforms handle each one.

## Product Purpose

The reader answers a short series of questions that follow the data lifecycle (Get it in, Store it, Keep it fresh, Prepare it, Query and protect it, Use it, Watch it). As they answer, a left-to-right graph grows, showing the capabilities their answers unlock. Clicking a capability opens a deep dive that compares both platforms side by side. Success means a newcomer leaves knowing which capabilities matter to them and what each platform calls them.

## Positioning

It builds a data-lifecycle journey from the reader's own answers, rather than showing one fixed feature table. It shows both platforms side by side, states facts only and never ranks one platform above the other. It is not affiliated with Snowflake or Databricks.

## Operating Context

- Embedded as an iframe (600 px high or taller) in blog posts; shows an "Open in new tab" link inside an iframe.
- Hosted on GitHub Pages as a static site; only `site/` is published.
- Shareable links carry the answers in the address (`#j=`).
- Content is reviewed with the owner through fact cards in `reference/research/fact-cards/` before it reaches the site.

## Capabilities and Constraints

- Static HTML, CSS and ES modules; no build step, no backend. Cytoscape with cytoscape-dagre draws the graph.
- Content lives in `site/content/questions.json` and `site/content/capabilities.json`, checked by `npm run check` (word limits: summary 60, platform write-up 40, note 30).
- Multi-select answers with tag-based branching; "neither"/"none" answers cannot be combined with others.
- Stage boxes fold and unfold; a stage overview appears when zoomed out; a text list view mirrors the graph.
- Content is dated "as of end of 2026".
- Terminology: current product names only, never "formerly"; no release status (such as GA).

## Brand Commitments

- Do not name the owner's employer on the site.
- Snowflake and Databricks logos stay off (`SHOW_LOGOS = false`) until written permission from both vendors.
- Copy follows the owner's writing style; where phrasing is in doubt, lean towards ASD-STE100 plain English.
- The owner rejects UI that looks generic or AI-generated: rounded cards, pill chrome, tinted callout boxes with coloured bars, divider rules between rows, rainbow colour.

## Evidence on Hand

- 23 capabilities with agreed write-ups and documentation links for both platforms (`site/content/capabilities.json`).
- Fact cards with sources per lifecycle stage (`reference/research/fact-cards/`).
- Approved design mock-up and blog cover source (`reference/design/`).
- No testimonials, usage figures or vendor endorsements exist; do not invent them.

## Product Principles

1. Facts, not verdicts: describe what each platform does; never say one is better.
2. The reader's answers drive what appears; nothing is shown without a reason the reader can see.
3. Plain words first: a newcomer or business reader must follow it without engineering background.
4. Works inside a 600 px iframe as well as full screen.
5. The owner decides what content is relevant; drafts are proposed, then agreed.
