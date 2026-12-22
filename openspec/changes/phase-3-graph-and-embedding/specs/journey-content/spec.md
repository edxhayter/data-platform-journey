## MODIFIED Requirements

### Requirement: Questions are defined in content
Each question SHALL have a unique id, a prompt, a selection mode of single or multi, a stage, and at least two answers. The stage SHALL be a non-empty string naming the lifecycle stage the question belongs to. Questions in the same stage SHALL be next to each other in the authored order. A question MAY have a show-if rule. A question MAY have a hint: a short, plain-English explanation of the jargon in the question. If present, a hint SHALL be a non-empty string. Questions SHALL be kept in an authored order.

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
