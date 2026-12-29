# Spec Delta

## MODIFIED Requirements

### Requirement: Each platform has one reserved colour
Snowflake SHALL be shown in blue and Databricks in coral. These two colours SHALL be used only to identify their platform: as platform names, and as a faint tint of the colour behind that platform's column (or, when the comparison stacks, behind that platform's cells) in the deep dive. They SHALL NOT be used for stages, actions, selection, progress or decoration.

#### Scenario: Deep dive columns
- **WHEN** the deep dive is open on a screen wider than 480 px
- **THEN** the Snowflake column sits on a faint blue tint and the Databricks column on a faint coral tint, with white between them, and each heading names its platform in its colour

#### Scenario: Stacked comparison
- **WHEN** the deep dive is open at 390 px
- **THEN** each Snowflake cell sits on the faint blue tint and each Databricks cell on the faint coral tint, each starting with its platform's name

#### Scenario: Colours kept for platforms
- **WHEN** the site is open on any view
- **THEN** no stage, button, selected element or progress mark uses the Snowflake blue or the Databricks coral
