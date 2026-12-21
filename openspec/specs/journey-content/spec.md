# journey-content Specification

## Purpose

Defines the content that drives a journey: the questions, the answers and the tags they add, and the capabilities with their Snowflake and Databricks entries. It also defines the checks that stop invalid content from being published.

## Requirements

### Requirement: Questions are defined in content
Each question SHALL have a unique id, a prompt, a selection mode of single or multi, and at least two answers. A question MAY have a show-if rule. Questions SHALL be kept in an authored order.

#### Scenario: Valid question
- **WHEN** a question has a unique id, a prompt, a selection mode of `single` or `multi`, and two or more answers
- **THEN** the content check accepts it

#### Scenario: Question with too few answers
- **WHEN** a question has fewer than two answers
- **THEN** the content check reports an error naming that question

### Requirement: Answers add tags
Each answer SHALL have an id that is unique within its question, a label, and a list of zero or more tags that are added to the journey when the answer is chosen.

#### Scenario: Answer adds tags
- **WHEN** an answer lists the tags `streaming` and `real-time`
- **THEN** choosing that answer adds both tags to the journey

#### Scenario: Duplicate answer id
- **WHEN** two answers in the same question share an id
- **THEN** the content check reports an error naming the question and the id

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
Each capability SHALL have a unique id, a name, a one-line summary, and one or more tags. It SHALL have a Snowflake entry, a Databricks entry, or both.

#### Scenario: Capability on one platform only
- **WHEN** a capability has a Databricks entry and no Snowflake entry
- **THEN** the content check accepts it

#### Scenario: Capability with no platform entry
- **WHEN** a capability has neither a Snowflake nor a Databricks entry
- **THEN** the content check reports an error naming that capability

### Requirement: Platform entries describe how each platform provides a capability
Each platform entry SHALL have one or more product names, a short write-up, and between one and three documentation links. Each link SHALL have a label and an `https` URL.

#### Scenario: Valid platform entry
- **WHEN** a Snowflake entry has the product name "Snowpipe Streaming", a write-up and one `https` link with a label
- **THEN** the content check accepts it

#### Scenario: Link that is not https
- **WHEN** a platform entry has a link whose URL does not start with `https://`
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
