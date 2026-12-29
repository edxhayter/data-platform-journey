# Spec Delta

## ADDED Requirements

### Requirement: Deep dive shows where the capability fits
The deep-dive panel SHALL show a "where it fits" diagram under the summary and before "Why you're seeing this". The diagram SHALL show three square boxes joined by lines, left to right: the in phrase, the capability name, and the out phrase. The capability box SHALL be navy with white text. The diagram SHALL have a one-sentence text equivalent, and SHALL stack top to bottom when the space it has is narrower than 420 px.

#### Scenario: Diagram shown
- **WHEN** the reader opens the deep dive for "File loading"
- **THEN** a diagram under the summary shows "Files in cloud storage", then "File loading", then "Tables ready to query", joined left to right

#### Scenario: Screen reader
- **WHEN** a screen reader reads the diagram
- **THEN** it reads one sentence naming the in phrase, the capability and the out phrase

#### Scenario: Narrow panel
- **WHEN** the deep dive is 390 px wide
- **THEN** the three boxes are stacked, joined top to bottom, and no text is cut off

### Requirement: Deep dive shows an example
The deep-dive panel SHALL show the capability's example under the diagram, headed "In practice".

#### Scenario: Example shown
- **WHEN** the reader opens the deep dive for "File loading"
- **THEN** "In practice" and the File loading example are shown under the diagram
