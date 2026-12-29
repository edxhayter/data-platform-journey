# journey-list Specification

## Purpose

Shows the user's journey as a structured list, an alternative to the graph that works with a keyboard, a screen reader and a small screen.

## Requirements

### Requirement: The user can switch between the diagram and the list
The page SHALL offer a control to switch between the diagram view and the list view of the same journey. Switching SHALL NOT change the journey.

#### Scenario: Switching to the list
- **WHEN** the user has answered three questions and switches to the list view
- **THEN** the list shows those three questions and their answers, and switching back shows the same graph

### Requirement: The list follows the journey's stages
The list view SHALL group the journey by lifecycle stage, in journey order. Under each stage it SHALL show each answered question's prompt, the chosen answers, and the capabilities each answer brings in for the first time. It SHALL mark the question being asked. When the journey is complete, the list SHALL NOT repeat "All questions answered", which the question panel above it already says.

#### Scenario: Stage with two questions
- **WHEN** the user has answered both Prepare it questions, choosing "Stop bad rows" for the first
- **THEN** the list shows a "Prepare it" heading, both prompts under it, and "Data quality rules" under "Stop bad rows"

#### Scenario: Answer with nothing new
- **WHEN** an answer brings in no capability that is not already listed
- **THEN** the list shows the answer with no capabilities under it

#### Scenario: Journey complete
- **WHEN** every eligible question has been answered
- **THEN** the list ends with the last stage, and "All questions answered" appears once, in the question panel

### Requirement: Capabilities in the list open the deep dive
Each capability in the list SHALL be a control that opens its deep dive, by mouse or keyboard.

#### Scenario: Keyboard use
- **WHEN** the user moves keyboard focus to a capability in the list and presses Enter
- **THEN** the deep dive opens for that capability

### Requirement: Questions in the list can be re-answered
Each answered question in the list SHALL offer an "Edit" control that opens it for re-answering, as clicking its node does in the graph. The control's accessible name SHALL include the question, for example "Edit: How does your data arrive?".

#### Scenario: Re-answer from the list
- **WHEN** the user activates the "Edit" control of an answered question in the list
- **THEN** the question panel opens that question with its current answers chosen

#### Scenario: Screen reader name
- **WHEN** a screen reader reads the "Edit" control for the question "How does your data arrive?"
- **THEN** it hears "Edit: How does your data arrive?"

### Requirement: The list uses meaningful structure
The list view SHALL use headings for stages, and list markup for questions, answers and capabilities, so that assistive technology can navigate it.

#### Scenario: Screen reader navigation
- **WHEN** a screen reader user lists the headings in the list view
- **THEN** each stage in the journey appears as a heading
