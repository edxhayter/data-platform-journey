## MODIFIED Requirements

### Requirement: Deep dive explains why the capability is here
The deep-dive panel SHALL list each chosen answer that brings the capability in, showing the question and the answer. If every answer of an asked question brings the capability in, the panel SHALL instead say that every data platform needs this capability, so it is part of every journey, and SHALL NOT list the answers to that question.

#### Scenario: Brought in by two answers
- **WHEN** the capability is brought in by the answer "Streaming" to "Main workload?" and the answer "Yes" to "Need real-time data?"
- **THEN** the panel lists both question-and-answer pairs as the reason the capability is here

#### Scenario: Capability every journey needs
- **WHEN** the deep dive opens for the warehouse, which every answer of the safety-nets question brings in
- **THEN** the panel says that every data platform needs it, and does not list the safety-nets answers

## ADDED Requirements

### Requirement: Deep dive sits beside the graph on wide screens
On a screen at least 1000 px wide, the open deep dive SHALL take its own column beside the graph, and the graph SHALL use the remaining width. The capability being shown SHALL stay visible in the graph. On a narrower screen, the deep dive SHALL cover the active view until it is closed.

#### Scenario: Wide screen
- **WHEN** the user opens a deep dive on a screen 1280 px wide
- **THEN** the deep dive and the graph are side by side, and the chosen capability node is visible in the graph

#### Scenario: Narrow screen
- **WHEN** the user opens a deep dive on a screen 600 px wide
- **THEN** the deep dive covers the graph or list, and closing it shows the view again
