# capability-deep-dive Specification

## Purpose

Shows the detail for one capability: how Snowflake and Databricks each provide it, side by side, and why it appears in this user's journey.

## Requirements

### Requirement: Deep dive shows the capability
The deep-dive panel SHALL show the capability's name and its summary, as a paragraph, above the platform columns.

#### Scenario: Panel opened
- **WHEN** the user opens the deep dive for a capability
- **THEN** the panel shows that capability's name and summary

### Requirement: Deep dive explains why the capability is here
Under the heading "Why you're seeing this", the deep-dive panel SHALL list each chosen answer that brings the capability in, showing the question and the answer. If every answer of an asked question brings the capability in, the panel SHALL instead say that every data platform needs this capability, so it is part of every journey, and SHALL NOT list the answers to that question.

#### Scenario: Brought in by two answers
- **WHEN** the capability is brought in by the answer "Streaming" to "Main workload?" and the answer "Yes" to "Need real-time data?"
- **THEN** the panel lists both question-and-answer pairs under "Why you're seeing this"

#### Scenario: Capability every journey needs
- **WHEN** the deep dive opens for the warehouse, which every answer of the safety-nets question brings in
- **THEN** the panel says that every data platform needs it, and does not list the safety-nets answers

### Requirement: Platforms are shown side by side
The deep-dive panel SHALL show a Snowflake column and a Databricks column under headings that name each platform. Both columns SHALL use the same rows, in this order: Product, How it works, Note and Docs. The Product, How it works and Docs rows SHALL each be labelled once across both columns; the Note row is labelled inside each cell. The two cells of a row SHALL start at the same height. A row SHALL be left out only when neither platform has a value for it.

#### Scenario: Both platforms present
- **WHEN** a capability has a Snowflake entry and a Databricks entry
- **THEN** the panel shows both columns, with product names, write-up, note and links in matching rows

#### Scenario: Rows line up
- **WHEN** the Snowflake write-up is longer than the Databricks write-up
- **THEN** the Note row starts at the same height in both columns

#### Scenario: No note on either side
- **WHEN** neither platform entry has a note
- **THEN** the Note row is not shown

### Requirement: Platform note is shown
If a platform entry has a note, that platform's column in the deep-dive panel SHALL show the note, marked as a note, after the write-up.

#### Scenario: Entry with a note
- **WHEN** the Snowflake entry for a capability has a note
- **THEN** the Snowflake column shows the note after the write-up, and the Databricks column is unchanged

#### Scenario: Entry without a note
- **WHEN** a platform entry has no note
- **THEN** that column shows no note

### Requirement: Missing platform is stated
If a capability has no entry for a platform, that platform's column SHALL say "No direct equivalent".

#### Scenario: No Snowflake entry
- **WHEN** a capability has only a Databricks entry
- **THEN** the Snowflake column says "No direct equivalent" and the Databricks column shows its entry

### Requirement: Documentation links open in a new tab
Documentation links SHALL open in a new browser tab.

#### Scenario: Link clicked
- **WHEN** the user clicks a documentation link in the panel
- **THEN** the link opens in a new tab and the journey stays as it was

### Requirement: Deep dive can be closed or switched
The user SHALL be able to close the panel with a close control or the Escape key. The close control SHALL stay in view while the panel scrolls, and once the capability's title has scrolled out of view the panel SHALL still name the capability beside the close control. While the panel covers part of the page, that part SHALL NOT be reachable by keyboard or screen reader. Opening another capability SHALL replace the panel's content.

#### Scenario: Escape pressed
- **WHEN** the deep-dive panel is open and the user presses Escape
- **THEN** the panel closes

#### Scenario: Another capability opened
- **WHEN** the panel is open and the user clicks a different capability node
- **THEN** the panel shows the newly chosen capability

### Requirement: Deep dive closes when its capability leaves the journey
If the capability being shown is removed from the graph, the deep-dive panel SHALL close.

#### Scenario: Capability removed by re-answering
- **WHEN** the panel is showing a capability and the user changes an earlier answer so that no chosen answer brings that capability in
- **THEN** the panel closes

### Requirement: Deep dive sits under the graph on large screens
On a window at least 1000 px wide and more than 720 px high, with the graph shown, the open deep dive SHALL take the lower part of the work area at its full width, and the graph SHALL stay in a band above it, no taller than 200 px. The band SHALL show the graph focused on the capability being shown, as the journey-graph spec describes, so it stays one question tall whatever the stage holds. The capability's tile SHALL stay where it is on screen where it can, so the deep dive grows out of it. When the deep dive closes, the graph SHALL leave focus and return to the view it had before the deep dive opened, or keep the tile where it is if the journey changed meanwhile. With the list shown, on a narrower screen or in a shorter window, the deep dive SHALL cover the active view until it is closed.

