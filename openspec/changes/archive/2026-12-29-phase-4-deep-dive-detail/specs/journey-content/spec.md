# Spec Delta

## ADDED Requirements

### Requirement: Capabilities give an example
Each capability SHALL have an example: one sentence of at most 30 words that shows the capability in a real situation. The example SHALL NOT name Snowflake, Databricks or any of their products.

#### Scenario: Valid example
- **WHEN** the capability "File loading" has the example "A retailer's till files land in cloud storage every few minutes and load into a sales table as they arrive."
- **THEN** the content check accepts it

#### Scenario: Missing example
- **WHEN** a capability has no example, or an empty one
- **THEN** the content check reports an error naming that capability

#### Scenario: Example too long
- **WHEN** a capability's example has more than 30 words
- **THEN** the content check reports an error naming that capability

#### Scenario: Example names a platform
- **WHEN** a capability's example contains "Snowflake" or "Databricks", in any capitalisation
- **THEN** the content check reports an error naming that capability

### Requirement: Capabilities and platform entries may list key terms
A capability MAY have key terms that both platforms use, and a platform entry MAY have terms that are that platform's own. When present, a capability's terms SHALL be one to four items and a platform entry's one to three, each a term of at most 32 characters and a meaning of at most 20 words. Platform terms need not come in pairs.

#### Scenario: Valid terms
- **WHEN** "File loading" has the shared term "Schema evolution", the Snowflake entry has "Stage" and "Pipe", and the Databricks entry has "Volume" and "Checkpoint", each with a one-line meaning
- **THEN** the content check accepts them

#### Scenario: Terms out of bounds
- **WHEN** a capability has no items in its terms list, or five, or a platform entry has four, or a term has an empty meaning or a meaning of 21 words
- **THEN** the content check reports an error naming that capability (and the platform, for platform terms)

### Requirement: Platform entries may show steps
A platform entry MAY have steps. When present, they SHALL be three to five non-empty strings of at most 32 characters each. When a capability has entries for both platforms and one has steps, the other SHALL have steps too.

#### Scenario: Valid steps
- **WHEN** the Snowflake entry for "File loading" has the steps "Files land in a stage", "Storage event starts Snowpipe", "Rows load into a table", and the Databricks entry has three steps too
- **THEN** the content check accepts them

#### Scenario: Steps out of bounds
- **WHEN** a platform entry has two steps, or six, or a step of 33 characters
- **THEN** the content check reports an error naming that capability and platform

#### Scenario: Steps on one side only
- **WHEN** a capability has both platform entries and only the Snowflake entry has steps
- **THEN** the content check reports an error naming that capability

### Requirement: Platform entries may show code
A platform entry MAY have code. When present, it SHALL have a language ("sql", "python" or "yaml") and text of at most 12 lines, each at most 72 characters, with no tab characters. When a capability has entries for both platforms and one has code, the other SHALL have code too.

#### Scenario: Valid code
- **WHEN** the Databricks entry for "File loading" has Python code of 8 lines, each under 72 characters, and the Snowflake entry has SQL code
- **THEN** the content check accepts them

#### Scenario: Code out of bounds
- **WHEN** a platform entry's code has 13 lines, or a line of 73 characters, or a tab, or a language other than "sql", "python" or "yaml"
- **THEN** the content check reports an error naming that capability and platform

#### Scenario: Code on one side only
- **WHEN** a capability has both platform entries and only the Databricks entry has code
- **THEN** the content check reports an error naming that capability
