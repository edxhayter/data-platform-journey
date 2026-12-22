# Design

## Context

Phase 1 left a working engine, graph and deep dive, driven by `content/questions.json` and `content/capabilities.json`. The engine rules are fixed and stay as they are:

- Answers add tags. A capability appears when one of its tags is added.
- The next question is the first unasked question, in authored order, whose show-if rule is met.
- A capability appears once, in the set of the first answer that unlocks it. The deep dive lists every answer that brings it in.
- An answer that unlocks nothing new is drawn as an edge straight to the next question.

The starting point for the content is a 21-row brainstorm that pairs Snowflake and Databricks features with situational questions. This phase adds open table formats, the semantic layer, the catalog, AI-assisted development, cost management and pipeline monitoring.

## Goals / Non-Goals

**Goals:**
- A journey that a reader without an engineering background can finish by answering questions about their own situation.
- Capability write-ups that a data engineer would agree with, and that treat both platforms fairly.
- Every product name, "no direct equivalent" and link checked against current vendor documentation.
- No change to the engine or the graph model.

**Non-Goals:**
- Data science and machine learning content.
- A catalog band under the graph.
- Visual design, mobile layout and iframe tuning (phase 3).

## Decisions

### 1. Questions follow the data lifecycle, with use cases near the end

The stages, in order: Get it in, Store it, Keep it fresh, Prepare it, Query it, Protect it, Use it, Watch it. The graph then reads like a platform is built: foundations on the left, what people do with the data on the right, and keeping it running at the end.

- *Alternative:* start with "what are you trying to achieve?" (dashboards, AI, apps). Rejected: it is a weak first question for a data platform, and it would need AND rules between the goal and later answers.

### 2. One multi-select question per stage; brainstorm questions become answers

Each stage has one question (Prepare it and Protect it have two). The brainstorm's situational questions become answer descriptions, and each answer gets a short label for the edge. Multi-select gives the fan-out and rejoin that make the graph a DAG.

- *Alternative:* one yes/no question per feature. Rejected: 15 to 18 questions, and a long chain with little fan-out.

### 3. Draft question and capability map

| # | Stage | Question (draft) | Mode | Answers -> capabilities |
|---|---|---|---|---|
| 1 | Get it in | How does your data arrive? | multi | Files through the day -> file loading (landing areas as a platform note); Records within seconds -> streaming ingestion; From systems like Salesforce -> managed connectors |
| 2 | Store it | Will other tools need to read the same tables? | single | Yes, other tools too -> catalog, open table formats; No, just this platform -> catalog |
| 3 | Keep it fresh | How should tables stay up to date? | multi | Update themselves -> declarative pipelines; Only process what changed -> change tracking; Neither of these; every answer -> orchestration |
| 4 | Prepare it | What matters when preparing data? | multi | Stop bad rows -> data quality rules; We write Python -> Python on the platform |
| 5 | Prepare it | Do you have approval to use AI tools on your data? | single | Yes -> AI-assisted development; Not yet -> (straight on) |
| 6 | Query it, Protect it | Which safety nets do you want? | multi | Go back to an earlier version -> time travel; Test on a copy -> efficient cloning; None of these; every answer -> warehouse |
| 7 | Protect it | Is there data not everyone should see? | single | Yes -> masking and row filters; No -> (straight on) |
| 8 | Use it | What do people do with the data? | multi | Dashboards -> dashboards, semantic layer; Ask in plain English -> natural-language questions, semantic layer; Simple apps -> data apps; Apps that save records -> operational database; Share outside the team -> data sharing |
| 9 | Watch it | Once it's running, what do you watch? | multi | Spending -> cost management; Jobs failing or slow -> pipeline monitoring |

The wording above is a draft. Final wording is written and reviewed in the tasks. Questions 6 and 8 may need a "None of these" answer so that a reader is never forced to pick something that does not fit. That is decided while drafting.

### 4. Capability inventory (product names to be verified)

