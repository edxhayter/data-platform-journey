# journey-content Specification

## Purpose

Defines the content that drives a journey: the questions, the answers and the tags they add, and the capabilities with their Snowflake and Databricks entries. It also defines the checks that stop invalid content from being published.

## Requirements

### Requirement: Questions are defined in content
Each question SHALL have a unique id, a prompt, a selection mode of single or multi, a stage, and at least two answers. The stage SHALL be a non-empty string naming the lifecycle stage the question belongs to. Questions in the same stage SHALL be next to each other in the authored order. A question MAY have a show-if rule. A question MAY have a hint: a short, plain-English explanation of the jargon in the question. If present, a hint SHALL be a non-empty string. A question MAY have a key phrase: a part of its prompt to pick out in the headline. If present, the key phrase SHALL be a non-empty string that appears exactly once in the prompt. In a multi question, an answer MAY be marked exclusive (such as "None of these"): it can't be chosen with any other answer. An exclusive answer SHALL only appear in a multi question. Questions SHALL be kept in an authored order.

#### Scenario: Valid question
- **WHEN** a question has a unique id, a prompt, a selection mode of `single` or `multi`, a stage, and two or more answers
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

#### Scenario: Missing stage
- **WHEN** a question has no stage, or its stage is an empty string
- **THEN** the content check reports an error naming that question

#### Scenario: Stage split by another stage
- **WHEN** two questions in the stage "Prepare it" have a question from the stage "Store it" between them
- **THEN** the content check reports an error naming the stage "Prepare it"

#### Scenario: Question with a key phrase
- **WHEN** the question "Once it's running, what do you want to keep an eye on?" has the key phrase "keep an eye on"
- **THEN** the content check accepts it

#### Scenario: Key phrase not in the prompt
- **WHEN** a question's key phrase is empty, is not a string, or does not appear exactly once in its prompt
- **THEN** the content check reports an error naming that question

#### Scenario: Exclusive answer in a multi question
- **WHEN** the multi question "What matters when you prepare the data?" marks "None of these" as exclusive
- **THEN** the content check accepts it

#### Scenario: Exclusive answer in a single question
- **WHEN** a single question marks an answer as exclusive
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

### Requirement: Show-if rules decide which questions can be asked
A show-if rule SHALL be able to require that at least one of a set of tags is present, that all of a set of tags are present, or both. A question with no rule SHALL always be eligible.

#### Scenario: Rule needs any of a set of tags
- **WHEN** a question's rule requires any of `streaming` or `ml`, and the journey has the tag `ml`
- **THEN** the question is eligible

#### Scenario: Rule needs all of a set of tags
- **WHEN** a question's rule requires all of `streaming` and `real-time`, and the journey has only `streaming`
- **THEN** the question is not eligible

#### Scenario: No rule
- **WHEN** a question has no show-if rule
- **THEN** the question is eligible whatever tags the journey has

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

### Requirement: Content references only known tags
Every tag used in a show-if rule or on a capability SHALL be added by at least one answer.

#### Scenario: Unknown tag in a show-if rule
- **WHEN** a show-if rule refers to the tag `iot` and no answer adds `iot`
- **THEN** the content check reports an error naming the question and the tag

#### Scenario: Capability that can never appear
- **WHEN** none of a capability's tags is added by any answer
- **THEN** the content check reports an error naming that capability

### Requirement: Content ids are unique
Question ids SHALL be unique across all questions, and capability ids SHALL be unique across all capabilities.

#### Scenario: Duplicate question id
- **WHEN** two questions share an id
- **THEN** the content check reports an error naming the id

### Requirement: Content check reports every problem and fails
The content check SHALL report every problem it finds in one run, and SHALL finish with a failure status if there is at least one problem.

#### Scenario: Several problems
- **WHEN** the content has a duplicate question id and a capability with no platform entry
- **THEN** the content check reports both problems and finishes with a failure status

#### Scenario: Valid content
- **WHEN** the content has no problems
- **THEN** the content check finishes with a success status

### Requirement: Site handles content that cannot be loaded
If the content cannot be loaded or read, the site SHALL show a clear error message instead of an empty or broken graph.

#### Scenario: Content file is missing
- **WHEN** the site loads and a content file is missing or is not valid JSON
- **THEN** the site shows a message saying the content could not be loaded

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
