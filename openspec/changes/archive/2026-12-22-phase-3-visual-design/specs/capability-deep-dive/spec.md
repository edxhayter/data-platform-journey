# Spec Delta

## MODIFIED Requirements

### Requirement: Deep dive explains why the capability is here
Under the heading "Why you're seeing this", the deep-dive panel SHALL list each chosen answer that brings the capability in, showing the question and the answer. If every answer of an asked question brings the capability in, the panel SHALL instead say that every data platform needs this capability, so it is part of every journey, and SHALL NOT list the answers to that question.

#### Scenario: Brought in by two answers
- **WHEN** the capability is brought in by the answer "Streaming" to "Main workload?" and the answer "Yes" to "Need real-time data?"
- **THEN** the panel lists both question-and-answer pairs under "Why you're seeing this"

#### Scenario: Capability every journey needs
- **WHEN** the deep dive opens for the warehouse, which every answer of the safety-nets question brings in
- **THEN** the panel says that every data platform needs it, and does not list the safety-nets answers

### Requirement: Platforms are shown side by side
The deep-dive panel SHALL show a Snowflake column and a Databricks column under headings that name each platform. Both columns SHALL use the same rows, in this order: Product, How it works, Note and Docs. The Product, How it works and Docs rows SHALL each be labelled once across both columns; the Note row is labelled inside each cell. The two cells of a row SHALL start at the same height. A row SHALL be left out only when neither platform has a value for it.

#### Scenario: Both platforms present
- **WHEN** a capability has a Snowflake entry and a Databricks entry
- **THEN** the panel shows both columns, with product names, write-up, note and links in matching rows

#### Scenario: Rows line up
- **WHEN** the Snowflake write-up is longer than the Databricks write-up
- **THEN** the Note row starts at the same height in both columns

#### Scenario: No note on either side
- **WHEN** neither platform entry has a note
- **THEN** the Note row is not shown

## ADDED Requirements

### Requirement: Deep dive width and notes
At 1000 px wide and more, the deep-dive panel SHALL take half the width of the work area, and never less than 420 px. A platform's note SHALL be set like a footnote: the word "Note" run in at the start in the ink colour, then the note in smaller, muted text, with no box, tint or coloured bar.

#### Scenario: Wide screen
- **WHEN** the deep dive is open on a window 1440 px wide
- **THEN** the panel is half the width of the work area

#### Scenario: Note as a footnote
- **WHEN** the Snowflake entry has a note
- **THEN** its cell starts with "Note" in the ink colour, followed by the note in smaller muted text, with no background or coloured bar

## REMOVED Requirements

### Requirement: Content date is shown
**Reason**: The date now sits in the page footer, which is always visible, so it is no longer repeated in the deep dive.
**Migration**: See the site-layout requirement "Footer states the date and independence".