| Capability | Snowflake (draft) | Databricks (draft) | Note use |
|---|---|---|---|
| File loading | Snowpipe | Auto Loader | Notes: where files land first (stages; volumes and external locations) |
| Streaming ingestion | Snowpipe Streaming | Zerobus Ingest | |
| Managed connectors | Openflow | Lakeflow Connect | |
| Catalog | Horizon Catalog | Unity Catalog | |
| Open table formats | Apache Iceberg tables | Delta Lake, UniForm, managed Iceberg tables | Databricks is open by default; Snowflake offers Iceberg as an option |
| Declarative pipelines | Dynamic Tables | Lakeflow Declarative Pipelines | |
| Orchestration | Tasks | Lakeflow Jobs | |
| Change tracking | Streams | Delta change data feed | |
| Data quality rules | Data metric functions | Pipeline expectations | |
| Python on the platform | Snowpark | PySpark | |
| AI-assisted development | Cortex Code | Genie Code (Databricks Assistant) | |
| Warehouse | Virtual warehouses | SQL warehouses | Notes: automatic sizing (Adaptive warehouses; serverless) |
| Time travel | Time Travel | Table history (time travel) | Snowflake note: Fail-safe |
| Efficient cloning | Zero-copy cloning | Shallow clone | |
| Masking and row filters | Masking and row access policies | Column masks and row filters | Both notes: these rules live in the catalog |
| Dashboards | Snowsight dashboards | AI/BI dashboards | |
| Semantic layer | Semantic views | Metric views | |
| Natural-language questions | Cortex Analyst | Genie | Notes: AI assistants for business users (the business half of brainstorm row 21) |
| Data apps | Streamlit in Snowflake | Databricks Apps | |
| Operational database | Snowflake Postgres | Lakebase | |
| Data sharing | Secure Data Sharing | Delta Sharing | |
| Cost management | Budgets, resource monitors | Budgets, billing system tables | |
| Pipeline monitoring | Snowflake Trail | System tables, job monitoring | |

That is 23 capabilities. This table is the starting draft. The agreed product names, points and notes for each capability are in `research/fact-cards/`, which takes precedence. File landing areas were merged into file loading after the first fact cards, because the two always appear together. Serverless compute was merged into the warehouse as platform notes: Snowflake doesn't call Adaptive Compute "serverless", and the two cards overlapped. Each name in this table is a claim to check (Decision 9), not a fact yet.

### 5. The catalog sits in the Store it stage

Every answer to the storage question adds a tag that the catalog listens to, so every journey shows it, upstream of Query it and Protect it. Open table formats sit in the same set when the reader picks "keep it open", which shows that open tables need a catalog. The Protect it write-ups say that their rules live in the catalog.

- *Alternative:* a band drawn under the whole graph. Deferred: it needs new rendering work. It can come back in phase 3.
- *Alternative:* a node before the first question. Rejected: it reads as step one, not as a foundation.

### 6. "Every answer unlocks it" is done with a shared tag

The catalog (question 2), orchestration (question 3) and the warehouse (question 6) must appear whatever the reader picks: every platform needs them, so a question about them would be a formality. Each answer of those questions adds a shared tag (`stored`, `orchestration`, `queried`) as well as its own. No engine change is needed. (The owner review dropped the separate Query it question, whose answers all led to the warehouse.)

### 7. The semantic layer is unlocked by two answers

Both "Dashboards" and "Ask in plain English" add the `semantic` tag. If the reader picks both, the semantic layer appears once, in the first answer's set, and the deep dive lists both answers. This shows that dashboards and AI questions depend on the same definitions.

### 8. Content fields for a mixed audience

- `answer.label`: at most 30 characters, because it is the edge label. The content check enforces this.
- `answer.description`: the situational sentence, shown under the option. Readers choose by it.
- `question.hint`: explains the jargon. It is shown only on request, behind an (i) button next to the prompt. The button is a real `<button>` with `aria-expanded` and `aria-describedby`. Pointer hover and keyboard focus show the hint; click or tap toggles it, which makes it work on touch screens. A question without a hint has no button.
- `note` on a platform entry: a short aside in that column, after the write-up. Used for related features (Fail-safe, AI that helps build) and for differences between the platforms.

All three are optional, so content without them stays valid.

- *Alternative:* the hint always visible under the prompt. Rejected: it adds a line of explanation to every question that most readers do not need.

### 9. Fact cards come before writing, and relevance is chosen with the project owner

Facts are gathered before anything is written, so the writing starts from checked material. For each capability there is a fact card in `research/fact-cards/`, one file per stage. A card has:

