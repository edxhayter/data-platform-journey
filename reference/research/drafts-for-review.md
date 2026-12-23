# Deep-dive drafts for review

Every capability's text as it appears in the deep dive, grouped by the first question that unlocks it. Generated from `content/capabilities.json` by `npm run drafts`: edit the JSON (or mark up this file and copy the changes across), then run it again.

Limits: summary 60 words, platform write-up 40, note 30. The numbers in brackets are the current word counts.

## How does your data arrive?

### 1. File loading

**Summary** (48/60)

Files (JSON, text files) land in cloud storage (AWS S3, Google Cloud Storage etc.). File loading picks each new file up and loads it into a table shortly after it arrives. Both platforms also keep track of what they've already loaded, so the same file isn't loaded twice.

**Snowflake: Snowpipe** (40/40)

Snowpipe starts a load from a storage event (like an AWS S3 notification that a file has arrived) or an API call, using compute Snowflake manages. It skips files already loaded. With schema evolution on, it adds new columns automatically.

*Note* (19/30)

Files land first in a stage: storage Snowflake manages, or your own cloud bucket connected through a storage integration.

Links: [Snowpipe](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro)

**Databricks: Auto Loader** (39/40)

Auto Loader finds new files by listing the folder or by file notifications. A checkpoint records each file, so files load exactly once and failed runs resume. It adapts to schema changes and keeps ('rescues') data that doesn't fit.

*Note* (22/30)

Files land first in a Unity Catalog volume: storage the catalog manages, or an existing cloud path registered as an external location.

Links: [Auto Loader](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/)

---

### 2. Streaming ingestion

**Summary** (58/60)

Some pipelines have data 'pushed' from a system one record at a time (clicks in an app, readings from a sensor), ready for real-time analysis. Streaming ingestion lets apps and devices send those records straight into tables, with no files in between. Both platforms can also take in data already flowing through Kafka (a widely used streaming system).

**Snowflake: Snowpipe Streaming** (25/40)

Snowpipe Streaming writes rows straight into Snowflake tables or Snowflake-managed Iceberg tables. Apps send data through SDKs (Java, Python, Node.js, C++) or a REST API.

