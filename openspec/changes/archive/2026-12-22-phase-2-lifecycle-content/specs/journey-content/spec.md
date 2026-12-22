## MODIFIED Requirements

### Requirement: Questions are defined in content
Each question SHALL have a unique id, a prompt, a selection mode of single or multi, and at least two answers. A question MAY have a show-if rule. A question MAY have a hint: a short, plain-English explanation of the jargon in the question. If present, a hint SHALL be a non-empty string. Questions SHALL be kept in an authored order.

#### Scenario: Valid question
- **WHEN** a question has a unique id, a prompt, a selection mode of `single` or `multi`, and two or more answers
- **THEN** the content check accepts it

#### Scenario: Question with too few answers
- **WHEN** a question has fewer than two answers
- **THEN** the content check reports an error naming that question

#### Scenario: Question with a hint
- **WHEN** a question has the hint "Ingestion is the word for getting data into the platform."
- **THEN** the content check accepts it

#### Scenario: Empty hint
- **WHEN** a question has a hint that is an empty string or is not a string
- **THEN** the content check reports an error naming that question

### Requirement: Answers add tags
Each answer SHALL have an id that is unique within its question, a label of at most 30 characters, and a list of zero or more tags that are added to the journey when the answer is chosen. An answer MAY have a description: a sentence that describes the situation the answer fits. If present, a description SHALL be a non-empty string.

#### Scenario: Answer adds tags
- **WHEN** an answer lists the tags `streaming` and `real-time`
- **THEN** choosing that answer adds both tags to the journey

#### Scenario: Duplicate answer id
- **WHEN** two answers in the same question share an id
- **THEN** the content check reports an error naming the question and the id

#### Scenario: Label too long
- **WHEN** an answer label has more than 30 characters
- **THEN** the content check reports an error naming the question and the answer

#### Scenario: Answer with a description
- **WHEN** an answer has the label "Files through the day" and the description "Files land in cloud storage a few at a time and need loading as they arrive."
- **THEN** the content check accepts it

#### Scenario: Empty description
- **WHEN** an answer has a description that is an empty string or is not a string
- **THEN** the content check reports an error naming the question and the answer

### Requirement: Capabilities are defined in content
Each capability SHALL have a unique id, a name, a summary, and one or more tags. The summary SHALL explain what the capability is and why it matters, for both platforms at once, in at most 60 words. It SHALL have a Snowflake entry, a Databricks entry, or both.

#### Scenario: Capability on one platform only
- **WHEN** a capability has a Databricks entry and no Snowflake entry
- **THEN** the content check accepts it

#### Scenario: Capability with no platform entry
- **WHEN** a capability has neither a Snowflake nor a Databricks entry
- **THEN** the content check reports an error naming that capability

#### Scenario: Summary too long
- **WHEN** a capability's summary has more than 60 words
- **THEN** the content check reports an error naming that capability

### Requirement: Platform entries describe how each platform provides a capability
Each platform entry SHALL have one or more product names, a write-up of at most 40 words about how that platform provides the capability, and one or two documentation links. Each link SHALL have a label and an `https` URL. A platform entry MAY have a note: a short aside about a related feature or a difference between the platforms. If present, a note SHALL be a non-empty string of at most 30 words.

#### Scenario: Valid platform entry
- **WHEN** a Snowflake entry has the product name "Snowpipe Streaming", a write-up and one `https` link with a label
- **THEN** the content check accepts it

#### Scenario: Link that is not https
- **WHEN** a platform entry has a link whose URL does not start with `https://`
- **THEN** the content check reports an error naming the capability and the platform

#### Scenario: Platform entry with a note
- **WHEN** a Snowflake entry for Time Travel has the note "Fail-safe keeps a further 7-day copy that only Snowflake support can recover."
- **THEN** the content check accepts it

#### Scenario: Empty note
- **WHEN** a platform entry has a note that is an empty string or is not a string
- **THEN** the content check reports an error naming the capability and the platform

#### Scenario: Write-up or note too long
- **WHEN** a platform entry's write-up has more than 40 words, or its note has more than 30 words
- **THEN** the content check reports an error naming the capability and the platform

#### Scenario: Too many links
- **WHEN** a platform entry has three links
- **THEN** the content check reports an error naming the capability and the platform
