# site-layout Specification

## Purpose

Arranges the page for wide screens, phones and a fixed-height blog iframe, and lets a reader in an iframe continue their journey at full size.

## Requirements

### Requirement: Page fits a fixed-height iframe
Inside an iframe of at least 600 px height, the page SHALL fit the frame's height, so that the host page does not scroll because of it. Content taller than the space SHALL scroll inside its own panel.

#### Scenario: 600 px iframe
- **WHEN** the site is shown in an iframe 600 px high and the user completes the busiest journey and opens a deep dive
- **THEN** the page is no taller than the frame, and the deep dive scrolls inside its panel

### Requirement: Open in new tab from an iframe
When the site is shown inside an iframe, it SHALL show an "Open in new tab" link that opens the site in a new browser tab. When the site is not in an iframe, the link SHALL NOT be shown.

#### Scenario: Inside an iframe
- **WHEN** the site is shown inside an iframe
- **THEN** an "Open in new tab" link is shown, and it opens the site in a new tab

#### Scenario: Not in an iframe
- **WHEN** the site is opened directly
- **THEN** no "Open in new tab" link is shown

### Requirement: The journey carries across to a new tab
The "Open in new tab" link SHALL carry the reader's answers, so the new tab opens with the same journey. The page's own address SHALL carry the reader's answers too, updated as they answer, so a reload or a copied link keeps the journey; after Start over the address SHALL carry no answers. When the site loads with answers in its address, it SHALL restore them, ignoring any that do not match the current content.

#### Scenario: Reload keeps the journey
- **WHEN** the user has answered two questions on the standalone page and reloads it
- **THEN** the page shows the same two answers

#### Scenario: Journey carried across
- **WHEN** the user has answered four questions in the iframe and opens the new tab
- **THEN** the new tab shows the same four answers and the same graph

#### Scenario: Out-of-date link
- **WHEN** the site loads with an address that names a question or answer the content no longer has
- **THEN** the site keeps the valid answers before it, drops the rest, and continues the journey from there

### Requirement: Phone layout
On a screen narrower than 700 px, the page SHALL stack the question panel above the active view, SHALL show the list view first, and SHALL NOT need sideways scrolling.

#### Scenario: Phone width
- **WHEN** the site is opened on a screen 390 px wide
- **THEN** the question panel is above the list view, and nothing on the page is wider than the screen

### Requirement: Footer states the date and independence
A footer below the graph SHALL say that the features are as of end of 2026, and that the guide is independent and not affiliated with or endorsed by Snowflake or Databricks. The footer SHALL be shown both inside an iframe and on the standalone page. The site SHALL NOT name the owner's employer.

#### Scenario: Inside an iframe
- **WHEN** the site is shown in a 760 × 600 iframe
- **THEN** the footer is visible without scrolling the host page, and the page still fits the frame

#### Scenario: Footer text
- **WHEN** the site is open
- **THEN** the footer reads that features are as of end of 2026 and that the guide is not affiliated with or endorsed by Snowflake or Databricks

### Requirement: Standalone page frame
When the site is opened directly, not in an iframe, the page SHALL also show a one-sentence introduction to what the tool does until the first question is answered; once a question is answered it SHALL be hidden, and Start over SHALL show it again. Inside an iframe it SHALL NOT be shown. The page SHALL NOT have a byline. The note on how the tool works, where its facts come from and the trademark notice SHALL be in an "About and sources" dialog, opened from a link in the footer, so the page does not need to scroll.

#### Scenario: Opened directly
- **WHEN** the site is opened directly
- **THEN** the introduction is shown above the tool, with no byline

#### Scenario: Journey started
- **WHEN** the user answers the first question on the page opened directly
- **THEN** the introduction is hidden, and it shows again after Start over

#### Scenario: Inside an iframe
- **WHEN** the site is shown inside an iframe
- **THEN** the introduction is not shown

#### Scenario: No page scroll
- **WHEN** the site is opened directly in a window 1280 px wide and 800 px high
- **THEN** the page fits the window without a scroll bar

#### Scenario: About and sources
- **WHEN** a reader chooses "About and sources" in the footer
- **THEN** a dialog shows how the tool works, where its facts come from and the trademark notice, and closes with its close button or Escape

### Requirement: Link previews show the cover image
The page SHALL give a title, a one-line description and the cover image for link previews, so a shared link shows the cover image, title and description.

#### Scenario: Link shared
- **WHEN** the page's preview details are read
- **THEN** they give the title "Data Platform Journey", the description, and the 780 × 440 cover image

### Requirement: A short tour shows how to use the site
On a reader's first visit the site SHALL open a "How to use this guide" dialog. The dialog SHALL have three steps: answer a question, click a capability to compare the platforms, and change an answer or zoom out. Each step SHALL show a short looping demonstration captured from the site, with a one-line caption. The dialog SHALL offer Back, Next and "Skip tour", and SHALL not open on its own again once closed.

#### Scenario: First visit
- **WHEN** a reader opens the site for the first time
- **THEN** the tour opens at step 1 of 3, with focus inside the dialog

#### Scenario: Skip
- **WHEN** the reader chooses "Skip tour"
- **THEN** the tour closes, focus returns to the question, and the tour does not open again on reload

#### Scenario: Reopen
- **WHEN** the reader chooses "How to use" in the footer
- **THEN** the tour opens at step 1

#### Scenario: Reduced motion
- **WHEN** the reader prefers reduced motion
- **THEN** each step shows one still frame
