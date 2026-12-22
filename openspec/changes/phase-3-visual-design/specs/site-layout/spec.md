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
When the site is opened directly, not in an iframe, the page SHALL also show a short introduction to what the tool does, a byline, a note on how the tool works and where its facts come from, and the trademark notice. Inside an iframe these SHALL NOT be shown.

#### Scenario: Opened directly
- **WHEN** the site is opened directly
- **THEN** the introduction, byline, how-it-works and sources note, and trademark notice are shown, as well as the tool

#### Scenario: Inside an iframe
- **WHEN** the site is shown inside an iframe
- **THEN** none of the introduction, byline, sources note or trademark notice is shown

### Requirement: Link previews show the cover image
The page SHALL give a title, a one-line description and the cover image for link previews, so a shared link shows the cover image, title and description.

#### Scenario: Link shared
- **WHEN** the page's preview details are read
- **THEN** they give the title "Data Platform Journey", the description, and the 780 × 440 cover image
