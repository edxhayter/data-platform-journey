# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Open full screen from an iframe`
- TO: `### Requirement: Open in new tab from an iframe`
- FROM: `### Requirement: The journey carries across to full screen`
- TO: `### Requirement: The journey carries across to a new tab`

## MODIFIED Requirements

### Requirement: Open in new tab from an iframe
When the site is shown inside an iframe, it SHALL show an "Open in new tab" link that opens the site in a new browser tab. When the site is not in an iframe, the link SHALL NOT be shown.

#### Scenario: Inside an iframe
- **WHEN** the site is shown inside an iframe
- **THEN** an "Open in new tab" link is shown, and it opens the site in a new tab

#### Scenario: Not in an iframe
- **WHEN** the site is opened directly
- **THEN** no "Open in new tab" link is shown

### Requirement: The journey carries across to a new tab
The "Open in new tab" link SHALL carry the reader's answers, so the new tab opens with the same journey. When the site loads with answers in its address, it SHALL restore them, ignoring any that do not match the current content.

#### Scenario: Journey carried across
- **WHEN** the user has answered four questions in the iframe and opens the new tab
- **THEN** the new tab shows the same four answers and the same graph

#### Scenario: Out-of-date link
- **WHEN** the site loads with an address that names a question or answer the content no longer has
- **THEN** the site keeps the valid answers before it, drops the rest, and continues the journey from there

## ADDED Requirements

### Requirement: Footer states the date and independence
A footer below the graph SHALL say that the features are as of end of 2026, and that the guide is independent and not affiliated with or endorsed by Snowflake or Databricks. The footer SHALL be shown both inside an iframe and on the standalone page. The site SHALL NOT name the owner's employer.

#### Scenario: Inside an iframe
- **WHEN** the site is shown in a 760 × 600 iframe
- **THEN** the footer is visible without scrolling the host page, and the page still fits the frame

#### Scenario: Footer text
- **WHEN** the site is open
- **THEN** the footer reads that features are as of end of 2026 and that the guide is not affiliated with or endorsed by Snowflake or Databricks

### Requirement: Standalone page frame
When the site is opened directly, not in an iframe, the page SHALL also show a one-sentence introduction to what the tool does. Inside an iframe it SHALL NOT be shown. The page SHALL NOT have a byline. The note on how the tool works, where its facts come from and the trademark notice SHALL be in an "About and sources" dialog, opened from a link in the footer, so the page does not need to scroll.

#### Scenario: Opened directly
- **WHEN** the site is opened directly
- **THEN** the introduction is shown above the tool, with no byline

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
