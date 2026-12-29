# journey-graph Specification

## Purpose

Draws the user's journey as a directed acyclic graph (DAG) that grows as they answer. Each question leads, through the answers chosen, to the capabilities those answers unlock and then on to the next question. It is the main way the user explores the result.

## Requirements

### Requirement: Graph shows questions, capability sets and capabilities
The graph SHALL show question nodes, and capability nodes grouped inside capability set nodes. Each question node and the capability sets of its answers SHALL sit inside a stage box labelled with the question's stage, so that questions in the same stage share one box. Each of these SHALL look clearly different. Answers SHALL be drawn as labelled edges, not as nodes.

#### Scenario: Element types told apart
- **WHEN** the graph contains a question, a capability set holding a capability, and an answer edge
- **THEN** the question, the set and the capability each look different, and the answer appears as a labelled edge

#### Scenario: Two questions in one stage
- **WHEN** the user has answered both questions of the stage "Prepare it"
- **THEN** both question nodes and their capability sets sit inside one box labelled "Prepare it"

### Requirement: Current question appears in the graph
The question being asked SHALL appear as a question node marked as current. Once it is answered, it SHALL no longer be marked as current.

#### Scenario: Start of a journey
- **WHEN** the site loads
- **THEN** the graph shows one question node, for the first question, marked as current

#### Scenario: Question answered
- **WHEN** the user goes on from the current question
- **THEN** that question's node is no longer marked as current and the next question's node is marked as current

### Requirement: The stages ahead are shown after the current question
Until the journey is complete, every stage the reader has not reached yet, and that every journey reaches, SHALL be drawn after the current question as a slim, empty placeholder with a dashed outline and only the stage's name, in muted text, joined by a dotted line, in content order. These tiles SHALL take no clicks, SHALL NOT count when the view zooms to fit or follows the journey, and SHALL NOT appear in the stage overview. A stage's tile SHALL become that stage when the journey reaches it.

#### Scenario: First question
- **WHEN** the reader opens the site
- **THEN** the graph shows the first stage with its question, followed by dashed placeholders named for each later stage

#### Scenario: Journey complete
- **WHEN** the reader answers the last question
- **THEN** no stage placeholders remain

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

### Requirement: Capability nodes name a missing platform
A capability node SHALL NOT carry platform badges. When a capability has an entry for only one platform, its node SHALL say so in text, as "Snowflake only" or "Databricks only". When it has entries for both, the node SHALL show only the capability's name.

#### Scenario: One platform only
- **WHEN** a capability has a Databricks entry and no Snowflake entry
- **THEN** its node shows the capability's name and "Databricks only"

#### Scenario: Both platforms
- **WHEN** a capability has a Snowflake entry and a Databricks entry
- **THEN** its node shows only the capability's name, with no badge or platform mark

### Requirement: Graph grows live, left to right
When the user goes on from a question, the graph SHALL add the new nodes and edges straight away and lay the graph out left to right, keeping the newest nodes in the visible area. The visible area is the part of the canvas not covered by the deep dive.

#### Scenario: New nodes appear
- **WHEN** the user goes on from a question
- **THEN** the new sets, capabilities and question appear without a page reload, to the right of the nodes before them, and are visible on screen

### Requirement: Graph can be panned, zoomed and fitted
The user SHALL be able to pan and zoom the graph. Zoom out, zoom in and "Zoom to fit" controls SHALL sit together at the bottom-right edge of the graph canvas, with a readout of the current zoom level or "Stage overview". "Zoom to fit" SHALL fit the whole graph in the visible area. On a phone, where the diagram sits in a scrolling page, a one-finger swipe over it SHALL scroll the page, and two fingers SHALL pan and zoom the graph.

#### Scenario: Swipe past the diagram on a phone
- **WHEN** the user swipes up or down with one finger over the diagram on a phone
- **THEN** the page scrolls and the graph stays where it is

#### Scenario: Fit to view
- **WHEN** the user has zoomed into part of the graph and uses "Zoom to fit"
- **THEN** the whole graph is shown in the visible area

#### Scenario: Fit with the deep dive open
- **WHEN** the deep dive is open under the graph and the user uses "Zoom to fit"
- **THEN** the whole graph is shown in the band above the deep dive

#### Scenario: Zoom buttons
- **WHEN** the user uses the zoom in control
- **THEN** the graph zooms in about the centre of the visible area and the readout shows the new zoom level

