# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Capability nodes show platform badges`
- TO: `### Requirement: Capability nodes name a missing platform`

## MODIFIED Requirements

### Requirement: Capability nodes name a missing platform
A capability node SHALL NOT carry platform badges. When a capability has an entry for only one platform, its node SHALL say so in text, as "Snowflake only" or "Databricks only". When it has entries for both, the node SHALL show only the capability's name.

#### Scenario: One platform only
- **WHEN** a capability has a Databricks entry and no Snowflake entry
- **THEN** its node shows the capability's name and "Databricks only"

#### Scenario: Both platforms
- **WHEN** a capability has a Snowflake entry and a Databricks entry
- **THEN** its node shows only the capability's name, with no badge or platform mark

### Requirement: Graph can be panned, zoomed and fitted
The user SHALL be able to pan and zoom the graph. Zoom out, zoom in and "Zoom to fit" controls SHALL sit together at the bottom-right edge of the graph canvas, with a readout of the current zoom level or "Stage overview". "Zoom to fit" SHALL fit the whole graph in the visible area.

#### Scenario: Fit to view
- **WHEN** the user has zoomed into part of the graph and uses "Zoom to fit"
- **THEN** the whole graph is shown in the visible area

#### Scenario: Fit with the deep dive open
- **WHEN** the deep dive is open beside the graph and the user uses "Zoom to fit"
- **THEN** the whole graph is shown in the part of the canvas the deep dive does not cover

#### Scenario: Zoom buttons
- **WHEN** the user uses the zoom in control
- **THEN** the graph zooms in about the centre of the visible area and the readout shows the new zoom level

### Requirement: Graph matches the journey after a change
When later answers are dropped or the journey starts over, the graph SHALL remove every element that no longer belongs to the journey, and SHALL place each remaining capability in the set of the first remaining answer that unlocks it.

#### Scenario: Earlier answer changed
- **WHEN** the user changes the answer to question 1 and goes on
- **THEN** the elements for later questions are removed, along with any capability no remaining answer unlocks, and the graph grows again from question 1

#### Scenario: Restart
- **WHEN** the user chooses "Start over"
- **THEN** the graph shows only the first question's node, marked as current

### Requirement: Zoomed out, the graph collapses into a stage overview
When the user zooms out so far that node text would be too small to read, the graph SHALL collapse into a stage overview, with every stage as one box showing its title and capability count. When the stage boxes would not be readable in one row, the overview SHALL wrap them onto more than one row, in journey order, reading left to right and then down. Zooming back in past a higher threshold, or clicking a box, SHALL open the stages again. Both switches SHALL keep the reader's place. Answering, re-answering, or folding or unfolding a stage SHALL leave the overview.

#### Scenario: Zooming out
- **WHEN** the user zooms out with the mouse wheel, a pinch or the zoom out control past the readable threshold
- **THEN** every stage becomes one labelled box, no questions or capabilities are drawn, and the box text can be read

#### Scenario: Zooming back in
- **WHEN** the user zooms in on the overview past the higher threshold
- **THEN** the stages open again and their questions and capabilities are drawn

#### Scenario: Clicking a box
- **WHEN** the user clicks a stage box in the overview
- **THEN** the stages open and that stage is fitted to the view

#### Scenario: Busiest journey fitted
- **WHEN** the user uses "Zoom to fit" on a journey that would not be readable when fitted
- **THEN** the graph shows the stage overview, fitted to the view

#### Scenario: Overview in the blog iframe
- **WHEN** the busiest journey's stage overview is shown in a 760 × 600 iframe
- **THEN** the seven stage boxes are wrapped onto more than one row, in journey order, and each box's title and count can be read

## ADDED Requirements

### Requirement: Questions and answers are drawn as a square flow
A question SHALL be drawn as a navy square node with white text, and the current question as a white node with a dashed navy outline. An answer SHALL be drawn as a label on the line from its question to the capabilities it brings in. Lines SHALL run only horizontally and vertically.

#### Scenario: Current question
- **WHEN** a question is being asked
- **THEN** its node is white with a dashed navy outline, and every answered question's node is navy with white text

#### Scenario: Answer lines
- **WHEN** a question has two chosen answers
- **THEN** each answer's label sits on its own line from the question to its capabilities, and the lines run only horizontally and vertically

### Requirement: Capabilities and stages are drawn as square panels
A capability SHALL be drawn as a white square node with a navy bar down its left edge, and the capability whose deep dive is open as a navy node with white text. A folded stage SHALL be a white box showing the stage name and its capability count as a large number. An open stage SHALL be a light panel behind its elements, headed by the stage name and its capability count.

#### Scenario: Deep dive open
- **WHEN** the user opens the deep dive for the warehouse
- **THEN** the warehouse node is navy with white text and every other capability node is white

#### Scenario: Folded stage
- **WHEN** the stage "Get it in" holding three capabilities is folded
- **THEN** its box shows "Get it in" and the number 3 as a large figure
