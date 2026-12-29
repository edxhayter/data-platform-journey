# Where it fits and In practice: drafts for review

Phase 4, task 2.1. For each capability: what goes in, what comes out, and one example sentence.

Limits: in and out at most 40 characters each; example at most 30 words, naming no platform or product.
The diagram reads: **in** → **capability** → **out**. Edit any line in place, or note a change under *Decision*.

## Get it in

### File loading

- **In:** Files in cloud storage (22)
- **Out:** Tables ready to query (21)
- **In practice:** A retailer's till files land in cloud storage every few minutes and load into a sales table as they arrive. (20 words)

*Decision:* pending

### Streaming ingestion

- **In:** Records sent from apps and devices (34)
- **Out:** Rows in tables as they arrive (29)
- **In practice:** A delivery firm's vans send their location every few seconds, so the control room map shows where each van is now. (21 words)

*Decision:* pending

### Managed connectors

- **In:** Business apps and databases (27)
- **Out:** Copies kept up to date in tables (32)
- **In practice:** Customer records copy from the sales team's CRM into the platform every hour, bringing across only the records that changed. (20 words)

*Decision:* pending

## Store it

### Catalog

- **In:** Tables, files, models and definitions (37)
- **Out:** One place to find and control them (34)
- **In practice:** An analyst searches for 'customer', finds the right table, and sees who owns it and where its data came from. (20 words)

*Decision:* pending

### Open table formats

- **In:** Tables stored in an open format (31)
- **Out:** Tables other tools can use too (30)
- **In practice:** A separate machine learning tool reads the data team's tables straight from cloud storage, with no copy to keep in step. (21 words)

*Decision:* pending

## Keep it fresh

### Declarative pipelines

- **In:** A query describing the table you want (37)
- **Out:** A table kept up to date for you (31)
- **In practice:** A daily sales summary is written once as a query, and the platform refreshes it as new orders arrive, with no schedule to maintain. (24 words)

*Decision:* pending

### Change tracking

- **In:** Rows added, changed or deleted (30)
- **Out:** Only those rows, for the next step (34)
- **In practice:** Of ten million customer rows, two hundred changed overnight, so the morning job processes those two hundred instead of the whole table. (22 words)

*Decision:* pending

### Orchestration

- **In:** Pipeline steps and their order (30)
- **Out:** Steps run in the right order (28)
- **In practice:** At two every morning new files load, the clean-up step runs after, and the sales dashboard refreshes only when both have finished. (22 words)

*Decision:* pending

## Prepare it

### Data quality rules

- **In:** Data that may have problems (27)
- **Out:** A record of failed checks and alerts (36)
- **In practice:** A check finds orders with no customer ID, and the data team gets an alert before the numbers reach the finance report. (22 words)

*Decision:* pending

### Python on the platform

- **In:** Python code from your team (26)
- **Out:** Results worked out next to the data (35)
- **In practice:** A Python sales forecast runs on the platform's compute against two years of orders, without downloading the data to a laptop. (21 words)

*Decision:* pending

### AI-assisted development

- **In:** A request in plain words (24)
- **Out:** SQL and Python, ready for review (32)
- **In practice:** An engineer asks the assistant why a query fails; it explains the error, suggests a fix and waits for approval before running it. (23 words)

*Decision:* pending

## Query and protect it

### Warehouse

- **In:** Queries from people and tools (29)
- **Out:** Results, with compute sized to demand (37)
- **In practice:** Fifty people open the sales dashboard at nine on Monday; the warehouse adds compute to keep up, then switches off when the queries stop. (24 words)

*Decision:* pending

### Time travel

- **In:** A table's recent history (24)
- **Out:** The table as it was, or restored (32)
- **In practice:** On Tuesday someone deletes last month's orders by mistake; the team looks at the table as it was on Monday and restores it. (23 words)

*Decision:* pending

### Efficient cloning

- **In:** A table, schema or database (27)
- **Out:** A test copy, without double storage (35)
- **In practice:** Before changing how revenue is worked out, an engineer clones the live tables and tests the change on real data, leaving the original untouched. (24 words)

*Decision:* pending

### Masking and row filters

- **In:** Sensitive columns and rows (26)
- **Out:** Each person sees only what they may (35)
- **In practice:** Everyone queries the same staff table, but only HR sees salaries, and each manager sees only the rows for their own team. (22 words)

*Decision:* pending

## Use it

### Dashboards

- **In:** Tables and business definitions (31)
- **Out:** Charts and reports for readers (30)
- **In practice:** Store managers open a weekly dashboard of sales against target, without writing a query or asking an analyst. (18 words)

*Decision:* pending

### Semantic layer

- **In:** Business definitions, written once (34)
- **Out:** The same answer in every tool (29)
- **In practice:** 'Active customer' is defined once, so the dashboard, the AI assistant and the monthly report all count the same customers. (20 words)

*Decision:* pending

### Natural-language questions

- **In:** A question in plain English (27)
- **Out:** An answer, table or chart, with SQL (35)
- **In practice:** A sales manager types 'which regions missed target last quarter?' and gets a chart back, without waiting for an analyst. (20 words)

*Decision:* pending

### Data apps

- **In:** Tables and their access rules (29)
- **Out:** A small app hosted next to the data (35)
- **In practice:** The finance team adjusts next quarter's forecast in a small form app, which saves the changes straight to a table. (20 words)

*Decision:* pending

### Operational database

- **In:** Orders, bookings and app records (32)
- **Out:** Fast saves, one record at a time (32)
- **In practice:** A booking website saves and updates thousands of reservations an hour in a Postgres database run on the same platform as its analytics. (23 words)

*Decision:* pending

### Data sharing

- **In:** Tables you choose to share (26)
- **Out:** Live, read-only access for others (33)
- **In practice:** A wholesaler gives each supplier live access to its own sales figures, so no one emails spreadsheets at the end of the month. (23 words)

*Decision:* pending

## Watch it

### Cost management

- **In:** Usage by team, project or workload (34)
- **Out:** Spend reports and budget warnings (33)
- **In practice:** The marketing team has a monthly budget, and its lead gets a warning when spending passes eighty percent. (18 words)

*Decision:* pending

### Pipeline monitoring

- **In:** Job runs, failures and timings (30)
- **Out:** Alerts when something goes wrong (32)
- **In practice:** The overnight load fails at three in the morning, and the on-call engineer gets a Slack message before anyone opens an empty report. (23 words)

*Decision:* pending
