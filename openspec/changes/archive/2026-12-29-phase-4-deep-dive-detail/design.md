# Design

## Context

After phase 3 and the design tidy-up, the deep dive fills the full width under a graph band (no taller than 200 px) on windows at least 1000 px wide and more than 720 px high, and covers the graph on smaller windows. It grows out of the capability tile and shrinks back into it on close. On large screens it is a two-column spread: what the capability is and why it is here on the left (one third), and the platform comparison on the right (two thirds), a grid of rows (Product, How it works, Note, Docs) that lines up across Snowflake and Databricks. Below 1000 px the comparison stacks, and each cell names its platform in its colour. The look is the house style after the tidy-up: square boxes, few borders, navy for capabilities, no rounded corners, no tinted callout boxes with coloured bars, and no rules between rows. Content is in `site/content/capabilities.json` and is checked by `site/js/content-check.js`.

## Goals / Non-Goals

**Goals:**
- More useful detail per capability, filling the empty lower half of the panel on large screens.
- Sections chosen per capability: only what suits it.
- No content can break the layout at any supported size: limits in the content check, and every new block contained in its column.
- Neutral between the platforms: facts only, never "better".

**Non-Goals:**
- The generic "where it fits" diagram (built, reviewed and dropped by the owner).
- Related-capability links (left out by the owner).
- Vendor screenshots or logos.
- Changes to the graph, the question panel or the tour, other than re-capturing tour frames.

## Decisions

### 1. New sections reuse the comparison grid
Steps and code are platform-specific, so they are new rows in the existing comparison grid: Product, How it works, **Step by step**, Note, **Platform terms**, **In code**, Docs. A row appears only when at least one platform has it, as the Note row does today. This reuses the grid's alignment across platforms on large screens and its stacking, with a platform name on each cell, below 1000 px, so the new content needs no layout of its own.

Key terms that both platforms use are about the capability, so they go in the left column after "Why you're seeing this", where the empty space is on large screens. In the markup they come after the comparison, so when the panel stacks (iframe, phone) the comparison is read first and the terms follow as reference.

"In practice" goes under the summary, before "Why you're seeing this", as planned.

Alternative considered: a separate full-width band under both columns. Rejected: it would need its own column layout at every size and would not line up with the platform columns.

### 1a. Platform columns are tinted, not underlined
Side by side, each platform's column sits on a faint tint of its colour (`--sf-tint`, `--db-tint`), painted as one gradient on the comparison so the gap between the columns stays white; there are no boxes, borders or underlines. Each heading names its platform in its colour. Because a label spanning both tinted columns would look like it belonged to Snowflake, each cell carries its own row label, and the shared row label is kept for screen readers only. Steps and code boxes are white, so they stand out on the tint. When the comparison stacks (480 px and below), each platform's cells carry its tint and the shared row labels show again.

### 2. Step by step
A row of three to five square boxes joined by plain lines, no arrowheads, as the graph's edges are. Boxes are white on the column's tint; a step that names one of that platform's products (from `products`) is navy with white text, so the product stands out where it acts. When the cell's space is narrower than 480 px (a container query), the row becomes a column with vertical lines. The boxes are hidden from screen readers, which hear an ordered list of the steps instead.

### 3. In code
A `pre` block in a monospace stack (`ui-monospace`, SF Mono, Menlo, Consolas), 12.5 px, white on the column's tint with no border, labelled with its language (SQL, Python or YAML: YAML for configuration-as-code such as Databricks bundles) in the row-label style. Lines never wrap: a block wider than its cell scrolls sideways inside itself, and the cell keeps `min-width: 0`, so a long line can never widen the grid or the page. The content check caps code at 12 lines of at most 72 characters: that fits a platform column at 2560 px without scrolling; at 1440 px and below, lines over about 55 characters scroll inside the block.

### 4. Key terms
Terms split by owner: words both platforms use (schema evolution) go under "Key terms" with the capability; a platform's own words (Snowflake's stage, Databricks' volume) go in a "Platform terms" row of the comparison, after Note, in that platform's column. Each is a definition list: each term in medium weight, its meaning under it in the body size. Two to five terms; the left column has room for them on large screens and they stack in reading order elsewhere.

### 5. Content shape and limits

| Field | Where | Required | Limits |
|---|---|---|---|
| `example` | capability | yes | ≤ 30 words; must not name Snowflake or Databricks |
| `terms` | capability | no | terms both platforms use: 1–4 items of `{ term, meaning }`; term ≤ 32 characters; meaning ≤ 20 words |
| `terms` | platform entry | no | that platform's own terms: 1–3 items, same limits; need not come in pairs |
| `steps` | platform entry | no | 3–5 non-empty strings, each ≤ 32 characters |
| `code` | platform entry | no | `{ language: "sql", "python" or "yaml", text }`; ≤ 12 lines; each line ≤ 72 characters; no tabs |

When a capability has entries for both platforms, `steps` and `code` come in pairs: if one platform's entry has it, the other's must too. Half a row would read as one platform lacking something, which is a ranking by layout.

### 6. Content process, as phase 2
1. For each stage, research the current vendor documentation and draft into `reference/research/fact-cards/05-deep-dive-detail.md`: the example, and for each capability the optional sections that suit it, with the source for every step and snippet.
2. The owner reviews one stage at a time in chat, decides which sections each capability gets, and edits the wording.
3. Agreed text goes into `site/content/capabilities.json`, and the check runs.

Code is checked against the documentation it came from, and kept to the smallest form that works (placeholders such as `my_table` are fine). Drafts follow the agreed content rules: facts only, no "better", no release status, current names only.

## Risks / Trade-offs

- [Code goes out of date as products change] → Smallest working forms only, each with a documentation link in the fact card; the "as of end of 2026" date covers the site.
- [The panel gets long on small screens] → Every section is optional and capped; on phones the deep dive already scrolls as one page.
- [Steps can imply one platform is more complex] → Three to five steps on both sides, at the same level of detail; the owner's review.
- [Key terms repeat the summary] → Only terms the summary or write-ups use without explaining.
