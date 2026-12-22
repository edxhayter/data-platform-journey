# Spec Delta

## MODIFIED Requirements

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
