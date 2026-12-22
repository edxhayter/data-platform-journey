# Proposal

## Why

Phase 1 proved the graph experience on dummy content. The tool is only useful once the questions and capabilities are real. The readers are people interested in data engineering, often without an engineering background, and business users. They need questions they can answer from their own situation, and capability write-ups they can trust. This phase replaces the dummy content with a real, fact-checked journey through the data lifecycle.

## What Changes

- Replace the dummy content with 9 questions that follow the data lifecycle, and 23 capabilities:
  - **Get it in:** how data arrives (files through the day, records within seconds, straight from systems like Salesforce).
  - **Store it:** whether other tools need to read the same tables. Every answer unlocks the catalog; "Yes, other tools too" also unlocks open table formats.
  - **Keep it fresh:** tables that update themselves, or processing only what changed. Every answer unlocks orchestration, because every platform needs something to run the steps.
  - **Prepare it** (2 questions): stopping bad rows, writing Python; and whether the team has approval to use AI tools to help build.
  - **Query it and protect it** (2 questions): every answer to the first question unlocks the warehouse (no question of its own, because every journey needs one; automatic sizing is a call-out in its deep dive). The questions cover safety nets (going back in time, testing on a copy), and data not everyone should see.
  - **Use it:** dashboards, plain-English questions, simple apps, apps that save records, sharing outside the team. Dashboards and plain-English questions both unlock the semantic layer. The dashboards write-up is kept brief.
  - **Watch it:** spending, and jobs that fail or run slow.
- Add three optional content fields:
  - `question.hint`: a plain-English explanation of the jargon, shown only when the user asks for it with an (i) button.
  - `answer.description`: a situational sentence shown under the option in the question panel.
  - `note` on a platform entry: a short aside shown in that platform's deep-dive column, for related features and differences.
- Limit answer labels to 30 characters, because they are drawn as edge labels.
- Keep the deep dive lean: a capability summary written once (at most 60 words), then a short platform write-up (at most 40 words) about what is specific to that platform, a note of at most 30 words, and one or two links. The content check enforces these limits.
- Gather facts before writing: a fact card per capability, checked against current vendor documentation. The project owner and Claude decide together which points go in, stage by stage. Drafts are then written in the project owner's voice for them to edit.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `journey-content`: questions can have a hint; answers can have a description and have a 30-character label limit; platform entries can have a note.
- `journey-content` also: the capability summary becomes a short paragraph with a word limit; platform write-ups and notes get word limits; one or two links per platform.
- `question-flow`: the question panel shows answer descriptions, and shows a question's hint on request.
- `capability-deep-dive`: shows the summary as a paragraph, not a one-line summary; a platform column shows the platform entry's note.

## Out of scope

- Data science and machine learning (model training, feature stores, model serving). Planned for a later version.
- A catalog band drawn under the whole graph. The catalog is a capability node in the Store it stage. A band could come back as a phase 3 visual extra.
- Visual design, branding, mobile layout and iframe tuning (phase 3).
- Changes to the engine or the graph model. The new content uses the phase 1 rules as they are.

## Impact

- `content/questions.json` and `content/capabilities.json`: replaced.
- `src/content-check.js`: validates the new optional fields and the label length.
- `src/question-panel.js`, `src/deep-dive.js`, `styles.css`: show the hint, the descriptions and the note.
- `test/`: new content-check tests; the engine tests keep their own fixture content.
- `research/fact-cards/`: new working record of facts and sources, not loaded by the site.
- `README.md`: content format updated.
