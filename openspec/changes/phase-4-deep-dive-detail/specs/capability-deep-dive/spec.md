# Spec Delta

## ADDED Requirements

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
