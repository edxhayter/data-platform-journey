# Spec Delta

## ADDED Requirements

### Requirement: Capabilities say where they fit
Each capability SHALL have a "where it fits" pair: an in phrase naming what goes into the capability, and an out phrase naming what comes out of it. Each phrase SHALL be a non-empty string of at most 40 characters. The phrases SHALL describe the capability for both platforms at once.

#### Scenario: Valid pair
- **WHEN** the capability "File loading" has the in phrase "Files in cloud storage" and the out phrase "Tables ready to query"
- **THEN** the content check accepts it

#### Scenario: Missing pair
- **WHEN** a capability has no "where it fits" pair, or one of its phrases is empty
- **THEN** the content check reports an error naming that capability

#### Scenario: Phrase too long
- **WHEN** a capability's in phrase has more than 40 characters
- **THEN** the content check reports an error naming that capability

### Requirement: Capabilities give an example
Each capability SHALL have an example: one sentence of at most 30 words that shows the capability in a real situation. The example SHALL NOT name Snowflake, Databricks or any of their products.

#### Scenario: Valid example
- **WHEN** the capability "File loading" has the example "A retailer's till files land in cloud storage every few minutes and load into a sales table as they arrive."
- **THEN** the content check accepts it

#### Scenario: Example too long
- **WHEN** a capability's example has more than 30 words
- **THEN** the content check reports an error naming that capability

#### Scenario: Example names a platform
- **WHEN** a capability's example contains "Snowflake" or "Databricks"
- **THEN** the content check reports an error naming that capability
