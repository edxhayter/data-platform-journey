# question-flow Specification

## Purpose

Takes the user through the questions one at a time. It records their answers, collects the tags those answers add, and uses the tags to pick the next question. It also lets the user re-answer an earlier question or start again.

## Requirements

### Requirement: Journey starts with the first eligible question
When the site loads, the question panel SHALL show the first question, in authored order, that is eligible with no tags.

#### Scenario: Page load
- **WHEN** the site loads with valid content
- **THEN** the question panel shows the first question in authored order that has no show-if rule or whose rule is met with no tags

### Requirement: Single-select questions take exactly one answer
For a single-select question, the user SHALL be able to choose exactly one answer before going on.

#### Scenario: Choosing a second answer
- **WHEN** the user has chosen one answer to a single-select question and then chooses another
- **THEN** only the second answer is chosen

### Requirement: Multi-select questions take one or more answers
For a multi-select question, the user SHALL be able to choose one or more answers. The user SHALL NOT be able to go on with no answer chosen.

#### Scenario: Several answers chosen
- **WHEN** the user chooses two answers to a multi-select question and goes on
- **THEN** both answers are recorded for that question

#### Scenario: Nothing chosen
- **WHEN** no answer is chosen to the current question
- **THEN** the control to go on is disabled

### Requirement: Answer descriptions are shown with the options
The question panel SHALL show each answer's label as the option text. If an answer has a description, the panel SHALL show it under that option.

#### Scenario: Answer with a description
- **WHEN** the current question has an answer with the label "Files through the day" and a description
- **THEN** the panel shows "Files through the day" as the option and the description under it

#### Scenario: Answer without a description
- **WHEN** an answer has no description
- **THEN** the panel shows only its label

### Requirement: Question hint is shown on request
If the current question has a hint, the question panel SHALL show an information button next to the prompt. The hint SHALL be hidden until the user asks for it. The user SHALL be able to show the hint by pointing at the button, by moving keyboard focus to it, or by tapping or clicking it. The pointer SHALL be able to move from the button onto the hint without the hint closing. A hint opened by a tap or click SHALL close on a second tap or click, on Escape, on a tap or click elsewhere, or when the user chooses an answer. If the question has no hint, the panel SHALL NOT show the button.

#### Scenario: Pointer over the button
- **WHEN** the user points at the information button
- **THEN** the panel shows the question's hint

#### Scenario: Keyboard focus
- **WHEN** the user moves keyboard focus to the information button
- **THEN** the panel shows the question's hint

#### Scenario: Tap on a touch screen
- **WHEN** the user taps the information button
- **THEN** the panel shows the question's hint, and a second tap hides it

#### Scenario: Answer chosen with the hint open
- **WHEN** the user has tapped the information button and then chooses an answer
- **THEN** the hint closes, so it no longer covers the answers

#### Scenario: Question without a hint
- **WHEN** the current question has no hint
- **THEN** the panel shows no information button

### Requirement: Answers add their tags to the journey
When the user goes on from a question, the tags of every chosen answer SHALL be added to the journey's tags.

#### Scenario: Tags collected across questions
- **WHEN** the user chooses an answer that adds `analytics` and later an answer that adds `real-time`
- **THEN** the journey's tags include both `analytics` and `real-time`

### Requirement: Next question is chosen by tags
After the user goes on, the next question SHALL be the first question in authored order that has not been asked in this journey and whose show-if rule is met by the journey's tags.

#### Scenario: Question shown because of a tag
- **WHEN** a later question's rule requires the tag `streaming`, and the user chose an answer that adds `streaming`
- **THEN** that question can be asked next

#### Scenario: Question skipped because of a tag
- **WHEN** a question's rule requires `ml`, and no chosen answer has added `ml`
- **THEN** that question is skipped and the next eligible question is shown

### Requirement: Journey ends when no question is eligible
When no question that has not been asked is eligible, the question panel SHALL say "All questions answered" and offer "Start over".

#### Scenario: Last question answered
- **WHEN** the user goes on and no remaining question is eligible
- **THEN** the question panel shows "All questions answered" and a "Start over" control

### Requirement: An earlier question can be re-answered
When the user opens an earlier question to re-answer it, the question panel SHALL show that question with its current answers already chosen. The journey SHALL stay the same until the user goes on.

#### Scenario: Opening an earlier question
- **WHEN** the user opens a question they already answered
- **THEN** the question panel shows that question with their earlier answers chosen, and the journey is unchanged

### Requirement: Changing an earlier answer drops later answers
If the user goes on from an earlier question with a different choice, every answer to later questions SHALL be dropped. The tags SHALL be recalculated from the answers that remain, and the journey SHALL continue from there.

#### Scenario: Different answer chosen
- **WHEN** the user re-answers question 1 with a different choice and goes on
- **THEN** the answers to questions 2 and later are dropped, the tags come only from the new answer to question 1, and the next eligible question is shown

#### Scenario: Same answer kept
- **WHEN** the user re-answers question 1, keeps the same choice and goes on
- **THEN** the later answers are kept and the journey is unchanged

### Requirement: Start over clears the journey
"Start over" SHALL clear all answers and tags, and SHALL return the journey to its starting state. Until the user answers again, the panel SHALL say "Answers cleared." and offer "Undo", which brings the cleared journey back. The offer SHALL NOT expire on a timer.

#### Scenario: Restart part way through
- **WHEN** the user has answered three questions and chooses "Start over"
- **THEN** all answers and tags are cleared and the question panel shows the first eligible question

#### Scenario: Undo Start over
- **WHEN** the user has chosen "Start over" and, before answering again, chooses "Undo" beside "Answers cleared."
- **THEN** the answers, and the user's own stage folds, are back as they were before "Start over"

### Requirement: Question panel shows where the reader is
Above the question, the panel SHALL show which stage of how many the question belongs to and the stage's name (for example "Stage 7 of 7 · Watch it"), a progress strip with one mark per lifecycle stage, and whether to choose one answer or all that apply. It SHALL NOT number the questions, as the number of questions depends on the answers. In the strip, stages before the current one SHALL be marked done, the current stage SHALL be marked as current, and later stages SHALL be marked as not reached. The strip SHALL have a text equivalent for screen readers.

#### Scenario: Ninth question
- **WHEN** the current question is question 9, in the stage "Watch it", and takes several answers
- **THEN** the panel shows "Stage 7 of 7 · Watch it", a strip with six stages done and "Watch it" current, and "Choose all that apply"

#### Scenario: Screen reader
- **WHEN** a screen reader reads where the reader is
- **THEN** it hears the current stage and how many stages there are, for example "Stage 7 of 7 · Watch it", and the strip itself is not read out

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