- each product name, spelled as the vendor spells it, and whether it is generally available or in preview;
- whether each platform has the capability at all (a missing entry is a "no direct equivalent" claim);
- a list of candidate points (what it does, when you would use it, how each platform differs), each with a source URL and the date checked, and a recommendation of which points matter most;
- the documentation link proposed for each platform.

The project owner and Claude go through the cards one stage at a time and decide which points go into the content. The cards are a working record, not published content: `research/` is not loaded by the site. A claim that cannot be confirmed is removed, not guessed. Content doesn't state release status ("GA"); the cards record it so preview features are a deliberate choice. Points are stated as facts. Where both platforms have an equivalent, it is called out on both. The columns don't need to match point for point, because showing that a platform works differently is useful.

- *Alternative:* write first, fact-check after. Rejected: it means rewriting anything a check changes, and it leaves the choice of what matters to whoever writes first.

### 10. Lean deep dive: explain once, then the differences

- **Capability summary:** what it is and why it matters, written once for both platforms, in the project owner's voice. At most 60 words. This is the part a business reader needs.
- **Platform write-up:** how this platform does it, or what is distinctive about it. At most 40 words. It does not repeat the summary.
- **Platform note:** optional, at most 30 words.
- **Links:** one or two per platform.
- **Style:** plain English; the first use of a technical term is explained; the same structure for both platforms; no ranking; no prices, performance numbers or release dates. Drafts are written with the `ed-writing-style` skill from the agreed points on the fact card, and the project owner edits them. When the phrasing is in doubt, it leans towards an ASD-STE100 (Simplified Technical English) tone: short sentences, one idea per sentence, active voice, common words.
- The content check enforces the word limits and the link count, so the content cannot grow back over time.
- Dashboards is kept short: the summary and one sentence per platform, because the tool is about the platform and not about BI.

- *Alternative:* a 2 to 4 sentence write-up per platform. Rejected: both columns would explain what the feature is before saying anything platform-specific, and the reader would read the same idea twice.

### 11. AI-assisted development is its own question in Prepare it

Whether a team may use AI tools on its data is a policy decision, not a technical one, and many readers' answer is "not yet". A single-select question in Prepare it asks it directly. "Yes" unlocks AI-assisted development (the half of brainstorm row 21 about helping the team build). "Not yet" goes straight on. The other half of row 21, AI for business users, stays as a note on natural-language questions.

- *Alternative:* a note on natural-language questions. Rejected: it hides a capability that matters to the people building the platform.
- *Alternative:* an answer in the first Prepare it question. Rejected: approval is a yes/no fact, and mixing it into a "which of these matter" list reads oddly.

## Risks / Trade-offs

- **Graph size.** A reader who ticks everything gets 9 questions and 23 capabilities. That may not be readable even with "fit to view". → A browser check of the busiest journey is a task. If it is not readable, the fix is a phase 3 layout change, not fewer capabilities.
  - *Outcome (task 8.1).* The busiest journey lays out with no overlapping nodes and no console errors. It is about 5,900 px wide, so "Fit to view" needs a zoom of about 0.15 on a laptop screen; the minimum zoom was lowered from 0.2 to 0.05 so the whole graph fits, including in the 600 px iframe. At that zoom the text can't be read: the reader sees the shape and zooms in. Phase 3 notes: wrap the graph onto rows, or fold each lifecycle stage into one box, or open each stage on its own; consider a minimap.
  - *Phase 3 note: "Why it's here" for capabilities every journey needs.* The deep dive lists the answers that unlocked a capability. For the catalog, orchestration and the warehouse that is every answer of one question, and for the warehouse that question is about safety nets, which reads oddly. Consider a line such as "Every platform needs this" instead.
  - *Answer order.* dagre stacked a question's answers bottom to top. The graph now feeds dagre the top-level elements in reverse and the cards in each set forwards, so both read top to bottom in file order.
- **Product names change.** Several names are recent (Openflow, Zerobus Ingest, Lakebase, Snowflake Postgres, Adaptive Compute, metric views). → Each fact card records what was checked and when. The site already says "As of end of 2026".
- **Fairness.** A side-by-side panel invites comparison. → Write-ups follow the same structure for both platforms, and differences go in notes, without judgement.
- **Forced answers.** A multi-select question with no answer that fits makes the reader pick something false. → Add "None of these" where needed (Decision 3).
- **Hint discoverability.** Readers may not notice the (i). → Acceptable: the answer descriptions carry most of the explanation, and the hint is extra.
