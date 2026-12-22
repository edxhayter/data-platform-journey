## MODIFIED Requirements

### Requirement: Graph shows questions, capability sets and capabilities
The graph SHALL show question nodes, and capability nodes grouped inside capability set nodes. Each question node and the capability sets of its answers SHALL sit inside a stage box labelled with the question's stage, so that questions in the same stage share one box. Each of these SHALL look clearly different. Answers SHALL be drawn as labelled edges, not as nodes.

#### Scenario: Element types told apart
- **WHEN** the graph contains a question, a capability set holding a capability, and an answer edge
- **THEN** the question, the set and the capability each look different, and the answer appears as a labelled edge

#### Scenario: Two questions in one stage
- **WHEN** the user has answered both questions of the stage "Prepare it"
- **THEN** both question nodes and their capability sets sit inside one box labelled "Prepare it"

### Requirement: Graph grows live, left to right
When the user goes on from a question, the graph SHALL add the new nodes and edges straight away and lay the graph out left to right, keeping the newest nodes in the visible area. The visible area is the part of the canvas not covered by the deep dive.

#### Scenario: New nodes appear
- **WHEN** the user goes on from a question
- **THEN** the new sets, capabilities and question appear without a page reload, to the right of the nodes before them, and are visible on screen

### Requirement: Graph can be panned, zoomed and fitted
The user SHALL be able to pan and zoom the graph, and SHALL have a control that fits the whole graph in the visible area.

#### Scenario: Fit to view
- **WHEN** the user has zoomed into part of the graph and uses the fit-to-view control
- **THEN** the whole graph is shown in the visible area

#### Scenario: Fit with the deep dive open
- **WHEN** the deep dive is open beside the graph and the user uses the fit-to-view control
- **THEN** the whole graph is shown in the part of the canvas the deep dive does not cover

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

## ADDED Requirements

### Requirement: Zoomed out, the graph collapses into a stage overview
When the user zooms out so far that node text would be too small to read, the graph SHALL collapse into a stage overview, with every stage as one box showing its title and capability count. Zooming back in past a higher threshold, or clicking a box, SHALL open the stages again. Both switches SHALL keep the reader's place. Answering, re-answering, or folding or unfolding a stage SHALL leave the overview.

#### Scenario: Zooming out
- **WHEN** the user zooms out with the mouse wheel or a pinch past the readable threshold
- **THEN** every stage becomes one labelled box, no questions or capabilities are drawn, and the box text can be read

#### Scenario: Zooming back in
- **WHEN** the user zooms in on the overview past the higher threshold
- **THEN** the stages open again and their questions and capabilities are drawn

#### Scenario: Clicking a box
- **WHEN** the user clicks a stage box in the overview
- **THEN** the stages open and that stage is fitted to the view

#### Scenario: Busiest journey fitted
- **WHEN** the user uses "Fit to view" on a journey that would not be readable when fitted
- **THEN** the graph shows the stage overview, fitted to the view

### Requirement: Earlier stages fold to fit the screen
When the open graph would not fit the visible area at a readable zoom, the graph SHALL fold earlier stages into single labelled boxes, oldest first, until it fits or only the stage of the current question is still open. A completed journey keeps its last stage open. The graph SHALL NOT fold the stage of a question being re-answered. Edges that enter or leave a folded stage SHALL connect to its box.

#### Scenario: Narrow canvas
- **WHEN** the user is on the Use it question in a 600 px high iframe after answering every earlier question
- **THEN** the earlier stages are folded into labelled boxes, and the Use it stage is open and readable

#### Scenario: Wide screen
- **WHEN** the open graph fits the visible area at a readable zoom
- **THEN** no stage is folded

### Requirement: The reader can fold and unfold stages
A reader's choice to fold or unfold a stage SHALL take priority over automatic folding for that stage until the journey restarts. A folded stage SHALL show its title and how many capabilities it holds.

#### Scenario: Unfolded stage stays open
- **WHEN** the user unfolds a stage that was folded automatically and then answers another question
- **THEN** that stage stays open

#### Scenario: Folded stage label
- **WHEN** the stage "Keep it fresh" holding three capabilities is folded
- **THEN** its box shows "Keep it fresh" and that it holds 3 capabilities
