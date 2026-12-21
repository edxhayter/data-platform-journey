# journey-graph Specification

## Purpose

Draws the user's journey as a directed acyclic graph (DAG) that grows as they answer. Each question leads, through the answers chosen, to the capabilities those answers unlock and then on to the next question. It is the main way the user explores the result.

## Requirements

### Requirement: Graph shows questions, capability sets and capabilities
The graph SHALL show question nodes, and capability nodes grouped inside capability set nodes. Each of these SHALL look clearly different. Answers SHALL be drawn as labelled edges, not as nodes.

#### Scenario: Element types told apart
- **WHEN** the graph contains a question, a capability set holding a capability, and an answer edge
- **THEN** the question, the set and the capability each look different, and the answer appears as a labelled edge

### Requirement: Current question appears in the graph
The question being asked SHALL appear as a question node marked as current. Once it is answered, it SHALL no longer be marked as current.

#### Scenario: Start of a journey
- **WHEN** the site loads
- **THEN** the graph shows one question node, for the first question, marked as current

#### Scenario: Question answered
- **WHEN** the user goes on from the current question
- **THEN** that question's node is no longer marked as current and the next question's node is marked as current

### Requirement: Chosen answers are drawn as labelled edges
For each answered question, the graph SHALL draw one edge per chosen answer, labelled with the answer's text, leaving the question node. Answers that were not chosen SHALL NOT be drawn.

#### Scenario: Multi-select fans out
- **WHEN** the user chooses two of four answers to a multi-select question
- **THEN** exactly two labelled edges leave that question node, one for each chosen answer

### Requirement: An answer leads to the capabilities it unlocks
An answer that unlocks at least one capability not already in the graph SHALL lead to a capability set holding exactly those new capabilities. The set SHALL then lead to the next question asked.

#### Scenario: Answer unlocks capabilities
- **WHEN** the user chooses the answer "Analytics and BI", which unlocks one new capability, and goes on
- **THEN** an edge labelled "Analytics and BI" leads from the question to a set holding that capability, and the set leads to the next question

#### Scenario: Branches rejoin
- **WHEN** the user chooses two answers that each unlock new capabilities
- **THEN** each answer leads to its own set, and both sets lead to the same next question

### Requirement: An answer that unlocks nothing new goes straight on
An answer that unlocks no capability not already in the graph SHALL be drawn as a labelled edge straight from its question to the next question asked.

#### Scenario: Answer with no capabilities
- **WHEN** the user chooses an answer that unlocks no capabilities
- **THEN** an edge labelled with that answer leads directly from the question to the next question

### Requirement: Each capability appears once, where it is first unlocked
A capability SHALL appear once in the graph, inside the set of the first chosen answer that unlocks it (in journey order, then answer order). Later answers that also unlock it SHALL NOT repeat it.

#### Scenario: Capability unlocked by two answers
- **WHEN** the answer "Streaming data" unlocks a capability, and a later answer "Seconds" unlocks the same capability and nothing else new
- **THEN** the capability appears once, in the set of "Streaming data", and the "Seconds" edge leads straight to the next question

### Requirement: A completed journey ends at an End node
When the journey is complete, the graph SHALL show an End node. The last question's capability sets, and its answers that unlock nothing new, SHALL lead to it.

#### Scenario: Last answer unlocks nothing
- **WHEN** the user answers the last eligible question with an answer that unlocks nothing new
- **THEN** an edge labelled with that answer leads from the question to the End node

#### Scenario: Restarted or reopened journey
- **WHEN** the journey is not complete
- **THEN** no End node is shown

### Requirement: Capability nodes show platform badges
Each capability node SHALL show a Snowflake badge if the capability has a Snowflake entry, and a Databricks badge if it has a Databricks entry.

#### Scenario: One platform only
- **WHEN** a capability has a Databricks entry and no Snowflake entry
- **THEN** its node shows a Databricks badge and no Snowflake badge

### Requirement: Graph grows live, left to right
When the user goes on from a question, the graph SHALL add the new nodes and edges straight away and lay the graph out left to right, keeping the newest nodes in view.

#### Scenario: New nodes appear
- **WHEN** the user goes on from a question
- **THEN** the new sets, capabilities and question appear without a page reload, to the right of the nodes before them, and are visible on screen

### Requirement: Graph can be panned, zoomed and fitted
The user SHALL be able to pan and zoom the graph, and SHALL have a control that fits the whole graph in view.

#### Scenario: Fit to view
- **WHEN** the user has zoomed into part of the graph and uses the fit-to-view control
- **THEN** the whole graph is shown in the visible area

### Requirement: Clicking an element does what its type says
Clicking an answered question node SHALL open it for re-answering. Clicking a capability node SHALL open its deep dive. Clicking a capability set, an edge or the End node SHALL do nothing.

#### Scenario: Question node clicked
- **WHEN** the user clicks an answered question node
- **THEN** the question panel opens that question for re-answering

#### Scenario: Capability node clicked
- **WHEN** the user clicks a capability node
- **THEN** the deep-dive panel opens for that capability

#### Scenario: Set clicked
- **WHEN** the user clicks the background of a capability set, outside its capabilities
- **THEN** nothing happens

### Requirement: Graph matches the journey after a change
When later answers are dropped or the journey restarts, the graph SHALL remove every element that no longer belongs to the journey, and SHALL place each remaining capability in the set of the first remaining answer that unlocks it.

#### Scenario: Earlier answer changed
- **WHEN** the user changes the answer to question 1 and goes on
- **THEN** the elements for later questions are removed, along with any capability no remaining answer unlocks, and the graph grows again from question 1

#### Scenario: Restart
- **WHEN** the user chooses Restart
- **THEN** the graph shows only the first question's node, marked as current
