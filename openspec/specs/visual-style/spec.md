# visual-style Specification

## Purpose
Sets the look every view shares: the owner's brand colours, typeface and square panels, readable contrast, visible focus and reduced motion, so the site looks like one designed piece in the blog iframe and on its own.

## Requirements

### Requirement: Pages use the brand look
Every view SHALL use the brand look: a pale blue-grey page ground, white panels with square corners and a soft shadow, navy text, and a dark bar down the left edge of the page. Panels, buttons, options, graph nodes and the deep dive SHALL have square corners.

#### Scenario: Square corners
- **WHEN** the site is open at 1440 px wide with the deep dive open
- **THEN** the question panel, answer options, buttons, graph canvas, graph nodes and deep dive all have square corners

#### Scenario: Ground and panels
- **WHEN** the site is open
- **THEN** the page ground is pale blue-grey, the question panel, graph canvas and deep dive are white panels on it, and a dark bar runs down the left edge

### Requirement: The brand typeface is served with the site
All text SHALL be set in the Lexend typeface. The font files and their SIL Open Font License SHALL be served from the site itself, and the site SHALL NOT request fonts from any other host.

#### Scenario: Font in use
- **WHEN** the site has loaded
- **THEN** the question, graph labels, list and deep dive are rendered in Lexend

#### Scenario: No third-party font requests
- **WHEN** the site loads
- **THEN** every font request goes to the site's own address, and the font's licence file is served alongside it

### Requirement: Headlines pick out the key phrase
The current question SHALL be shown as a large, light-weight headline. Where the content marks a key phrase, that phrase SHALL be set in a heavier weight.

#### Scenario: Question headline
- **WHEN** the question "Once it's running, what do you want to keep an eye on?" is current and "keep an eye on" is marked as its key phrase
- **THEN** the question is shown as a large light headline with "keep an eye on" in a heavier weight

#### Scenario: No key phrase
- **WHEN** the current question has no marked key phrase
- **THEN** the whole question is shown in the light weight

### Requirement: Primary actions are navy blocks
The main action in the question panel SHALL be a solid navy block with white text and a long thin arrow. Secondary actions SHALL be outlined. Snowflake blue and Databricks coral SHALL NOT be used for actions, selection or focus.

#### Scenario: Next button
- **WHEN** a question is shown
- **THEN** the Next control is a navy block with white text and a long arrow, and the Back control is outlined

### Requirement: Text and controls meet contrast rules
Text SHALL have a contrast ratio of at least 4.5:1 against its background, or 3:1 for text at least 24 px, or at least 18.66 px and bold. A control SHALL be identifiable by a cue with at least 3:1 contrast against what is next to it: its text, glyph, fill or boundary. Where a control draws a boundary to show that it is a control, that boundary SHALL have at least 3:1. A graph node SHALL be identifiable by a cue with at least 3:1 contrast against what is next to it, such as its navy bar, its fill or its label; it need not have a drawn border. Text that names a platform in its colour SHALL use a darker shade of that colour that meets these ratios.

#### Scenario: Platform name in colour
- **WHEN** the deep dive names Snowflake and Databricks in their colours
- **THEN** both names have at least 4.5:1 contrast against the panel

#### Scenario: Borderless graph tile
- **WHEN** a capability tile is drawn with no border on a pale stage region
- **THEN** its navy left bar and its label each have at least 3:1 contrast against the region and the tile

#### Scenario: Automated check
- **WHEN** the visual check runs at 1440 px, in a 760 × 600 iframe and at 390 px
- **THEN** it reports no text below the required contrast

### Requirement: Keyboard focus is always visible
Every control that can take keyboard focus SHALL show a visible focus indicator with at least 3:1 contrast against its surroundings.

#### Scenario: Tabbing through the page
- **WHEN** the user moves through the page with the Tab key
- **THEN** each focused control shows a visible indicator, including answer options, Next, the view switch, zoom controls, graph elements and deep-dive links

### Requirement: Reduced motion is respected
When the reader's system asks for reduced motion, the site SHALL move straight to each new state without movement. A short opacity fade, with no change of position or size, MAY be used where a panel appears or goes.

#### Scenario: Reduced motion
- **WHEN** reduced motion is requested and the user goes on from a question
- **THEN** the graph shows its new layout and view without animating

#### Scenario: Deep dive under reduced motion
- **WHEN** reduced motion is requested and the reader opens or closes a capability's deep dive
- **THEN** the panel fades in or out in place, without growing, shrinking or moving