### Requirement: Clicking an element does what its type says
Clicking an answered question node SHALL open it for re-answering. Clicking a capability node SHALL open its deep dive. Clicking a folded stage SHALL unfold it, and clicking the title of an open stage SHALL fold it. Clicking a capability set, an edge or the End node SHALL do nothing.

#### Scenario: Question node clicked
- **WHEN** the user clicks an answered question node
- **THEN** the question panel opens that question for re-answering

#### Scenario: Capability node clicked
- **WHEN** the user clicks a capability node
- **THEN** the deep-dive panel opens for that capability

#### Scenario: Set clicked
- **WHEN** the user clicks the background of a capability set, outside its capabilities
- **THEN** nothing happens

#### Scenario: Folded stage clicked
- **WHEN** the user clicks a folded stage
- **THEN** the stage unfolds and shows its questions, sets and capabilities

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

### Requirement: Earlier stages fold to fit the screen
When the open graph would not fit the visible area at a readable zoom, the graph SHALL fold earlier stages into single labelled boxes, oldest first, until it fits or only the stage of the current question is still open. A completed journey keeps its last stage open. The graph SHALL NOT fold the stage of a question being re-answered. Edges that enter or leave a folded stage SHALL connect to its box.

#### Scenario: Narrow canvas
- **WHEN** the user is on the Use it question in a 600 px high iframe after answering every earlier question
- **THEN** the earlier stages are folded into labelled boxes, and the Use it stage is open and readable

#### Scenario: Wide screen
- **WHEN** the open graph fits the visible area at a readable zoom
- **THEN** no stage is folded

### Requirement: The graph focuses on the capability in the deep dive
While a deep dive is open with the graph in a band above it, the graph SHALL show only the path to that capability within its stage: the stage's questions, the answer that brought the capability in, and the capability. The stage's other answers, sets and capabilities SHALL be hidden, and its box SHALL still give the stage's full capability count. Every other stage the journey has reached SHALL be folded, except the stage of the question being answered, which stays open. The stages ahead stay as placeholders. Focus SHALL NOT change the reader's own fold choices, and the graph SHALL leave focus when the deep dive closes.

#### Scenario: Focus on one of several capabilities
- **WHEN** the deep dive opens for "Orchestration" in a stage that also holds "Declarative pipelines"
- **THEN** the band shows that stage's question, its answer and "Orchestration" only, and the stage still says it holds 2 capabilities

#### Scenario: Focus ends
- **WHEN** the deep dive closes
- **THEN** every stage, answer and capability hidden or folded for focus shows again as it did before

#### Scenario: Folded stage clicked in the band
- **WHEN** the user clicks a stage folded for focus while the deep dive is open
- **THEN** the deep dive closes and the graph opens that stage and shows it

### Requirement: The reader can fold and unfold stages
A reader's choice to fold or unfold a stage SHALL take priority over automatic folding for that stage until the journey restarts. A folded stage SHALL show its title and how many capabilities it holds.

#### Scenario: Unfolded stage stays open
- **WHEN** the user unfolds a stage that was folded automatically and then answers another question
- **THEN** that stage stays open

#### Scenario: Folded stage label
- **WHEN** the stage "Keep it fresh" holding three capabilities is folded
- **THEN** its box shows "Keep it fresh" and that it holds 3 capabilities

### Requirement: Questions and answers are drawn as a square flow
A question SHALL be drawn as a navy square node with white text, and the current question as a white node with a dashed navy outline. An answer SHALL be drawn as a label on the line from its question to the capabilities it brings in. Lines SHALL run only horizontally and vertically.

#### Scenario: Current question
- **WHEN** a question is being asked
- **THEN** its node is white with a dashed navy outline, and every answered question's node is navy with white text

#### Scenario: Answer lines
- **WHEN** a question has two chosen answers
- **THEN** each answer's label sits on its own line from the question to its capabilities, and the lines run only horizontally and vertically

### Requirement: Capabilities and stages are drawn as square panels
A capability SHALL be drawn as a white square node with a navy bar down its left edge, and the capability whose deep dive is open as a navy node with white text. A folded stage SHALL be a pale box, like an open stage's region, showing the stage name with its capability count in words under it. An open stage SHALL be a pale region behind its elements, with no drawn border, headed by the stage name and its capability count.

#### Scenario: Deep dive open
- **WHEN** the user opens the deep dive for the warehouse
- **THEN** the warehouse node is navy with white text and every other capability node is white

#### Scenario: Folded stage
- **WHEN** the stage "Get it in" holding three capabilities is folded
- **THEN** its box shows "Get it in" with "3 capabilities" under it
