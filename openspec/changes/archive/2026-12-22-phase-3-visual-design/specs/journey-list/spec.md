# Spec Delta

## MODIFIED Requirements

### Requirement: The list follows the journey's stages
The list view SHALL group the journey by lifecycle stage, in journey order. Under each stage it SHALL show each answered question's prompt, the chosen answers, and the capabilities each answer brings in for the first time. It SHALL mark the question being asked. When the journey is complete, it SHALL say "All questions answered".

#### Scenario: Stage with two questions
- **WHEN** the user has answered both Prepare it questions, choosing "Stop bad rows" for the first
- **THEN** the list shows a "Prepare it" heading, both prompts under it, and "Data quality rules" under "Stop bad rows"

#### Scenario: Answer with nothing new
- **WHEN** an answer brings in no capability that is not already listed
- **THEN** the list shows the answer with no capabilities under it

#### Scenario: Journey complete
- **WHEN** every eligible question has been answered
- **THEN** the list ends with "All questions answered"

### Requirement: Questions in the list can be re-answered
Each answered question in the list SHALL offer an "Edit" control that opens it for re-answering, as clicking its node does in the graph. The control's accessible name SHALL include the question, for example "Edit: How does your data arrive?".

#### Scenario: Re-answer from the list
- **WHEN** the user activates the "Edit" control of an answered question in the list
- **THEN** the question panel opens that question with its current answers chosen

#### Scenario: Screen reader name
- **WHEN** a screen reader reads the "Edit" control for the question "How does your data arrive?"
- **THEN** it hears "Edit: How does your data arrive?"
