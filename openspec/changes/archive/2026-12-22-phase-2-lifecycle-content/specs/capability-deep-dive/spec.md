## MODIFIED Requirements

### Requirement: Deep dive shows the capability
The deep-dive panel SHALL show the capability's name and its summary, as a paragraph, above the platform columns.

#### Scenario: Panel opened
- **WHEN** the user opens the deep dive for a capability
- **THEN** the panel shows that capability's name and summary

## ADDED Requirements

### Requirement: Platform note is shown
If a platform entry has a note, that platform's column in the deep-dive panel SHALL show the note, marked as a note, after the write-up.

#### Scenario: Entry with a note
- **WHEN** the Snowflake entry for a capability has a note
- **THEN** the Snowflake column shows the note after the write-up, and the Databricks column is unchanged

#### Scenario: Entry without a note
- **WHEN** a platform entry has no note
- **THEN** that column shows no note