#### Scenario: Large screen
- **WHEN** the user opens a deep dive from the graph in a window 1440 px wide and 900 px high
- **THEN** the graph is a band across the top of the work area, the deep dive fills the width below it, and the chosen capability node is visible in the band

#### Scenario: A stage with two answers chosen
- **WHEN** the user opens the deep dive of one capability in a stage where two answers brought in four capabilities
- **THEN** the band shows only that stage's question, the answer that brought the capability in and the capability, and closing the deep dive shows both answers and all four capabilities again

#### Scenario: Wide but short window
- **WHEN** the user opens a deep dive in a window 1100 px wide and 600 px high
- **THEN** the deep dive covers the graph or list, and closing it shows the view again

#### Scenario: Narrow screen
- **WHEN** the user opens a deep dive on a screen 600 px wide
- **THEN** the deep dive covers the graph or list, and closing it shows the view again

### Requirement: Deep dive line length and notes
Running text in the deep dive SHALL keep a readable line length, however wide the panel is. A platform's note SHALL be set like a footnote: the word "Note" run in at the start in the ink colour, then the note in smaller, muted text, with no box, tint or coloured bar.

#### Scenario: Wide panel
- **WHEN** the deep dive is open under the graph in a window 1440 px wide
- **THEN** its summary keeps a line length of no more than about 70 characters

#### Scenario: Note as a footnote
- **WHEN** the Snowflake entry has a note
- **THEN** its cell starts with "Note" in the ink colour, followed by the note in smaller muted text, with no background or coloured bar

### Requirement: Deep dive shows an example
The deep-dive panel SHALL show the capability's example under the summary and before "Why you're seeing this", headed "In practice".

#### Scenario: Example shown
- **WHEN** the reader opens the deep dive for "File loading"
- **THEN** "In practice" and the File loading example are shown under the summary

### Requirement: Deep dive shows key terms
When a capability has key terms (shared by both platforms), the deep-dive panel SHALL show them headed "Key terms", each term followed by its meaning. When platform entries have their own terms, the comparison SHALL show a "Platform terms" row after the Note row, each platform's terms in its own column. On large screens they SHALL be in the left column after "Why you're seeing this"; when the panel stacks, they SHALL follow the platform comparison.

#### Scenario: Terms shown
- **WHEN** the reader opens a capability with key terms
- **THEN** "Key terms" lists each term with its meaning: under "Why you're seeing this" at 1440 px, and after the comparison at 390 px

#### Scenario: Platform terms
- **WHEN** the reader opens "File loading"
- **THEN** "Stage" and "Pipe" are in the Snowflake column and "Volume" and "Checkpoint" in the Databricks column of a "Platform terms" row, and "Schema evolution" is under "Key terms"

#### Scenario: No terms
- **WHEN** the reader opens a capability without key terms
- **THEN** no "Key terms" heading is shown

### Requirement: Deep dive shows steps per platform
When a capability's platform entries have steps, the comparison SHALL show a "Step by step" row after "How it works": in each platform's cell, the steps as square boxes joined by lines, in order. A step that names one of that platform's products SHALL be navy with white text. The boxes SHALL run left to right, and SHALL stack top to bottom when the cell is narrower than 480 px. A screen reader SHALL hear the steps as an ordered list.

#### Scenario: Steps shown
- **WHEN** the reader opens "File loading" and both entries have steps
- **THEN** a "Step by step" row shows each platform's steps in order in its own column, and the step naming Snowpipe or Auto Loader is navy

#### Scenario: Narrow cell
- **WHEN** the comparison is shown at 390 px
- **THEN** each platform's steps are stacked top to bottom under its platform name, and no text is cut off

### Requirement: Deep dive shows code per platform
When a capability's platform entries have code, the comparison SHALL show an "In code" row after the Note row: in each platform's cell, the language and the code in a monospace block. Code lines SHALL NOT wrap; a block wider than its cell SHALL scroll sideways inside itself, and SHALL NOT make the cell, the panel or the page wider.

#### Scenario: Code shown
- **WHEN** the reader opens "File loading" and both entries have code
- **THEN** an "In code" row shows the Snowflake SQL and the Databricks Python, each in its own column

#### Scenario: Long line on a phone
- **WHEN** the reader opens a capability with a 72-character code line at 390 px
- **THEN** the code block scrolls sideways and the page does not scroll sideways

### Requirement: New sections never break the layout
At 2560 × 1440, 1440 × 900, in a 760 × 600 iframe and at 390 × 844, with the longest content the content check allows, the deep dive SHALL show no text cut off, no overlap, and no sideways scrolling of the panel or the page.

#### Scenario: Busiest capability at every size
- **WHEN** a capability with an example, four key terms, and per platform five steps, three platform terms and 12-line code is opened at each size
- **THEN** nothing is cut off or overlapping, and only the code blocks scroll sideways