Links: [Snowpipe Streaming](https://docs.snowflake.com/en/user-guide/snowpipe-streaming/data-load-snowpipe-streaming-overview)

**Databricks: Zerobus Ingest** (32/40)

Zerobus Ingest writes records straight into Unity Catalog Delta tables. Producers send data through SDKs, a REST API, OpenTelemetry or MQTT, so many existing app and device protocols work as they are.

Links: [Zerobus Ingest](https://docs.databricks.com/aws/en/ingestion/zerobus-overview)

---

### 3. Managed connectors

**Summary** (47/60)

Ready-made connectors copy data from business apps (Salesforce, Workday) and databases (PostgreSQL, SQL Server) into the platform, with no custom code. After the first full copy, they bring across only what has changed. If the connector you need doesn't exist, both platforms let you build your own.

**Snowflake: Snowflake Openflow** (32/40)

Snowflake Openflow moves data in batches or as a stream, from databases, business apps, file stores (SharePoint, Google Drive) and streams. It can run in your own cloud account or inside Snowflake.

Links: [Snowflake Openflow](https://docs.snowflake.com/en/user-guide/data-integration/openflow/about)

**Databricks: Lakeflow Connect** (29/40)

Lakeflow Connect connectors create ingestion pipelines that run on serverless compute and are governed by Unity Catalog. Connectors cover business apps, databases, file stores and Kafka, plus community-built ones.

Links: [Lakeflow Connect](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/)

---

## Will other tools need to read the same tables?

### 4. Catalog

**Summary** (41/60)

The catalog is the platform's record of every table, file, model and definition: what exists, who can use it and where it came from (its lineage). Access rules are set once in the catalog and applied wherever the data is queried.

**Snowflake: Snowflake Horizon Catalog** (31/40)

Snowflake Horizon Catalog is built in, and is used to find, describe and govern data inside and outside Snowflake. Masking and row access rules are enforced by the query engine itself.

*Note* (11/30)

Horizon's Iceberg catalog is built on Apache Polaris, an open-source project.

Links: [Snowflake Horizon Catalog](https://docs.snowflake.com/en/user-guide/snowflake-horizon)

**Databricks: Unity Catalog** (23/40)

Unity Catalog is one governance layer for data and AI. It covers access control (including row and column filters), lineage, auditing and discovery.

*Note* (13/30)

Unity Catalog also exists as an open-source project, separate from the Databricks service.

Links: [Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)

---

### 5. Open table formats

**Summary** (45/60)

Data can be stored in an open table format (Apache Iceberg or Delta Lake), so other tools can use the same tables without copying them. The catalog is what makes this work: it tells those tools where the tables are and who may use them.

**Snowflake: Apache Iceberg tables** (30/40)

Snowflake supports Apache Iceberg tables, managed by Snowflake or by another catalog. Other engines (Spark, Trino, DuckDB and more) can read and write the Snowflake-managed ones through Horizon's Iceberg catalog.

*Note* (10/30)

Snowflake can read Delta Lake tables, but not write them.

Links: [Apache Iceberg tables](https://docs.snowflake.com/en/user-guide/tables-iceberg)

**Databricks: Delta Lake, UniForm, Managed Iceberg tables** (28/40)

Databricks supports Delta Lake tables (which Iceberg tools can read through UniForm) and managed Iceberg tables, which other engines can read and write through Unity Catalog's Iceberg catalog.

*Note* (20/30)

Databricks can read Iceberg tables from other catalogs (such as AWS Glue or Snowflake Horizon), but not write to them.

Links: [Iceberg on Databricks](https://docs.databricks.com/aws/en/iceberg/) · [Iceberg reads of Delta tables](https://docs.databricks.com/aws/en/delta/iceberg-reads)

---

## How should your tables stay up to date?

### 6. Declarative pipelines

**Summary** (43/60)

You describe the table you want (as a query) and the platform keeps it up to date. There's no schedule to write and no update steps to code. Where it can, the platform processes only the data that changed rather than rebuilding everything.

**Snowflake: Dynamic Tables** (34/40)

A dynamic table stores the result of a query. You set a 'target lag' (how out of date it may get) and Snowflake decides when to refresh, working out which tables depend on which.

Links: [Dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables/overview)

**Databricks: Lakeflow pipelines** (28/40)

Lakeflow pipelines build and update tables you describe in SQL or Python, for batch and streaming data. Streaming tables in particular are suited to data that keeps arriving.

Links: [Lakeflow pipelines](https://docs.databricks.com/aws/en/ldp/)

---

### 7. Change tracking

**Summary** (27/60)

Change tracking keeps a record of which rows were added, changed or deleted, so the next step processes only those rows instead of the whole table again.

**Snowflake: Streams** (35/40)

A stream records the inserts, updates and deletes made to a table since you last processed it. It holds no data of its own, only a bookmark that moves on once you use the changes.

Links: [Streams](https://docs.snowflake.com/en/user-guide/streams-intro)

**Databricks: Delta change data feed** (38/40)

Change data feed labels each changed row as an insert, update or delete, so later steps read only what changed. In Lakeflow pipelines, AUTO CDC applies incoming changes to a table, overwriting old values or keeping their history.

Links: [Change data feed](https://docs.databricks.com/aws/en/tables/features/change-data-feed) · [AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)

---

### 8. Orchestration

**Summary** (45/60)

Orchestration runs the steps of a pipeline in the right order: on a schedule, after another step finishes, or when something happens (like new data arriving). Steps can run one after another or side by side, forming a graph (the same idea as this diagram).

**Snowflake: Tasks** (39/40)

A task runs SQL or a stored procedure (including Python) on a schedule, and task graphs chain tasks together. For data arriving, a triggered task might run when a stream has new data, and skip when nothing has changed.

Links: [Tasks](https://docs.snowflake.com/en/user-guide/tasks-intro)

**Databricks: Lakeflow Jobs** (36/40)

Lakeflow Jobs run tasks (notebooks, pipelines, Python scripts, dbt and more) that can depend on each other and branch. A job starts on a schedule, when files arrive, when source tables update, continuously or by hand.

Links: [Lakeflow Jobs](https://docs.databricks.com/aws/en/jobs/)

---

## What matters when you prepare the data?

### 9. Data quality rules

**Summary** (48/60)

Data quality rules check for problems (blank IDs, duplicates, values out of range) and record or alert when a check fails. The platforms differ in when the check runs (after the data lands, or as a pipeline writes it) and in what can happen to a bad row.

**Snowflake: Data metric functions** (38/40)

Data metric functions measure things like blank values; expectations turn a measure into a pass or fail with alerts. Checks run after data lands and can trigger a violation action (such as a task that quarantines bad data).

Links: [Data quality checks](https://docs.snowflake.com/en/user-guide/data-quality-intro)

**Databricks: Pipeline expectations** (36/40)

Expectations are rules inside a Lakeflow pipeline. For each rule you choose what happens to a bad row: keep and count it, drop it, or stop the update. Data quality monitoring separately measures freshness and completeness.

Links: [Expectations](https://docs.databricks.com/aws/en/ldp/expectations) · [Data quality monitoring](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring)

---

### 10. Python on the platform

**Summary** (57/60)

Write Python as well as SQL, and run it on the platform's compute (next to the data) instead of pulling data down to a laptop or moving the data back and forth with a cloud provider. Both platforms offer a DataFrame style (tables you transform in code) and a pandas-style option for people who already know pandas.

**Snowflake: Snowpark** (25/40)

Snowpark turns Python DataFrame code into work that runs inside Snowflake, and custom functions and stored procedures run there too. Snowflake also has pandas support.

Links: [Snowpark](https://docs.snowflake.com/en/developer-guide/snowpark/index)

**Databricks: PySpark** (30/40)

PySpark is Python's interface to Spark, which Databricks is built on, so DataFrames are processed across many machines. The pandas API on Spark runs pandas-style code at the same scale.

Links: [PySpark on Databricks](https://docs.databricks.com/aws/en/pyspark/)

---

## Is your team allowed to use AI tools on your data?

### 11. AI-assisted development

**Summary** (49/60)

Both platforms offer AI assistance that writes, explains and fixes SQL and Python alongside your team, and can carry out several steps on its own. It works within the user's existing permissions, only reaching data and assets they can already reach, and can ask for approval before it acts.

**Snowflake: Snowflake CoCo** (23/40)

Snowflake CoCo works in Snowsight, in a desktop app and in a command-line tool that can work with your own files and git.

Links: [Snowflake CoCo](https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code)

**Databricks: Genie Code** (23/40)

Genie Code works inside notebooks, the SQL editor, the pipelines editor, dashboards and MLflow. It uses the catalog's metadata and lineage for context.

Links: [Genie Code](https://docs.databricks.com/aws/en/genie-code/)

---

## Which safety nets do you want?

### 12. Warehouse

**Summary** (56/60)

A warehouse is the compute that runs queries, dashboards and reports. It's separate from where the data is stored, so it can scale separately from storage. It switches itself off when idle and back on when a query arrives. When many people query at once it adds compute side by side, which can help fight bottlenecks.

**Snowflake: Virtual warehouses, Adaptive warehouses** (33/40)

Virtual warehouses come in T-shirt sizes (X-Small to 6X-Large) and can be resized at any time, even while running. Multi-cluster warehouses add clusters of the same size when many users query at once.

*Note* (25/30)

Adaptive warehouses size and scale each query for you, so there's no size or cluster count to choose. You can still cap performance and spend.

Links: [Virtual warehouses](https://docs.snowflake.com/en/user-guide/warehouses-overview) · [Adaptive warehouses](https://docs.snowflake.com/en/user-guide/warehouses-adaptive)

**Databricks: SQL warehouses** (32/40)

SQL warehouses come in three types: serverless (runs in Databricks' account, and the type Databricks recommends), or pro and classic (run in your own cloud account). Sizes run from 2X-Small to 5X-Large.

*Note* (22/30)

Serverless SQL warehouses size and scale for you. Serverless compute also runs notebooks, jobs and pipelines, with no clusters to set up.

Links: [SQL warehouses](https://docs.databricks.com/aws/en/compute/sql-warehouse/) · [Serverless compute](https://docs.databricks.com/aws/en/compute/serverless/)

---

### 13. Time travel

**Summary** (45/60)

Deleted the wrong rows on Tuesday? Time travel lets you look at a table as it was on Monday, or roll it back. A dropped table can be brought back within a recovery window too. It's a safety net for mistakes, not a long-term backup.

**Snowflake: Time Travel, Fail-safe** (40/40)

Time Travel queries data as it was at a set time, or just before a given statement ran. UNDROP brings back a dropped table, schema or whole database. The default window is 1 day (up to 90 on Enterprise edition).

*Note* (27/30)

Fail-safe keeps a further 7 days of data after Time Travel ends. You can't query it; only Snowflake Support can recover from it, on a best-effort basis.

Links: [Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel) · [Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe)

**Databricks: Table history, RESTORE, UNDROP** (33/40)

Every change creates a new table version, and you can query any version by number or time. RESTORE rolls a table back, and UNDROP recovers a dropped table, materialized view or streaming table.

*Note* (25/30)

By default, time travel and UNDROP cover the past 7 days, and table history is kept for 30 days. Table settings can extend time travel.

Links: [Table history](https://docs.databricks.com/aws/en/tables/history) · [UNDROP TABLE](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-undrop-table)

---

### 14. Efficient cloning

**Summary** (47/60)

Efficient cloning makes a copy of real data to test changes on, without touching the original or storing the data twice. Only the changes you make to the copy take up new space. A copy can also be taken as the data was at an earlier point.

**Snowflake: Zero-copy cloning** (27/40)

Zero-copy cloning copies a table, schema or whole database (including everything inside it). The clone shares the original's storage, and only changes made afterwards are stored separately.

Links: [Cloning](https://docs.snowflake.com/en/user-guide/object-clone)

**Databricks: Shallow clone** (34/40)

A shallow clone copies a table's metadata and points at the original data files, so it's quick to make. Clones are made table by table and can be taken as of an earlier version.

Links: [Clone a table](https://docs.databricks.com/aws/en/tables/operations/clone)

---

## Is there data that not everyone should see?

### 15. Masking and row filters

**Summary** (43/60)

Hide sensitive values (emails, salaries) or whole rows from people who shouldn't see them. The stored data doesn't change; what each person sees depends on who they are. Rules are written once, live in the catalog and apply whenever the data is queried.

**Snowflake: Masking policies, Row access policies, Tag-based masking** (36/40)

A masking policy is written once and attached to any number of columns; a row access policy decides which rows each user sees. With tag-based masking, tagging a column (say 'PII') applies the matching policy automatically.

Links: [Column-level security](https://docs.snowflake.com/en/user-guide/security-column-intro) · [Row access policies](https://docs.snowflake.com/en/user-guide/security-row-intro)

**Databricks: Row filters and column masks, ABAC policies** (36/40)

Row filters and column masks attach to a table and decide what each user sees. ABAC policies (rules based on tags) attach once to a whole catalog or schema, so new tagged tables are covered automatically.

Links: [Row filters and column masks](https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks) · [ABAC policies](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/)

---

## What will people do with the data?

### 16. Dashboards

**Summary** (37/60)

Charts and reports built on the platform's data, for people who read the numbers rather than write the queries. Most organizations also connect a separate BI tool (Tableau, Power BI and others), and both platforms support that.

**Snowflake: Streamlit in Snowflake** (14/40)

Streamlit in Snowflake apps are the way to build charts and reports inside Snowflake.

Links: [Streamlit in Snowflake](https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit)

**Databricks: AI/BI dashboards** (19/40)

AI/BI dashboards are built into Databricks, with AI-assisted building, and can be shared across the account, scheduled or embedded.

Links: [AI/BI dashboards](https://docs.databricks.com/aws/en/dashboards/)

---

### 17. Semantic layer

**Summary** (51/60)

Business definitions (what counts as 'revenue' or an 'active customer') are written once and reused everywhere, so dashboards, AI assistants and reports give the same answer. The definitions live in the catalog alongside the tables, and both platforms take part in Apache Ossie, an open standard for sharing them between tools.

**Snowflake: Semantic views** (28/40)

A semantic view stores metrics, dimensions and the relationships between tables. One definition feeds both AI and BI: Snowflake CoWork and Cortex Analyst write their SQL from it.

Links: [Semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)

**Databricks: Unity Catalog metric views** (37/40)

A metric view defines a measure once, separately from the dimensions used to slice it, and row filters and masks still apply. Dashboards, Genie Agents, notebooks and external BI tools (Power BI, Tableau, Sigma) can use it.

Links: [Metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views)

---

### 18. Natural-language questions

**Summary** (48/60)

Business users type a question in plain English ('what were sales last week?') and get an answer, table or chart, with the SQL behind it. Answers follow each user's own access rules, and they're better when the data team has set up definitions first (see the semantic layer).

**Snowflake: Snowflake CoWork** (30/40)

Snowflake CoWork is a ready-made chat assistant for business users, giving answers, charts and traceable sources. It respects row access and masking policies, and data teams can add verified answers.

Links: [Snowflake CoWork](https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-cowork)

**Databricks: Genie One, Genie Agents** (37/40)

Genie One is one place to ask questions and find dashboards and apps; it picks the right Genie Agent and cites its sources. Analysts set up Genie Agents per subject area, with chosen tables and example SQL.

Links: [Genie One](https://docs.databricks.com/aws/en/genie-one/) · [Genie Agents](https://docs.databricks.com/aws/en/genie-agents/)

---

### 19. Data apps

**Summary** (43/60)

Sometimes a report isn't enough and someone needs a small app (a form, a tool, a chat) on top of the data. Both platforms host these apps themselves, next to the data and under its access rules, with no separate servers to run.

**Snowflake: Streamlit in Snowflake** (24/40)

Developers can write Python Streamlit apps that run inside Snowflake, on compute Snowflake manages. Viewers need a Snowflake sign-in and access to the app.

Links: [Streamlit in Snowflake](https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit)

**Databricks: Databricks Apps** (34/40)

Databricks Apps hosts apps on serverless compute, built in Python (Streamlit, Dash, Gradio) or JavaScript (React, Angular, Svelte, Express). An app runs as itself or as the signed-in user, with Unity Catalog rules applied.

Links: [Databricks Apps](https://docs.databricks.com/aws/en/dev-tools/databricks-apps/)

---

### 20. Operational database

**Summary** (47/60)

Analytics is primarily optimised for reads. An app that takes orders or bookings saves and updates one record at a time, quickly, so it needs to be optimised for writes. Both platforms now include a managed Postgres database, allowing operational databases to live on the same platform.

**Snowflake: Snowflake Postgres** (21/40)

Snowflake Postgres is a fully managed, standard Postgres database for app workloads, so existing Postgres apps work with no code changes.

Links: [Snowflake Postgres](https://docs.snowflake.com/en/user-guide/snowflake-postgres/about)

**Databricks: Lakebase Postgres** (29/40)

Lakebase Postgres is a fully managed Postgres database built into Databricks. Synced tables copy lakehouse tables into it so apps can read them quickly (read-only on the Postgres side).

Links: [Lakebase Postgres](https://docs.databricks.com/aws/en/oltp/projects)

---

### 21. Data sharing

**Summary** (32/60)

Give another team, customer or partner live, read-only access to data, without copying it or emailing files around. Both platforms also run a marketplace where data can be published as a product.

**Snowflake: Secure Data Sharing** (35/40)

Secure Data Sharing gives another Snowflake account live access with no data copied, and listings reach other regions and clouds. People without Snowflake can use reader accounts, or read Iceberg tables through Open Data Sharing.

Links: [Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)

**Databricks: OpenSharing** (34/40)

OpenSharing is an open protocol, so recipients can read shared data with or without Databricks (using Spark, pandas or Power BI). Between Databricks accounts it also shares notebooks, files and models, with built-in auditing.

Links: [OpenSharing](https://docs.databricks.com/aws/en/opensharing/)

---

## Once it's running, what do you want to keep an eye on?

### 22. Cost management

**Summary** (30/60)

See where the money goes (by team, project or workload) and get a warning before a budget runs out. Tags on resources let you split costs by team or project.

**Snowflake: Budgets, Resource monitors** (38/40)

Budgets set a monthly limit for the account or a group of objects, alert when spending is forecast to go over, and can act (such as suspending warehouses). Resource monitors can alert or suspend warehouses at a threshold.

Links: [Budgets](https://docs.snowflake.com/en/user-guide/budgets) · [Controlling cost](https://docs.snowflake.com/en/user-guide/cost-controlling)

**Databricks: Budgets, Billing system tables** (34/40)

Budgets track spend by account, workspace or tag and send email alerts (Databricks notes they aren't a hard cap). Billing system tables record all usage as queryable rows, with ready-made usage dashboards on top.

Links: [Budgets](https://docs.databricks.com/aws/en/admin/account-settings/budgets) · [Billing system tables](https://docs.databricks.com/aws/en/admin/system-tables/billing)

---

### 23. Pipeline monitoring

**Summary** (34/60)

See which jobs ran, which failed and how long they took, and get told when something goes wrong (by email, Slack or other tools) rather than finding out when a report comes up empty.

**Snowflake: Event tables, Snowsight monitoring, Alerts** (34/40)

Logs, traces and metrics are collected using the OpenTelemetry standard, so tools like Datadog or Grafana can read them. Snowsight shows task runs and failures, and alerts notify you when a condition is met.

Links: [Observability](https://docs.snowflake.com/en/developer-guide/builders/observability)

**Databricks: Jobs & pipelines monitoring, Job notifications** (36/40)

One view lists runs across all jobs and pipelines, with a timeline, task graph and the most common errors. Jobs notify on start, success, failure or running too long, by email, Slack, Teams, PagerDuty or webhook.

Links: [Monitor jobs and pipelines](https://docs.databricks.com/aws/en/jobs/monitor) · [Job notifications](https://docs.databricks.com/aws/en/jobs/notifications)

---
