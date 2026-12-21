# Spec Delta

## Purpose

Draws the user's journey as a directed acyclic graph (DAG) that grows as they answer. It shows the questions asked, the answers chosen and the capabilities those answers bring in, and is the main way the user explores the result.

## ADDED Requirements

### Requirement: Graph has three node types
The graph SHALL show question nodes, answer nodes and capability nodes, and each type SHALL look clearly different.

#### Scenario: Node types told apart
- **WHEN** the graph contains a question, an answer and a capability
- **THEN** each of the three nodes has a different look (for example shape or colour)

### Requirement: Current question appears in the graph
The question being asked SHALL appear as a question node marked as current. Once it is answered, it SHALL no longer be marked as current.

#### Scenario: Start of a journey
- **WHEN** the site loads
- **THEN** the graph shows one question node, for the first question, marked as current

#### Scenario: Question answered
- **WHEN** the user goes on from the current question
- **THEN** that question's node is no longer marked as current and the next question's node is marked as current

### Requirement: Only chosen answers are drawn
For each answered question, the graph SHALL show one answer node for each chosen answer, linked from the question node. Answers that were not chosen SHALL NOT be drawn.

#### Scenario: Multi-select fans out
- **WHEN** the user chooses two of four answers to a multi-select question
- **THEN** the graph shows exactly two answer nodes, each linked from that question node

### Requirement: Chosen answers rejoin at the next question
Each chosen answer to a question SHALL be linked to the node of the next question asked.

#### Scenario: Branches rejoin
- **WHEN** the user chooses two answers to a question and the next question is shown
- **THEN** both answer nodes are linked to the next question's node

### Requirement: Capabilities attach to the answers that bring them in
A capability SHALL appear when a chosen answer adds at least one of its tags. It SHALL be linked from every chosen answer that adds one of its tags, and SHALL appear only once in the graph.

#### Scenario: Capability brought in by one answer
- **WHEN** the user chooses an answer that adds `streaming`, and a capability has the tag `streaming`
- **THEN** the graph shows that capability, linked from that answer

#### Scenario: Capability brought in by two answers
- **WHEN** two chosen answers each add a tag the same capability has
- **THEN** the graph shows that capability once, linked from both answers

### Requirement: Capability nodes show platform badges
Each capability node SHALL show a Snowflake badge if the capability has a Snowflake entry, and a Databricks badge if it has a Databricks entry.

#### Scenario: One platform only
- **WHEN** a capability has a Databricks entry and no Snowflake entry
- **THEN** its node shows a Databricks badge and no Snowflake badge

### Requirement: Graph grows live, left to right
When the user goes on from a question, the graph SHALL add the new nodes and links straight away and lay the graph out left to right, keeping the newest nodes in view.

#### Scenario: New nodes appear
- **WHEN** the user goes on from a question
- **THEN** the new answer, capability and question nodes appear without a page reload, to the right of the nodes before them, and are visible on screen

### Requirement: Graph can be panned, zoomed and fitted
The user SHALL be able to pan and zoom the graph, and SHALL have a control that fits the whole graph in view.

#### Scenario: Fit to view
- **WHEN** the user has zoomed into part of the graph and uses the fit-to-view control
- **THEN** the whole graph is shown in the visible area

### Requirement: Clicking a node does what its type says
Clicking an answered question node SHALL open it for re-answering. Clicking a capability node SHALL open its deep dive. Clicking an answer node SHALL do nothing.

#### Scenario: Question node clicked
- **WHEN** the user clicks an answered question node
- **THEN** the question panel opens that question for re-answering

#### Scenario: Capability node clicked
- **WHEN** the user clicks a capability node
- **THEN** the deep-dive panel opens for that capability

### Requirement: Graph matches the journey after a change
When later answers are dropped or the journey restarts, the graph SHALL remove every node and link that no longer belongs to the journey. A capability SHALL stay only while at least one remaining chosen answer brings it in.

#### Scenario: Earlier answer changed
- **WHEN** the user changes the answer to question 1 and goes on
- **THEN** the nodes for later questions and their answers are removed, along with any capability no remaining answer brings in, and the graph grows again from question 1

#### Scenario: Restart
- **WHEN** the user chooses Restart
- **THEN** the graph shows only the first question's node, marked as current
