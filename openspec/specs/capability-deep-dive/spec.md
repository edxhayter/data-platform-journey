# capability-deep-dive Specification

## Purpose

Shows the detail for one capability: how Snowflake and Databricks each provide it, side by side, and why it appears in this user's journey.

## Requirements

### Requirement: Deep dive shows the capability
The deep-dive panel SHALL show the capability's name and its summary, as a paragraph, above the platform columns.

#### Scenario: Panel opened
- **WHEN** the user opens the deep dive for a capability
- **THEN** the panel shows that capability's name and summary

### Requirement: Deep dive explains why the capability is here
The deep-dive panel SHALL list each chosen answer that brings the capability in, showing the question and the answer.

#### Scenario: Brought in by two answers
- **WHEN** the capability is brought in by the answer "Streaming" to "Main workload?" and the answer "Yes" to "Need real-time data?"
- **THEN** the panel lists both question-and-answer pairs as the reason the capability is here

### Requirement: Platforms are shown side by side
The deep-dive panel SHALL show a Snowflake column and a Databricks column. Each column SHALL show the platform entry's product names, write-up and documentation links.

#### Scenario: Both platforms present
- **WHEN** a capability has a Snowflake entry and a Databricks entry
- **THEN** the panel shows both columns, each with its own product names, write-up and links

### Requirement: Platform note is shown
If a platform entry has a note, that platform's column in the deep-dive panel SHALL show the note, marked as a note, after the write-up.

#### Scenario: Entry with a note
- **WHEN** the Snowflake entry for a capability has a note
- **THEN** the Snowflake column shows the note after the write-up, and the Databricks column is unchanged

#### Scenario: Entry without a note
- **WHEN** a platform entry has no note
- **THEN** that column shows no note

### Requirement: Missing platform is stated
If a capability has no entry for a platform, that platform's column SHALL say "No direct equivalent".

#### Scenario: No Snowflake entry
- **WHEN** a capability has only a Databricks entry
- **THEN** the Snowflake column says "No direct equivalent" and the Databricks column shows its entry

### Requirement: Documentation links open in a new tab
Documentation links SHALL open in a new browser tab.

#### Scenario: Link clicked
- **WHEN** the user clicks a documentation link in the panel
- **THEN** the link opens in a new tab and the journey stays as it was

### Requirement: Content date is shown
The deep-dive panel SHALL show the label "As of end of 2026".

#### Scenario: Date label
- **WHEN** the deep-dive panel is open
- **THEN** it shows "As of end of 2026"

### Requirement: Deep dive can be closed or switched
The user SHALL be able to close the panel with a close control or the Escape key. Opening another capability SHALL replace the panel's content.

#### Scenario: Escape pressed
- **WHEN** the deep-dive panel is open and the user presses Escape
- **THEN** the panel closes

#### Scenario: Another capability opened
- **WHEN** the panel is open and the user clicks a different capability node
- **THEN** the panel shows the newly chosen capability

### Requirement: Deep dive closes when its capability leaves the journey
If the capability being shown is removed from the graph, the deep-dive panel SHALL close.

#### Scenario: Capability removed by re-answering
- **WHEN** the panel is showing a capability and the user changes an earlier answer so that no chosen answer brings that capability in
- **THEN** the panel closes
