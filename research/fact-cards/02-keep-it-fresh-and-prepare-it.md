# Fact cards: Keep it fresh, Prepare it

Checked 2026-12-21 against vendor documentation. This is a working record, not published content. The markers and the rules agreed in `01-get-it-in-and-store-it.md` apply here too:

- no "GA" in the content
- the vendor's own names
- wording settled at the drafting stage
- facts, never "better"
- a point called out for one platform has its equivalent called out for the other

**Names to use (renames found):**

- **Databricks "Lakeflow pipelines"**, formerly Delta Live Tables (DLT). The docs page title says "Spark Declarative Pipelines on Lakeflow". ([rename page](https://docs.databricks.com/aws/en/ldp/where-is-dlt))
- **Databricks "Lakeflow Jobs"**, formerly Workflows. ([blog](https://www.databricks.com/blog/whats-new-lakeflow-jobs-provides-more-efficient-data-orchestration))
- **Snowflake CoCo**, formerly Cortex Code; the docs title is "Overview of Snowflake CoCo". ([source](https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code))
- **Databricks Genie Code**, formerly Databricks Assistant. ([March 2026 release notes](https://docs.databricks.com/aws/en/release-notes/product/2026/march))
- For the Use it stage: **Snowflake CoWork** (formerly Snowflake Intelligence) and **Databricks Genie One** with **Genie Agents** (formerly Genie spaces).

---

## 1. Declarative pipelines

| | Snowflake | Databricks |
|---|---|---|
| Product | Dynamic Tables | Lakeflow pipelines (streaming tables, materialized views) |
| Status | Long established; no label on the page read | Long established; no label on the pages read |

**Summary candidates (both platforms)**

- [pick] You describe the table you want (as a query) and the platform keeps it up to date. You don't write a schedule or the update steps.
- [pick] Where it can, it processes only the data that changed, not everything.
- [drop] Each one picks between an incremental update and a full rebuild.

**Snowflake points** ([source](https://docs.snowflake.com/en/user-guide/dynamic-tables-about))

- [pick] A dynamic table stores the result of a query and keeps it up to date. You set a "target lag" (how out of date it may get) and Snowflake decides when to refresh.
- [pick] Snowflake works out which tables depend on which from the queries, and refreshes them in the right order.
- [drop] Refresh modes: incremental, full, adaptive, auto, custom.
- [note?] Refreshes can be driven from dbt or Airflow instead of Snowflake's scheduler.
- [drop] Limits: not for data fresher than the minimum lag; no stored procedures in the definition.

**Databricks points**

- [pick] You describe tables in SQL or Python, and the framework works out how to build and update them, for batch and streaming data. ([source](https://docs.databricks.com/aws/en/ldp/))
- [pick] Two kinds of table: *streaming tables* for data that keeps arriving, and *materialized views* for transformations and summaries. ([source](https://docs.databricks.com/aws/en/ldp/concepts))
- [note?] Built on the open-source Apache Spark Declarative Pipelines. Some Databricks extras aren't in the open-source version. ([rename page](https://docs.databricks.com/aws/en/ldp/where-is-dlt))
- [drop] Incremental refresh of materialized views needs serverless compute. ([source](https://docs.databricks.com/aws/en/optimizations/incremental-refresh))
- [drop] Streaming tables and materialized views can also be created on their own in Databricks SQL.

**Fairness pairing:** "Snowflake works out the dependencies" (SF) and "the framework works out how to build them" (DB) say the same thing. Notes: "dbt/Airflow can drive refreshes" (SF) against "built on open-source Spark" (DB) aren't a like-for-like pair. Recommend no notes on this card.

**Links:** [Dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables-about) · [Lakeflow pipelines](https://docs.databricks.com/aws/en/ldp/)

**Decision:** Agreed as recommended (2026-12-21).

- Summary: S1 and S2.
- Snowflake: SF1 (target lag) and SF2 (dependencies worked out).
- Databricks: DB1 (describe tables in SQL or Python) and DB2 (streaming tables and materialized views).
- No notes.

---

## 2. Orchestration

| | Snowflake | Databricks |
|---|---|---|
| Product | Tasks and task graphs | Lakeflow Jobs |
| Status | No label on the pages read | No label on the pages read. Two triggers (model update, job completion) are Beta. |

**Summary candidates (both platforms)**

- [pick] Runs steps in the right order: on a schedule, after another step finishes, or when something happens, like new data arriving.
- [pick] Steps can run one after another or side by side, forming a graph. The DAG idea fits here.

**Snowflake points** ([tasks](https://docs.snowflake.com/en/user-guide/tasks-intro), [triggered](https://docs.snowflake.com/en/user-guide/tasks-triggered))

- [pick] A task runs SQL or a stored procedure (which can be Python) on a schedule. Task graphs chain tasks in series or in parallel.
- [pick] A *triggered task* runs when a stream has new data, and is skipped if nothing changed.
- [pick] Serverless tasks: Snowflake sizes the compute. Tasks can also run on a warehouse you manage.
- [drop] One run at a time; automatic retries and suspension after repeated failures.

**Databricks points** ([jobs](https://docs.databricks.com/aws/en/jobs/), [triggers](https://docs.databricks.com/aws/en/jobs/triggers), [serverless](https://docs.databricks.com/aws/en/jobs/run-serverless-jobs))

- [pick] A job is a set of tasks (notebooks, pipelines, Python scripts, dbt and more) that can depend on each other and branch.
- [pick] Starts on a schedule, when files arrive, when source tables update, continuously, or by hand.
- [pick] Serverless jobs: Databricks sets up and scales the compute.
- [drop] The visual editor supports branching and looping.
- [drop] Databricks Asset Bundles are now "Declarative Automation Bundles".

**Difference this card shows:** what starts a run. Snowflake's event trigger is "a stream has new data". Databricks lists file arrival and table updates as well as schedules. Both have serverless options.

**Links:** [Introduction to tasks](https://docs.snowflake.com/en/user-guide/tasks-intro) · [Lakeflow Jobs](https://docs.databricks.com/aws/en/jobs/)

**Decision:** Agreed, without the serverless points (2026-12-21).

- Summary: S1 (schedule, after another step, or on an event) and S2 (series or parallel, forming a graph).
- Snowflake: SF1 (tasks and task graphs) and SF2 (triggered tasks).
- Databricks: DB1 (jobs made of tasks) and DB2 (what starts a job).
- Out: serverless (it has its own card in Query it), retries, the visual editor, bundles.

---

## 3. Change tracking

| | Snowflake | Databricks |
|---|---|---|
| Product | Streams | Change data feed; AUTO CDC in Lakeflow pipelines |
| Status | No label on the page read | No label. "Automatic" change data feed status: UNCONFIRMED. |

**Summary candidates (both platforms)**

- [pick] Keeps a record of which rows were added, changed or deleted, so the next step processes only those rows, not the whole table again.

**Snowflake points** ([source](https://docs.snowflake.com/en/user-guide/streams-intro))

- [pick] A stream records the inserts, updates and deletes to a table since you last processed it.
- [pick] It holds no data of its own, only a bookmark that moves on when you use the changes.
- [note?] A stream goes "stale" if it isn't used within the table's retention period, and then it has to be recreated.
- [drop] Stream types (standard, append-only, insert-only); the CHANGES clause; one stream per consumer.

**Databricks points**

- [pick] Change data feed labels each changed row as an insert, update or delete, so later steps can read only what changed. ([source](https://docs.databricks.com/aws/en/delta/delta-change-data-feed))
- [pick] In Lakeflow pipelines, AUTO CDC applies incoming changes to a table, either overwriting old values or keeping their history. ([source](https://docs.databricks.com/aws/en/ldp/cdc))
- [note?] Changes are kept only for a retention window, so they need reading within that time. (CDF source)
- [drop] Two modes (automatic, legacy); schema-change limits; reading by version or time.

**Fairness pairing:** SF note "streams go stale" and DB note "changes kept for a retention window" are the same idea, a like-for-like pair. But is either worth a note for this audience? I'd leave both out.

**Links:** [Introduction to streams](https://docs.snowflake.com/en/user-guide/streams-intro) · [Change data feed](https://docs.databricks.com/aws/en/delta/delta-change-data-feed)

**Decision:** Agreed, keeping DB2 (2026-12-21).

- Summary: S1.
- Snowflake: SF1 (a stream records changes since you last processed them) and SF2 (a bookmark, not a copy).
- Databricks: DB1 (change data feed labels changed rows) and DB2 (AUTO CDC applies changes, overwriting old values or keeping history).
- DB2 has no Snowflake partner, and that's fine: it shows Databricks working a bit differently.
- Out: stale streams and retention windows, stream types, modes.

---

## 4. Data quality rules

| | Snowflake | Databricks |
|---|---|---|
| Product | Data quality monitoring: data metric functions (DMFs) and expectations | Expectations in Lakeflow pipelines; Data quality monitoring (formerly Lakehouse Monitoring) |
| Status | Needs Enterprise Edition. "Violation actions" are in preview. DMF status not on the page read. | No label on the pages read |

**Stop or measure: the key fact for this card**

- **Snowflake:** checks run on a schedule *after* data has landed. They measure and alert, and don't block rows from entering a table. In preview, a failed check can run a task (for example to quarantine rows) or hold back downstream dynamic tables. ([intro](https://docs.snowflake.com/en/user-guide/data-quality-intro), [expectations](https://docs.snowflake.com/en/user-guide/data-quality-expectations), [actions](https://docs.snowflake.com/user-guide/data-quality-actions))
- **Databricks:** expectations inside a pipeline can *warn* (keep and count bad rows), *drop* bad rows, or *fail* the update. Data quality monitoring only measures. ([expectations](https://docs.databricks.com/aws/en/ldp/expectations), [monitoring](https://docs.databricks.com/aws/en/data-quality-monitoring/))

**Summary candidates (both platforms)**

- [pick] Rules that check data for problems, like blank IDs or duplicates, and record or alert when a check fails.
- [pick] Platforms differ in *when* the check happens (after data lands, or while the pipeline writes it) and in *what can happen* to a bad row.

**Snowflake points**

- [pick] Data metric functions measure things like how many blanks a column has. "Expectations" turn a measure into a pass/fail rule with alerts.
- [pick] Checks run on a schedule after the data lands. In preview, a failed check can trigger an action, such as a task or pausing downstream tables.
- [drop] Built-in and custom DMFs; anomaly detection on volume and freshness; dashboard.

**Databricks points**

- [pick] Expectations are rules inside a pipeline. For each rule you choose: keep bad rows and count them, drop them, or stop the update.
- [pick] Data quality monitoring separately watches tables for freshness, completeness and drift, and only measures.
- [drop] Expectations only on pipeline tables; no custom Python in rules.

**Content flag:** the answer this unlocks is "Stop bad rows", described as "When a bad row turns up, like a blank customer ID, something should catch it." "Catch" is true for both platforms, but the label "Stop bad rows" fits Databricks better than Snowflake. Consider renaming the label to "Catch bad rows". That's a 7.1 wording check.

**Links:** [Data quality monitoring](https://docs.snowflake.com/en/user-guide/data-quality-intro) · [Pipeline expectations](https://docs.databricks.com/aws/en/ldp/expectations)

**Decision:** Agreed (2026-12-21).

- Summary: S1 and S2 (when the check runs, and what can happen to a bad row).
- Snowflake: SF1 (data metric functions measure; expectations add pass/fail and alerts) and SF2 (checks run after the data lands). SF2 also says "can also trigger a *violation action*, such as running a task or pausing downstream dynamic tables". That's a preview feature, so it gets checked again at drafting.
- Databricks: DB1 (expectations: keep and count bad rows, drop them, or stop the update) and DB2 (data quality monitoring only measures).
- The Enterprise Edition note is out. It's edition territory.
- **Answer label:** keep "Stop bad rows". The deep dive calls out the difference: Snowflake checks after the data lands, and Databricks can act while the pipeline writes it.
- **Names checked:**
  - Snowflake has no single product name. The docs say "data quality checks"; the parts are data metric functions, expectations, anomaly detection and violation actions. ([actions page](https://docs.snowflake.com/user-guide/data-quality-actions): "Trigger actions when a data quality check fails"; Preview, Enterprise Edition.)
  - Databricks: Expectations (Lakeflow pipelines); Data quality monitoring (anomaly detection, data profiling).
- **Wording trap:** "expectations" means something different on each platform. The drafts must make that clear.

---

## 5. Python on the platform

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowpark (incl. pandas on Snowflake) | PySpark (incl. pandas API on Spark); Databricks Connect |
| Status | No label on the pages read | Core platform |

**Summary candidates (both platforms)**

- [pick] Write Python, not just SQL, and run it on the platform's compute, next to the data, instead of pulling data to your laptop.
- [pick] Both offer a DataFrame style (tables you transform in code) and a pandas-style option for people who already know pandas.

**Snowflake points**

- [pick] Snowpark turns Python DataFrame code into work that runs inside Snowflake. Custom functions and stored procedures also run there. ([source](https://docs.snowflake.com/en/developer-guide/snowpark/index))
- [pick] "pandas on Snowflake" runs ordinary pandas code against Snowflake data once you change the import. ([source](https://docs.snowflake.com/en/developer-guide/snowpark/python/pandas-on-snowflake))
- [drop] Not every pandas function is supported yet.
- [drop] Notebooks: the original Snowflake Notebooks are now "Legacy Notebooks"; the new ones are "Notebooks in Workspaces". ([source](https://docs.snowflake.com/en/user-guide/ui-snowsight/notebooks))

**Databricks points**

- [pick] PySpark is Python's interface to Spark, which Databricks is built on. DataFrames are processed across many machines. ([source](https://docs.databricks.com/aws/en/pyspark/))
- [pick] The pandas API on Spark runs pandas-style code at larger scale. (same source)
- [note?] Databricks Connect lets engineers write Python in their own editor (VS Code, PyCharm) while it runs on Databricks. ([source](https://docs.databricks.com/aws/en/dev-tools/databricks-connect/))
- [drop] Kinds of Python UDF; lazy evaluation.

**Fairness pairing:** SF1 and DB1 are DataFrames; SF2 and DB2 are pandas. That's like-for-like. If the Databricks Connect note goes in, the Snowflake equivalent needs checking: Snowpark itself runs from any Python environment. *Unconfirmed wording; check before using.* Recommend no notes.

**Links:** [Snowpark](https://docs.snowflake.com/en/developer-guide/snowpark/index) · [PySpark on Databricks](https://docs.databricks.com/aws/en/pyspark/)

**Decision:** Agreed as recommended (2026-12-21).

- Summary: S1 (Python runs on the platform, next to the data) and S2 (DataFrames and a pandas-style option).
- Snowflake: SF1 (Snowpark DataFrames, functions, procedures) and SF2 (pandas on Snowflake).
- Databricks: DB1 (PySpark, since Databricks is built on Spark) and DB2 (pandas API on Spark).
- Out: Databricks Connect (Snowpark also runs from your own editor, so it would imply a gap), pandas coverage, notebook renames.

---

## 6. AI-assisted development

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowflake CoCo (formerly Cortex Code) | Genie Code (formerly Databricks Assistant) |
| Status | In Snowsight, CoCo Desktop and CoCo CLI. Excel/Sheets and the Agent SDK are in preview. | Overall status UNCONFIRMED. Genie Code for dashboard authoring is GA. |

**Summary candidates (both platforms)**

- [pick] An AI assistant that writes, explains and fixes SQL and Python with your team, and can carry out several steps on its own (an "agent").
- [pick] It works within the user's existing permissions, and can ask for approval before it takes actions.

**Snowflake points** ([source](https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code))

- [pick] Works in Snowsight, in a desktop app and in a command-line tool, which can work with your local files and git.
- [pick] Can ask for approval before risky actions, and respects role-based access.
- [drop] MCP support; the required roles.
- UNCONFIRMED: editor integrations (VS Code, JetBrains); whether Snowflake Copilot still exists separately.

**Databricks points** ([source](https://docs.databricks.com/aws/en/genie-code/))

- [pick] Works inside notebooks, the SQL editor, the pipelines editor, dashboards and MLflow.
- [pick] Uses the catalog's metadata and lineage for context, and only reaches data the user can already see.
- [drop] Approval of tool actions: by an AI classifier by default, or by you.

**Fairness pairing:** "where it works" is SF1 against DB1, and "safety and permissions" is SF2 against DB2. That's like-for-like.

**Business-user note (for the natural-language questions card in Use it):**

- **Snowflake CoWork** (formerly Snowflake Intelligence): business users ask questions in plain language over structured and unstructured data; access controls still apply. ([source](https://docs.snowflake.com/user-guide/snowflake-cortex/snowflake-intelligence))
- **Databricks Genie One** with Genie Agents (formerly Genie spaces): business users ask questions, view dashboards and run apps; queries run as the user. ([Genie One](https://docs.databricks.com/aws/en/genie-one/), [Genie](https://docs.databricks.com/aws/en/genie/))
- These products probably reshape the natural-language card itself, not just its note. That gets settled in stage 4.

**Links:** [Snowflake CoCo](https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code) · [Genie Code](https://docs.databricks.com/aws/en/genie-code/)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (writes, explains and fixes SQL and Python; can work as an agent) and S2 (works within existing permissions; approval before actions).
- Snowflake: SF1 (Snowsight, desktop app, command line) and SF2 (approval and role-based access).
- Databricks: DB1 (built into the editors) and DB2 (uses catalog context; only data the user can see).
- **Modern names only.** No "formerly ..." anywhere in the content.
- Out: MCP, required roles, the Excel and Sheets versions, AI classifier approval.
