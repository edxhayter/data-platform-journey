# site-layout Specification

## Purpose

Arranges the page for wide screens, phones and a fixed-height blog iframe, and lets a reader in an iframe continue their journey at full size.

## Requirements

### Requirement: Page fits a fixed-height iframe
Inside an iframe of at least 600 px height, the page SHALL fit the frame's height, so that the host page does not scroll because of it. Content taller than the space SHALL scroll inside its own panel.

#### Scenario: 600 px iframe
- **WHEN** the site is shown in an iframe 600 px high and the user completes the busiest journey and opens a deep dive
- **THEN** the page is no taller than the frame, and the deep dive scrolls inside its panel

### Requirement: Open full screen from an iframe
When the site is shown inside an iframe, it SHALL show an "Open full screen" link that opens the site in a new browser tab. When the site is not in an iframe, the link SHALL NOT be shown.

#### Scenario: Inside an iframe
- **WHEN** the site is shown inside an iframe
- **THEN** an "Open full screen" link is shown, and it opens the site in a new tab

#### Scenario: Not in an iframe
- **WHEN** the site is opened directly
- **THEN** no "Open full screen" link is shown

### Requirement: The journey carries across to full screen
The "Open full screen" link SHALL carry the reader's answers, so the new tab opens with the same journey. When the site loads with answers in its address, it SHALL restore them, ignoring any that do not match the current content.

#### Scenario: Journey carried across
- **WHEN** the user has answered four questions in the iframe and opens full screen
- **THEN** the new tab shows the same four answers and the same graph

#### Scenario: Out-of-date link
- **WHEN** the site loads with an address that names a question or answer the content no longer has
- **THEN** the site keeps the valid answers before it, drops the rest, and continues the journey from there

### Requirement: Phone layout
On a screen narrower than 700 px, the page SHALL stack the question panel above the active view, SHALL show the list view first, and SHALL NOT need sideways scrolling.

#### Scenario: Phone width
- **WHEN** the site is opened on a screen 390 px wide
- **THEN** the question panel is above the list view, and nothing on the page is wider than the screen
