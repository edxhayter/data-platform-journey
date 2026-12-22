# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Restart clears the journey`
- TO: `### Requirement: Start over clears the journey`

## MODIFIED Requirements

### Requirement: Journey ends when no question is eligible
When no question that has not been asked is eligible, the question panel SHALL say "All questions answered" and offer "Start over".

#### Scenario: Last question answered
- **WHEN** the user goes on and no remaining question is eligible
- **THEN** the question panel shows "All questions answered" and a "Start over" control

### Requirement: Start over clears the journey
"Start over" SHALL clear all answers and tags, and SHALL return the journey to its starting state.

#### Scenario: Restart part way through
- **WHEN** the user has answered three questions and chooses "Start over"
- **THEN** all answers and tags are cleared and the question panel shows the first eligible question

## ADDED Requirements

### Requirement: Question panel shows where the reader is
Above the question, the panel SHALL show the question's number, its stage, a progress strip with one mark per lifecycle stage, and whether to choose one answer or all that apply. In the strip, stages before the current one SHALL be marked done, the current stage SHALL be marked as current, and later stages SHALL be marked as not reached. The strip SHALL have a text equivalent for screen readers.

#### Scenario: Ninth question
- **WHEN** the current question is question 9, in the stage "Watch it", and takes several answers
- **THEN** the panel shows "Question 9", "Watch it", a strip with six stages done and "Watch it" current, and "Choose all that apply"

#### Scenario: Screen reader
- **WHEN** a screen reader reads the progress strip
- **THEN** it hears the current stage and how many stages there are, for example "Stage 7 of 7: Watch it"

### Requirement: An exclusive answer stands alone
In a multi question, choosing an exclusive answer SHALL clear the other answers, and choosing any other answer SHALL clear the exclusive one. A journey that combines an exclusive answer with another answer SHALL be refused.

#### Scenario: Choose "None of these" after an option
- **WHEN** a reader has ticked "Stop bad rows" and then ticks "None of these"
- **THEN** only "None of these" is ticked

#### Scenario: Choose an option after "None of these"
- **WHEN** a reader has ticked "None of these" and then ticks "We write Python"
- **THEN** only "We write Python" is ticked

#### Scenario: Combined selection refused
- **WHEN** a journey link or a stored journey answers "preparation" with both "quality" and "none"
- **THEN** that answer is refused as invalid
