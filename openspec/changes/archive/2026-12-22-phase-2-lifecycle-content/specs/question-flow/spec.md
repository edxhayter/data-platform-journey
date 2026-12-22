## ADDED Requirements

### Requirement: Answer descriptions are shown with the options
The question panel SHALL show each answer's label as the option text. If an answer has a description, the panel SHALL show it under that option.

#### Scenario: Answer with a description
- **WHEN** the current question has an answer with the label "Files through the day" and a description
- **THEN** the panel shows "Files through the day" as the option and the description under it

#### Scenario: Answer without a description
- **WHEN** an answer has no description
- **THEN** the panel shows only its label

### Requirement: Question hint is shown on request
If the current question has a hint, the question panel SHALL show an information button next to the prompt. The hint SHALL be hidden until the user asks for it. The user SHALL be able to show the hint by pointing at the button, by moving keyboard focus to it, or by tapping or clicking it. If the question has no hint, the panel SHALL NOT show the button.

#### Scenario: Pointer over the button
- **WHEN** the user points at the information button
- **THEN** the panel shows the question's hint

#### Scenario: Keyboard focus
- **WHEN** the user moves keyboard focus to the information button
- **THEN** the panel shows the question's hint

#### Scenario: Tap on a touch screen
- **WHEN** the user taps the information button
- **THEN** the panel shows the question's hint, and a second tap hides it

#### Scenario: Question without a hint
- **WHEN** the current question has no hint
- **THEN** the panel shows no information button
