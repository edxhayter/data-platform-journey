# platform-identity Specification

## Purpose
Decides how Snowflake and Databricks are told apart on the site: each has one reserved colour, is always named in text, may show its official logo only once permission is confirmed, and is covered by a trademark notice.

## Requirements

### Requirement: Each platform has one reserved colour
Snowflake SHALL be shown in blue and Databricks in coral. These two colours SHALL be used only to identify their platform, as column headings, underlines and platform names, and SHALL NOT be used for stages, actions, selection, progress or decoration.

#### Scenario: Deep dive columns
- **WHEN** the deep dive is open
- **THEN** the Snowflake column heading has a blue underline and the Databricks column heading has a coral underline

#### Scenario: Colours kept for platforms
- **WHEN** the site is open on any view
- **THEN** no stage, button, selected element or progress mark uses the Snowflake blue or the Databricks coral

### Requirement: A platform is never shown by colour alone
Wherever a platform colour appears, the platform's name SHALL appear with it in text.

#### Scenario: Column heading
- **WHEN** the deep dive shows the platform columns
- **THEN** each column heading reads "Snowflake" or "Databricks" as well as carrying its colour

### Requirement: Official logos stay off until permission is confirmed
The site SHALL have one setting that shows the official Snowflake and Databricks logos beside the platform names in the deep dive. The setting SHALL be off by default, and the logo files SHALL NOT be part of the site while it is off.

#### Scenario: Default build
- **WHEN** the site is built with the default settings
- **THEN** no Snowflake or Databricks logo image is shown or served

#### Scenario: Setting turned on
- **WHEN** the logo setting is on and the logo files are present
- **THEN** each deep-dive column heading shows its platform's logo beside the platform name

### Requirement: Trademark notice
The standalone page SHALL state that Snowflake is a trademark of Snowflake Inc. and that Databricks is a trademark of Databricks, Inc.

#### Scenario: Standalone page
- **WHEN** the site is opened directly, not in an iframe
- **THEN** the page shows the trademark notice for both platforms
