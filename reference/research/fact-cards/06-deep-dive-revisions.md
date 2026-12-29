# Deep-dive revisions: sources and open decisions

Agent research notes from the 2026-12-29 revision round (catalog, change tracking, data quality, orchestration, and a terms audit against vendor docs). Every term and code sample lists its source page.

---

## catalog revision notes

All masking / row-policy content is removed from steps, terms and code. Masking stays in the
`masking` deep dive.

## Shared terms (capability level)
- Privilege (kept, meaning reworded):
  - Snowflake: "Privilege: A defined level of access to an object." https://docs.snowflake.com/en/user-guide/security-access-control-overview
  - Databricks: "Privileges determine what actions a user or group can perform on a securable object." https://docs.databricks.com/aws/en/data-governance/unity-catalog/access-control/permissions-concepts
- Lineage (kept, meaning reworded):
  - Snowflake: GET_LINEAGE "returns data lineage information upstream or downstream". https://docs.snowflake.com/en/sql-reference/functions/get_lineage-snowflake-core ; https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage
  - Databricks: "Data lineage shows where data in Databricks came from and where it goes." https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage
- Tag (new):
  - Snowflake: "A tag is a schema-level object that can be assigned to another Snowflake object"; tags enable discovery and tracking. https://docs.snowflake.com/en/user-guide/object-tagging/introduction
  - Databricks: "Tags are attributes that include keys and optional values." https://docs.databricks.com/aws/en/database-objects/tags
  - The `masking` capability also has a shared "Tag" term (framed as something rules match). Here it is framed as find/track. Owner: OK to have it in both?

## Snowflake platform terms
- Role (kept, reworded): "Role: An entity to which privileges can be granted." security-access-control-overview (above).
- Semantic view (new): "a schema-level object" storing business concepts: logical tables, facts, dimensions, metrics. https://docs.snowflake.com/en/user-guide/views-semantic/overview
- Universal Search (new): finds objects in the account; "searches only the object metadata, not the contents". Covers tables, views, semantic views, ML models, functions, stages and more. https://docs.snowflake.com/en/user-guide/ui-snowsight-universal-search
- Removed: Masking policy, Row access policy.

## Databricks platform terms
- Catalog (kept, reworded): "The top level of the three-level namespace. Catalogs contain schemas as direct children." permissions-concepts (above).
- Metric view (new): "Metric views are the core implementation of Unity Catalog semantics"; measures defined once, dimensions used to group/filter. https://docs.databricks.com/aws/en/metric-views/
- Catalog Explorer (new): "the Databricks UI for discovering and managing data and AI assets registered in Unity Catalog" (UC overview); "explore and manage data, schemas (databases), tables, models, functions". https://docs.databricks.com/aws/en/catalog-explorer/
- Removed: Column mask, Row filter.

## Steps
- Snowflake: object hierarchy (organization > account > database > schema > objects, security-access-control-overview), tags, role grants, lineage, search. Last step contains "Snowflake Horizon Catalog" for highlight.
- Databricks: three-level namespace, tags, group grants, lineage ("Unity Catalog automatically tracks..." per UC overview), find in Unity Catalog (highlight).

## Code
- Snowflake:
  - GRANT taken from doc example "GRANT SELECT ON ALL TABLES IN SCHEMA mydb.myschema to ROLE analyst;" https://docs.snowflake.com/en/sql-reference/sql/grant-privilege (ALL TABLES covers existing tables only, hence "existing" in the comment.)
  - Lineage from GET_LINEAGE Example 1 (positional args, 'TABLE', 'DOWNSTREAM', 2), fewer columns selected. Link above.
- Databricks:
  - GRANT is the doc example "GRANT USE CATALOG, USE SCHEMA, SELECT ON CATALOG sales TO finance_team;" (privileges inherit to current and future children). permissions-concepts.
  - Lineage query follows the data-lineage page example on system.access.table_lineage; target renamed from 'prod.reports.all_orders' to 'sales.reports.all_orders' to match the grant.
- Both use short SQL comments (other capabilities already do this).

## Not used / could not verify
- Business Ontology (Snowflake) is marked Preview in the docs, so it is left out (no status rule).
- Databricks governed tags, data classification, Snowflake sensitive data classification: supported by docs (https://docs.snowflake.com/en/user-guide/classify-intro , https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-classification) but left out to stay within term limits. Possible swap for Universal Search / Catalog Explorer if the owner prefers classification.
- Option: shared term "Securable object" (Snowflake: "An entity to which access can be granted"; Databricks: "Every object in this hierarchy is a securable object"). Left out as jargon for newcomers; would fit as a 4th shared term.

## Writeup (summary) concerns: not changed (not revisable)
- Snowflake summary ends: "Masking and row access rules are enforced by the query engine itself." Masking-focused; suggest replacing:
  "Snowflake Horizon Catalog is built in. It is used to find, describe and govern data inside and outside Snowflake, with search, tags, lineage and role-based access in one place." (29 words)
- Databricks summary: "...It covers access control (including row and column filters), lineage, auditing and discovery." Suggest:
  "Unity Catalog is one governance layer for data and AI. Tables, volumes, models, functions and metric views sit in one namespace, with access control, tags, lineage and discovery." (29 words)
- Notes (Polaris; open-source Unity Catalog) do not mention masking; kept unchanged.
- Capability summary/example do not focus on masking; fine.

---

## change-tracking: revision notes

Owner feedback: "Change tracking could do with notes somewhere on the default approaches and options (type 1 and if type 2 is available)."

## What the docs say about slowly changing dimensions (SCD)

**Databricks: built in.** AUTO CDC (SQL `AUTO CDC ... INTO`, Python `create_auto_cdc_flow()`) computes "slowly changing dimensions (SCD) Type 1 and Type 2". The default is SCD type 1. `STORED AS SCD TYPE 2` keeps a row for each version, with `__START_AT` / `__END_AT` columns ("Records with `__END_AT = null` are currently active"). A third value, bitemporal, also exists; I left it out because it is too much for newcomers. (`APPLY CHANGES` is the old name. Not mentioned, per the "never formerly" rule.)
- https://docs.databricks.com/aws/en/ldp/cdc (SCD Type 1/Type 2 wording, SCD2 example, __START_AT/__END_AT)
- https://docs.databricks.com/aws/en/ldp/developer/ldp-sql-ref-apply-changes-into ("STORED AS ... The default is SCD type 1")
- https://docs.databricks.com/aws/en/ldp/developer/ldp-python-ref-apply-changes (`stored_as_scd_type`, "The default is SCD type 1.")
- The change data feed page itself also says: "For CDC processing with SCD type 1 or type 2 tables, see" AUTO CDC.

**Snowflake: no SCD feature or setting; you write it yourself.** The streams page does not mention SCD. No docs.snowflake.com page shows a built-in SCD type 2 feature or an SCD2 code example. What the docs do have:
- https://docs.snowflake.com/en/user-guide/data-pipelines-examples : a stream + task + `MERGE` example (update when matched, insert when not matched). That is an overwrite, so type 1 behaviour, but the page does not label it as SCD. Its "Related info" links to a Snowflake *blog* post, "Building a Type 2 Slowly Changing Dimension in Snowflake Using Streams and Tasks". That is not a docs page, so I did not use it as a source.
- https://docs.snowflake.com/en/user-guide/dynamic-tables/design-patterns : section "Latest row deduplication with SCD Type 1" (a dynamic table using QUALIFY ROW_NUMBER() = 1).
- https://docs.snowflake.com/en/release-notes/2026/other/2026-12-04-dynamic-tables-scd-type-2-lead-lag : "This can speed up slowly changing dimension (SCD) Type 2 pipelines, which preserve changes to customer, product, or other records over time". This is about faster LEAD/LAG refresh. It is not an SCD2 feature.
- So the Snowflake note does not claim a built-in type 2 or a default. It says the user's SQL decides.

## Changes (recommended = Option A, in the JSON)

1. **Capability terms: added "Slowly changing dimension (SCD)"** (31 chars, 19-word meaning). Both vendors use the phrase in their docs: Databricks ldp/cdc ("slowly changing dimensions (SCD)"), Snowflake release note ("slowly changing dimension (SCD) Type 2") and dynamic-tables design patterns ("SCD Type 1"). So it is allowed as a shared term.
2. **Capability term "Change data capture (CDC)": kept** (re-sent only because the terms array is replaced). Snowflake streams-intro: "This process is referred to as change data capture (CDC)." Databricks ldp/cdc and create_auto_cdc_flow page: "change data capture (CDC)".
3. **Snowflake note (new, 28 words):** "Streams record changes; your SQL applies them. A MERGE that updates rows in place gives SCD type 1. For SCD type 2, your SQL also keeps old versions." Sources: streams-intro, data-pipelines-examples, design-patterns, the release note above.
4. **Databricks note (new, 28 words):** "AUTO CDC stores SCD type 1 by default, overwriting old values. STORED AS SCD TYPE 2 keeps each old version as a row, marked with __START_AT and __END_AT." Sources: ldp/cdc, the SQL reference and the Python reference above.

Lowercase "type 1/type 2" in prose matches the Databricks reference pages. Snowflake writes "Type 1". Use "Type" in both if the owner prefers.

## Audit of the existing terms (all kept, all verified)

| Term | Verdict | Source |
|---|---|---|
| Offset (Snowflake) | Doc term: "a point in time (called an _offset_)" | https://docs.snowflake.com/en/user-guide/streams-intro |
| METADATA$ACTION | Doc column: names the DML operation (INSERT/DELETE) | same |
| METADATA$ISUPDATE | Doc column: TRUE when the DELETE+INSERT pair comes from an UPDATE | same |
| _change_type (Databricks) | Doc column: insert, update_preimage, update_postimage, delete | https://docs.databricks.com/aws/en/tables/features/change-data-feed |
| Table version | Doc term: "each operation that modifies a table creates a new table version" | https://docs.databricks.com/aws/en/delta/history |
| AUTO CDC | Doc name for the API | https://docs.databricks.com/aws/en/ldp/cdc |

Existing steps checked: "Using it in DML moves the mark" matches "A stream advances the offset only when it is used in a DML transaction" (streams-intro).

## Issue found in the audit (owner decision; NOT in the JSON)

The Databricks change data feed page now calls the per-table property `delta.enableChangeDataFeed = true` **legacy change data feed**. It says: "Legacy change data feed requires manual configuration for individual Delta Lake tables." **Automatic change data feed** "doesn't require individual table configuration". It needs Databricks Runtime 19 or above and a Unity Catalog table with row tracking. Row tracking is on by default for new UC managed Delta tables (https://docs.databricks.com/aws/en/delta/row-tracking). It "uses the same `table_changes()` and `readChangeFeed` APIs".
Our current Databricks code (`ALTER TABLE ... SET TBLPROPERTIES (delta.enableChangeDataFeed = true)`) and the step "Delta change data feed is on" therefore show the legacy way. The product label "Delta change data feed" also differs from the doc title "Use change data feed on Databricks".
Possible fix, if wanted: remove the ALTER TABLE line (or use `delta.enableRowTracking = true` for tables that need it), change the first step to something like "Row tracking is on" or "Table is in Unity Catalog", and consider renaming the product to "Change data feed". I left this alone because it goes beyond the SCD feedback and changes the products list.

## Presentation options for the owner

**Option A (recommended, in the JSON): shared SCD term + one note per platform.** The existing code and steps stay as they are. The steps and code keep explaining how changes are *recorded* (stream / change data feed). The notes explain how changes are *applied* (type 1 or type 2). This stays inside the limits with no restructuring. It also avoids showing Snowflake code for a type 2 pattern that its docs do not provide.

**Option B: Option A + code that shows applying changes.** Validated file: /private/tmp/claude-501/s/154201911205/scratchpad/p4/ct-optionB.json (passes the content check).
- Snowflake: stream + task + MERGE (type 1). Follows the data-pipelines-examples task `raw_to_names` (CREATE TASK ... WHEN SYSTEM$STREAM_HAS_DATA ... MERGE INTO ... WHEN MATCHED THEN UPDATE ... WHEN NOT MATCHED THEN INSERT).
- Databricks: `CREATE OR REFRESH STREAMING TABLE` + `CREATE FLOW ... AS AUTO CDC INTO ... STORED AS SCD TYPE 2`. Follows the ldp/cdc "Process SCD Type 2 updates" example and the AUTO CDC INTO reference example.
- Downsides: the code would no longer show the listed products' own syntax (the Databricks product is change data feed, but the code would be AUTO CDC). The two columns would show different SCD types (type 1 vs type 2), which may read as a comparison. The steps would need rewording to match. The METADATA$ columns would leave the Snowflake code, unless the terms change too.

## Could not verify / dropped
- No Snowflake docs page gives an SCD type 2 code example or feature, so none is claimed. The SCD2 streams-and-tasks material is a blog post on snowflake.com, not docs.snowflake.com.
- Bitemporal (a third STORED AS value on Databricks) left out on purpose for newcomers.

---

## data-quality: revision notes

Owner feedback: the Databricks streaming-table code is confusing; show rules on a regular table.

## Options for the owner (Databricks column)

**A. Enforced constraints on a regular Delta table (RECOMMENDED, in the JSON)**
- Code: `ALTER TABLE ... ALTER COLUMN ... SET NOT NULL` and `ALTER TABLE ... ADD CONSTRAINT ... CHECK (...)`.
- Works on any Unity Catalog Delta table. No pipeline needed.
- Behaviour: "When a constraint is violated, the transaction fails with an error." The whole write is rejected. There is no per-row warn or drop.
- Source: https://docs.databricks.com/aws/en/tables/constraints ("Enforced constraints" section. Examples there: `ALTER TABLE main.default.people_demo ADD CONSTRAINT dateWithinRange CHECK (birthDate > '1900-01-01');` and `ALTER TABLE main.default.people_demo ALTER COLUMN ssn SET NOT NULL;`). Our code follows these two examples. Only the table, column and constraint names are changed.

**B. Pipeline expectations on a materialized view**
- Keeps the warn / drop / fail per-row behaviour, and "Expectation" can stay a shared term.
- It is still a pipeline object, and a materialized view is not a regular table, so it only partly answers the feedback.
- Syntax (no doc example exists; this follows the grammar): `[ CONSTRAINT expectation_name EXPECT (expectation_expr) [ ON VIOLATION { FAIL UPDATE | DROP ROW } ] ]` from https://docs.databricks.com/aws/en/ldp/developer/ldp-sql-ref-create-materialized-view. The expectations page (https://docs.databricks.com/aws/en/ldp/expectations) only gives streaming-table SQL examples. It calls the actions warn / drop / fail, under the term "Action on invalid record".
- Possible code for B:
  ```sql
  CREATE OR REFRESH MATERIALIZED VIEW orders_clean (
    CONSTRAINT has_customer
      EXPECT (customer_id IS NOT NULL)
      ON VIOLATION DROP ROW
  )
  AS SELECT * FROM orders_raw;
  ```

Data quality monitoring (https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-quality-monitoring): this is the current name. It covers anomaly detection (freshness, completeness) and data profiling. It runs on Unity Catalog tables, but you turn it on in the UI and there are no user-written rules or SQL on that page, so it gives no code sample. Not used for code. The writeup can still mention it, as it does now.

## What changed (option A)

- **Capability term "Expectation": removed (null)**. Under A, only Snowflake uses expectations. Databricks expectations exist only in pipelines, so a shared term would mislead. Moved it to the Snowflake terms. If the owner picks B, restore it as a shared term.
- **Snowflake terms**: kept DMF and DMF schedule. Added "Expectation". Source: https://docs.snowflake.com/en/user-guide/data-quality-expectations ("An expectation lets you define criteria for whether data passes a data quality check performed by a DMF"; "If an expression evaluates to FALSE, Snowflake reports it as an expectation violation").
- **Snowflake code: verified and unchanged** (it is re-sent in the JSON with identical text). Sources:
  - `SET DATA_METRIC_SCHEDULE = 'TRIGGER_ON_CHANGES';` is a doc example: https://docs.snowflake.com/en/user-guide/data-quality-working
  - `ADD DATA METRIC FUNCTION SNOWFLAKE.CORE.NULL_COUNT ON (c1);` is a doc example on the same page.
  - The `EXPECTATION <name> (<expression>)` clause follows the documented table syntax and the example `ALTER TABLE emp ADD DATA METRIC FUNCTION SNOWFLAKE.CORE.FRESHNESS ON (last_updated) EXPECTATION lessThan5Mins (VALUE < 300) ...` at https://docs.snowflake.com/en/user-guide/data-quality-expectations.
- **Databricks steps**: replaced with constraint steps (4 steps). The old fourth step "Counts go to the event log" no longer applies.
- **Databricks terms**: "Violation action" and "Event log" replaced with "CHECK constraint" and "NOT NULL constraint". Both are named on https://docs.databricks.com/aws/en/tables/constraints as the enforced constraints.
- **Databricks code**: an `ALTER TABLE` on `main.sales.orders` (option A above).
- **Databricks note (new, 23 words)**: "A CHECK constraint stops the whole write if one row fails. To warn about or drop single bad rows, use pipeline expectations instead."

## Fields apply-rev cannot change (owner or main agent to update by hand)

- `databricks.products` is currently `["Pipeline expectations"]`. Under A, propose `["CHECK constraints"]` (or "Delta constraints"). The steps contain "constraints" but not the exact product string, so nothing is highlighted now. With `"CHECK constraints"`, step 1 could be changed to "Add CHECK constraints" so it is highlighted.
- `databricks.summary`, proposed under A: "CHECK and NOT NULL constraints set rules on a Delta table. A write that breaks a rule fails as a whole. Lakeflow pipelines can use expectations to warn about or drop single bad rows. Data quality monitoring separately checks freshness and completeness."
- Add a link to https://docs.databricks.com/aws/en/tables/constraints.
- Capability `summary` ("in when the check runs (after the data lands, or as a pipeline writes it)"): under A, the Databricks check runs as data is written to the table, not in a pipeline. Suggest: "...(after the data lands, or as it is written)".
- `snowflake.summary` says "can trigger a violation action (such as a task that quarantines bad data)". I did not verify "violation action" as a Snowflake doc term in this pass. The main agent should check it.

## Not verified / dropped
- I did not use a step like "The table keeps its old data". The docs say only "the transaction fails with an error", so I kept to that.

---

## orchestration: revision notes

## Product name (Databricks)
The current docs call it **Declarative Automation Bundles**. The overview page still says "(formerly known as Databricks Asset Bundles)". Per the content rules, use only the new name.
- https://docs.databricks.com/aws/en/dev-tools/bundles/
- https://docs.databricks.com/aws/en/dev-tools/bundles/examples (same name)

## Changed: Databricks
### code (python SDK -> yaml bundle)
```yaml
resources:
  jobs:
    nightly_sales:
      tasks:
        - task_key: load
          notebook_task: {notebook_path: ./load.ipynb}
        - task_key: clean
          depends_on: [{task_key: load}]
          notebook_task: {notebook_path: ./clean.ipynb}
      schedule:
        quartz_cron_expression: '0 0 2 * * ?'
        timezone_id: Europe/London
```
Sources:
- `resources: jobs: … tasks: task_key / notebook_task / notebook_path` and `schedule: quartz_cron_expression / timezone_id`: https://docs.databricks.com/aws/en/dev-tools/bundles/examples (job with notebook task and daily schedule, `'0 0 8 * * ?'`, `timezone_id: UTC`)
- `depends_on: - task_key: …` between two notebook tasks: https://docs.databricks.com/aws/en/dev-tools/bundles/job-task-types ("pass task values" example)

The keys and structure follow the docs. One deviation in style: to fit 12 lines, `notebook_task` and `depends_on` use YAML flow style (`{…}` / `[{…}]`). The docs show these in block style. Both parse to the same thing (checked with a YAML parser). This is a resource snippet. A complete `databricks.yml` also has a `bundle: name:` and usually `targets:`, which do not fit the limit. The cron/time zone match the Snowflake sample (2am Europe/London). Content check passed.

### steps
"Define the job in a bundle" / "List tasks and dependencies" / "Add a schedule or trigger" / "Deploy with the Databricks CLI" / "Lakeflow Jobs run the graph". The CLI deploys bundles (`databricks bundle deploy`), per the bundles overview page.

### terms
- Task (kept): "A task is a specific unit of work within a job." https://docs.databricks.com/aws/en/jobs/
- Trigger (kept): "A trigger is a mechanism that initiates running a job based on specific conditions or events." https://docs.databricks.com/aws/en/jobs/
- Bundle (new): the overview page defines a bundle as the project's source files and metadata, deployed as a single unit to a target. https://docs.databricks.com/aws/en/dev-tools/bundles/

### note (new, 27 words)
"You can also build jobs in the UI. Declarative Automation Bundles keep the job definition in YAML next to the code, ready for source control and CI/CD."

### OWNER DECISION: products
The revision script cannot change `products`, so they stay as "Lakeflow Jobs". You could add **"Declarative Automation Bundles"** to `databricks.products` (and a link to https://docs.databricks.com/aws/en/dev-tools/bundles/) by hand. But a step is highlighted only if it contains the exact product string. This one is 30 characters, so a step like "Declarative Automation Bundles" alone would fit, but nothing more would. My suggestion: leave products as they are and let the note name the bundle product. Add a link to the bundles page if you can.

## Kept: capability terms (verified on both sides)
- Cron expression
  - Snowflake: CREATE TASK, SCHEDULE: "Specifies a cron expression and time zone for periodically running the task." https://docs.snowflake.com/en/sql-reference/sql/create-task
  - Databricks: "Show Cron Syntax … Quartz Cron Syntax" and "the configuration in the cron expression". https://docs.databricks.com/aws/en/jobs/scheduled
- Dependency
  - Databricks: page title "Configure task dependencies"; "every dependency has run and succeeded". https://docs.databricks.com/aws/en/jobs/run-if
  - Snowflake: CREATE TASK says a task graph is "linked together by dependencies". Snowflake's usual word is **predecessor** (the `AFTER` parameter). Support is thinner on the Snowflake side, but the word is in the docs. https://docs.snowflake.com/en/sql-reference/sql/create-task

## Kept: Snowflake terms (verified)
- Task graph: "A task graph is composed of a root task and dependent child tasks." https://docs.snowflake.com/en/user-guide/tasks-graphs
- Root task: "In the root task, define when the task graph runs." https://docs.snowflake.com/en/user-guide/tasks-graphs ; https://docs.snowflake.com/en/user-guide/tasks-intro
- Serverless task: "Serverless tasks run on Snowflake-managed compute"; CREATE TASK: omit WAREHOUSE "to use serverless compute resources". https://docs.snowflake.com/en/user-guide/tasks-intro
- FYI: Snowflake now also documents a `CREATE TASK GRAPH` object that can hold the schedule and root task (https://docs.snowflake.com/en/user-guide/task-graph-object). The "Root task … holds the schedule" meaning is still right for the classic approach shown in the code. No change made.

Snowflake steps, code and capability text: unchanged.

## Snowflake "define and deploy as code" options (research only)
- **Snowflake DCM Projects** (Database Change Management). Declarative: you declare the target state of objects in SQL definition files plus a manifest. Snowflake plans the changes, then deploys them. Covers objects inside databases, **including tasks**, plus pipes, streams, dynamic tables, views and more. Run with `EXECUTE DCM PROJECT … PLAN/DEPLOY`, Snowflake CLI or Snowsight Workspaces. https://docs.snowflake.com/en/user-guide/dcm-projects/dcm-projects-overview ; files: https://docs.snowflake.com/en/user-guide/dcm-projects/dcm-projects-files ; supported objects: https://docs.snowflake.com/user-guide/dcm-projects/dcm-projects-supported-entities
- **Snowflake CLI** (`snow`): the command-line tool that deploys projects (Snowpark, Streamlit, Native Apps, dbt projects, DCM projects). It uses `snowflake.yml` project definition files. https://docs.snowflake.com/en/developer-guide/snowflake-cli/introduction/introduction
- **Snowflake Terraform provider**: account-level objects (warehouses, roles, users) and non-Snowflake infrastructure. https://docs.snowflake.com/user-guide/terraform
- **Git in Snowflake** (Git repository clone in Snowflake): https://docs.snowflake.com/developer-guide/git/git-overview
- **CI/CD integrations** (GitHub Actions, Azure DevOps extension, GitLab component): https://docs.snowflake.com/developer-guide/cicd/index
- Overview that compares these options: "DevOps with Snowflake". It recommends DCM Projects for objects inside databases and Terraform for account-level objects. https://docs.snowflake.com/en/developer-guide/builders/devops-with-snowflake

The closest match to a Databricks bundle is **DCM Projects** (declarative files, plan then deploy, per-environment targets, tasks included). One difference: DCM definitions are SQL with Jinja. Bundles are YAML.

## View: should "deploy as code / CI-CD" be its own capability?
My view is yes, and it is worth it. Both vendors document it as a separate area ("DevOps with Snowflake"; bundles under Developer tools). It applies to more than orchestration: tables, pipelines, dashboards, apps. Both platforms have a clear native product, so the comparison is fair. A separate capability also keeps the orchestration deep-dive short. If you take this route, you could remove the bundle note from orchestration, but I would keep the YAML code because it shows the job graph clearly.

Draft:
- **Name:** Deploy as code (alternatives: "Infrastructure as code", "CI/CD deployment")
- **Summary (52 words):** Deploy as code keeps the definitions of tables, pipelines and jobs in files, next to the code, in source control. A tool compares the files with what exists and makes the changes. The same files deploy to development, test and production, so changes go through review and automated CI/CD pipelines.
- **Snowflake products:** Snowflake DCM Projects (with Snowflake CLI). Mention the Snowflake Terraform provider for account-level objects.
- **Databricks products:** Declarative Automation Bundles (with the Databricks CLI). Databricks also documents a Terraform provider. I did not verify its current page for this pass.
- Possible shared terms to verify later: "Target" (bundle targets; DCM manifest targets per environment), "CI/CD" (both vendors use it). I did not check these as terms.

---

## Terms audit A: notes

Revision file: audit-a.json. Validator: "Content check passed".

I checked each term against a docs.snowflake.com or docs.databricks.com page fetched on 2026-12-29. "Kept" means the page uses the word as a term, with the same meaning.

## Table

| capability | term | result | URL |
|---|---|---|---|
| file-loading | Schema evolution (shared) | kept (owner-approved; not re-fetched in this pass) | https://docs.snowflake.com/en/user-guide/data-load-schema-evolution ; https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/schema |
| file-loading | Stage, Pipe (SF) | kept (owner-approved; not re-fetched) | https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro |
| file-loading | Volume, Checkpoint (DBX) | kept (owner-approved; not re-fetched) | https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/ |
| streaming-ingestion | Producer (shared) | kept | DBX: https://docs.databricks.com/aws/en/ingestion/zerobus-overview ("A producer connects to Zerobus Ingest and sends records to a target Delta table"). SF: https://docs.snowflake.com/en/user-guide/snowpipe-streaming/snowpipe-streaming-elastic-channels-overview ("Many producers can append to the same Elastic Channel concurrently") |
| streaming-ingestion | Channel (SF) | kept | https://docs.snowflake.com/user-guide/snowpipe-streaming/snowpipe-streaming-channels ; elastic overview above |
| streaming-ingestion | Offset token (SF) | **replaced** with "Append token" | https://docs.snowflake.com/en/user-guide/snowpipe-streaming/snowpipe-streaming-elastic-channels-overview (heading "Append tokens"). Offset tokens belong to Named Channels. The code uses `get_elastic_channel()`, so the `"batch-1"` argument is an append token. "Offset token" did not match the code. |
| streaming-ingestion | Stream (DBX) | kept | https://docs.databricks.com/aws/en/ingestion/zerobus-concepts ("Streams" heading: "A stream is a direct connection between your client and the Zerobus Ingest server") |
| streaming-ingestion | Acknowledgement (DBX) | **replaced** with "Durability acknowledgement" (the doc term, in British spelling). The meaning now adds "not yet queryable", as the doc says. | https://docs.databricks.com/aws/en/ingestion/zerobus-concepts ("A durability acknowledgment confirms durability, not queryability") |
| managed-connectors | Connector (shared) | kept | https://docs.snowflake.com/en/user-guide/data-integration/openflow/about ; https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/ |
| managed-connectors | Change data capture (CDC) (shared) | kept | same two pages |
| managed-connectors | Deployment, Runtime (SF) | kept | https://docs.snowflake.com/en/user-guide/data-integration/openflow/about ("A deployment is where your data flows execute, within individual runtimes") |
| managed-connectors | Connection (DBX) | kept | https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/ ("A Unity Catalog securable object that stores authentication details") |
| managed-connectors | Ingestion gateway (DBX) | kept | same page (listed as an architecture component; "runs in its own job as a continuous task") |
| open-table-formats | Parquet (shared) | kept | https://docs.snowflake.com/en/user-guide/tables-iceberg ("Iceberg tables support Apache Parquet files") ; https://docs.databricks.com/aws/en/delta/ ("extends Parquet data files with a file-based transaction log") |
| open-table-formats | Iceberg REST catalog (shared) | kept | https://docs.databricks.com/aws/en/external-access/iceberg ; https://docs.snowflake.com/en/user-guide/tables-iceberg ("Horizon Iceberg REST Catalog API", "Remote Iceberg REST catalog") |
| open-table-formats | External volume, Catalog integration (SF) | kept | https://docs.snowflake.com/en/user-guide/tables-iceberg |
| open-table-formats | Transaction log (DBX) | kept | https://docs.databricks.com/aws/en/delta/ . "_delta_log" in the meaning is not on that page (see flags). |
| open-table-formats | Managed table (DBX) | kept | https://docs.databricks.com/aws/en/tables/managed |
| declarative-pipelines | Incremental refresh, Full refresh (shared) | kept | https://docs.snowflake.com/en/user-guide/dynamic-tables-refresh ; https://docs.databricks.com/aws/en/optimizations/incremental-refresh ("A full refresh always recalculates all inputs to the materialized view") |
| declarative-pipelines | Target lag (SF) | kept | https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag |
| declarative-pipelines | DOWNSTREAM lag (SF) | **replaced** with "TARGET_LAG = DOWNSTREAM" (doc heading "Set TARGET_LAG = DOWNSTREAM"). The meaning now matches the doc. | https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag |
| declarative-pipelines | Streaming table, Materialized view, Flow (DBX) | kept | https://docs.databricks.com/aws/en/ldp/concepts |
| python | DataFrame (shared) | kept | https://docs.snowflake.com/en/developer-guide/snowpark/python/working-with-dataframes ; https://docs.databricks.com/aws/en/pyspark/basics |
| python | Lazy evaluation (shared) | kept (both vendors support it) | DBX: https://docs.databricks.com/aws/en/pyspark/basics ("This lazy evaluation means you can chain multiple methods"). SF: https://docs.snowflake.com/en/developer-guide/snowpark/python/working-with-dataframes ("A DataFrame represents a relational dataset that is evaluated lazily: it only executes when a specific action is triggered") |
| python | Session (SF) | kept | https://docs.snowflake.com/en/developer-guide/snowpark/python/creating-session |
| python | Stored procedure (SF) | kept | https://docs.snowflake.com/en/developer-guide/stored-procedure/stored-procedures-overview |
| python | Action (DBX) | kept | https://docs.databricks.com/aws/en/pyspark/basics ("Spark does not act on transformations until actions are called") |
| python | pandas API on Spark (DBX) | kept | https://docs.databricks.com/aws/en/pandas/pandas-on-spark |
| ai-assisted-development | Context (shared) | kept | SF: https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code ("uses that as background context for its answers"). DBX: https://docs.databricks.com/aws/en/genie-code/tips ("You can provide Genie Code with specific context, such as tables, pipelines, notebooks, queries, and files") |
| ai-assisted-development | Skill (shared) | kept | SF: https://docs.snowflake.com/en/user-guide/cortex-code/extensibility ("Skills are directories containing a SKILL.md file with skill instructions") ; DBX: https://docs.databricks.com/aws/en/genie-code/skills |
| ai-assisted-development | Agent mode (SF) | kept | https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code-desktop/agent-mode-and-plan-mode |
| ai-assisted-development | AGENTS.md (SF) | kept; **meaning changed**. It no longer says "command-line tool". The doc that explains AGENTS.md is the CoCo Desktop instruction-files page. The overview says the CLI supports AGENTS.md but does not explain it. | https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code-desktop/instruction-files ; https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code |
| ai-assisted-development | Instructions (DBX) | **renamed** to "Custom instructions" (doc term) | https://docs.databricks.com/aws/en/genie-code/instructions |
| ai-assisted-development | Lineage (DBX) | **replaced** with "Agent mode". The Genie Code page lists lineage as data it works with, but lineage is a Unity Catalog term, not a Genie Code term. Agent mode also matches the steps "plans and runs code" and "fixes errors". | https://docs.databricks.com/aws/en/genie-code/agent-mode |
| warehouse | Cluster (shared) | kept | SF: https://docs.snowflake.com/en/user-guide/warehouses-multicluster ("a single cluster of compute resources available to the warehouse") ; DBX: https://docs.databricks.com/aws/en/compute/sql-warehouse/create ("Scaling sets the minimum and maximum number of clusters") |
| warehouse | Concurrency (shared) | kept | SF: https://docs.snowflake.com/en/user-guide/warehouses-multicluster ("to improve concurrency for users/queries") ; DBX: https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior ("let serverless features manage concurrency and performance"; "one cluster for every 10 concurrent queries") |
| warehouse | Auto-suspend (SF) | kept | https://docs.snowflake.com/en/sql-reference/sql/create-warehouse (AUTO_SUSPEND: "number of seconds of inactivity") ; https://docs.snowflake.com/en/user-guide/warehouses-overview |
| warehouse | Credit (SF) | kept | https://docs.snowflake.com/en/user-guide/cost-understanding-compute ("A Snowflake credit is a unit of measure") |
| warehouse | Auto stop (DBX) | kept | https://docs.databricks.com/aws/en/compute/sql-warehouse/create ("Auto Stop determines whether the warehouse stops if it's idle for the specified number of minutes") |
| warehouse | DBU (DBX) | kept | https://docs.databricks.com/aws/en/getting-started/concepts ("units of processing capability per hour") |
| time-travel | Retention period (shared) | **replaced** with "Data retention" (same meaning). Databricks docs do not say "retention period". They use "data retention" (heading "Configure data retention for time travel queries"). Snowflake uses "data retention period". | https://docs.databricks.com/aws/en/delta/history ; https://docs.snowflake.com/en/user-guide/data-time-travel |
| time-travel | Query ID (SF) | kept | https://docs.snowflake.com/en/user-guide/data-time-travel ("STATEMENT (query ID for statement)") |
| time-travel | DATA_RETENTION_TIME_IN_DAYS (SF) | **replaced** with "Standard retention period" | https://docs.snowflake.com/en/user-guide/data-time-travel ("The standard retention period is 1 day (24 hours) and is automatically enabled for all Snowflake accounts") |
| time-travel | Table version, VACUUM (DBX) | kept | https://docs.databricks.com/aws/en/delta/history |
| cloning | Clone (shared) | kept; **meaning changed**. The old meaning ("starts out sharing its data") was wrong for Databricks deep clones, which copy the data files. | https://docs.snowflake.com/en/user-guide/object-clone ; https://docs.databricks.com/aws/en/delta/clone |
| cloning | Metadata (shared) | **removed** | Databricks uses it (https://docs.databricks.com/aws/en/delta/clone: "Copies only the metadata"). Snowflake's cloning pages do not use it with this meaning. object-clone uses "metadata" only for comments and clustering keys, and tables-storage-considerations explains cloning with micro-partitions. So it fails the both-vendors rule. |
| cloning | Micro-partition (SF) | kept | https://docs.snowflake.com/en/user-guide/tables-storage-considerations ("it shares all the existing micro-partitions of the original table") |
| cloning | Deep clone (DBX) | kept | https://docs.databricks.com/aws/en/delta/clone |

## Code and step flags (notes only, nothing rewritten)

- streaming-ingestion SF code: matches the Elastic Channels tutorial (`from_table`, `get_elastic_channel`, `append_row_with_wait(row, "batch-1")`, `.result()`, `client.close(wait_for_flush=True, timeout_seconds=60)`). https://docs.snowflake.com/en/user-guide/snowpipe-streaming/snowpipe-streaming-elastic-channels-getting-started
- streaming-ingestion DBX code: matches the Zerobus overview example. https://docs.databricks.com/aws/en/ingestion/zerobus-overview
- streaming-ingestion DBX step "Each record is checked": I found no doc step for this. It may be invented. A doc-backed option is "Records become durable" (concepts page).
- ai-assisted-development SF: the steps describe CoCo in Snowsight, but the terms (Agent mode, AGENTS.md) come from CoCo Desktop. Both are doc-supported, but the column mixes two surfaces. I did not verify "You review the change and accept" for Snowsight.
- open-table-formats DBX "Transaction log" meaning names the folder `_delta_log`. The Delta overview page does not show that name. It is standard Delta Lake, but I did not find it on a fetched docs page. Option: drop "(_delta_log)" from the meaning.
- time-travel SF code: matches the doc syntax (`AT(OFFSET => ...)`, `CLONE ... AT(...)`, `UNDROP`). DBX code: `DESCRIBE HISTORY`, `TIMESTAMP AS OF` and `RESTORE TABLE ... TO TIMESTAMP AS OF` match the history page. I did not check `UNDROP TABLE` on a Databricks page in this pass.
- cloning code (both): matches the doc syntax (object-clone; delta/clone `SHALLOW CLONE ... VERSION AS OF`).
- Not re-checked in this pass: the Snowpark, PySpark, Iceberg and UniForm code, and the file-loading code.

## Owner decisions

1. "TARGET_LAG = DOWNSTREAM" is the doc's own heading, but it is a parameter, like the DATA_RETENTION_TIME_IN_DAYS term I replaced. You can keep it, or remove it and leave "Target lag" alone.
2. Both platforms now have the platform term "Agent mode" in ai-assisted-development. Both are doc-backed. Another option is to make "Agent mode" a shared term and choose different platform terms.
3. time-travel: "Standard retention period" (1 day) is placed next to the shared "Data retention". You can remove it instead, so only Query ID remains.

---

## Terms audit B: notes

Scope: masking, dashboards, semantic-layer, natural-language-questions, data-apps,
operational-database, data-sharing, cost-management, pipeline-monitoring.
Every term was checked against a page fetched today (2026-12-29). JSON changes 4 terms (3 replaced, 1 meaning reworded).

## Term table

| capability | term | result | URL |
|---|---|---|---|
| masking | Tag (shared) | kept | https://docs.snowflake.com/en/user-guide/tag-based-masking-policies ; https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/ (governed tags) |
| masking | Role (SF) | kept | https://docs.snowflake.com/en/user-guide/security-access-control-overview (standard Snowflake term; not re-fetched) |
| masking | UDF (DB) | kept | https://docs.databricks.com/aws/en/tables/row-and-column-filters ("a SQL user-defined function (UDF)") |
| masking | Account group (DB) | kept | https://docs.databricks.com/aws/en/admin/users-groups/groups |
| dashboards | App (SF) | replaced -> "Streamlit app" | https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit ("App" on its own is a general word; the docs say "Streamlit app", stored "within a Snowflake object") |
| dashboards | Owner's rights (SF) | kept | https://docs.snowflake.com/en/developer-guide/streamlit/object-management/owners-rights |
| dashboards | Dataset (DB) | kept | https://docs.databricks.com/aws/en/dashboards/ ("datasets from tables, views, or custom queries") |
| dashboards | Shared data permissions (DB) | kept | https://docs.databricks.com/aws/en/dashboards/share/share (the publish option is named "Share data permissions (default)", opposite "Individual data permissions"). See owner decision 1 |
| semantic-layer | Dimension (shared) | kept | https://docs.snowflake.com/en/user-guide/views-semantic/overview ; https://docs.databricks.com/aws/en/metric-views/ ("fields (also called dimensions)") |
| semantic-layer | Logical table (SF) | kept | https://docs.snowflake.com/en/user-guide/views-semantic/overview |
| semantic-layer | Metric (SF) | kept | same |
| semantic-layer | Measure (DB) | kept | https://docs.databricks.com/aws/en/metric-views/ |
| semantic-layer | Field (DB) | kept | https://docs.databricks.com/aws/en/uc-semantics/metric-views/yaml-reference (`fields:` is the main key; `dimensions` is "accepted as a synonym for backward compatibility") |
| natural-language-questions | Verified answer (shared) | kept, meaning reworded | https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-cowork ("Verified Answers allow data teams to add trusted responses") + https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-cowork/reference (verified-query fast path) ; https://docs.databricks.com/aws/en/genie-agents/tune-quality ("When Genie uses a trusted asset ... it provides a verified answer") |
| natural-language-questions | Orchestrator (SF) | kept | https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-cowork ("An LLM (the orchestrator) interprets intent, selects the right tools, and plans the sequence of actions") |
| natural-language-questions | Cortex Analyst (SF) | kept | https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents |
| natural-language-questions | Genie Agent (DB) | kept | https://docs.databricks.com/aws/en/genie/ ; https://docs.databricks.com/aws/en/genie-agents/concepts |
| natural-language-questions | Instructions (DB) | kept | https://docs.databricks.com/aws/en/genie-agents/concepts (plain-text notes; UI says "General instructions") |
| data-apps | Streamlit (shared) | kept | https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit ; https://docs.databricks.com/aws/en/dev-tools/databricks-apps/ ("Popular Python frameworks include Streamlit, Dash, and Gradio") |
| data-apps | Owner's rights (SF) | kept | https://docs.snowflake.com/en/developer-guide/streamlit/object-management/owners-rights |
| data-apps | Query warehouse (SF) | kept | https://docs.snowflake.com/en/developer-guide/streamlit/app-development/runtime-environments ; https://docs.snowflake.com/en/sql-reference/sql/create-streamlit (QUERY_WAREHOUSE) |
| data-apps | App service principal (DB) | replaced -> "App authorization" | https://docs.databricks.com/aws/en/dev-tools/databricks-apps/auth (the docs name the two models "App authorization" and "User authorization"; they describe "a dedicated service principal" but do not use "App service principal" as a term) |
| data-apps | User authorization (DB) | kept | same |
| operational-database | Postgres (shared) | kept | https://docs.snowflake.com/en/user-guide/snowflake-postgres/about ; https://docs.databricks.com/aws/en/oltp/projects/ |
| operational-database | Transaction (shared) | kept | https://docs.snowflake.com/en/sql-reference/transactions ; https://docs.databricks.com/aws/en/oltp/projects/architecture ("the transaction commits"). Snowflake Postgres page itself says "transactional database" |
| operational-database | Instance (SF) | kept | https://docs.snowflake.com/en/user-guide/snowflake-postgres/about |
| operational-database | Compute family (SF) | replaced -> "Instance size" | https://docs.snowflake.com/en/user-guide/snowflake-postgres/postgres-instance-sizes (page title "Instance Sizes"; tiers Burstable, Standard, Memory; "compute family" does not appear) |
| operational-database | Project (DB) | kept | https://docs.databricks.com/aws/en/oltp/projects/manage-projects ("top-level container") |
| operational-database | Branch (DB) | kept | https://docs.databricks.com/aws/en/oltp/projects/core-concepts |
| operational-database | Synced table (DB) | kept | https://docs.databricks.com/aws/en/oltp/projects/sync-tables (read-only Postgres table, updated by sync pipelines) |
| data-sharing | Share (shared) | kept | https://docs.snowflake.com/en/user-guide/data-sharing-intro ; https://docs.databricks.com/aws/en/delta-sharing/ |
| data-sharing | Provider (shared) | kept | same two pages |
| data-sharing | Listing (shared) | kept | https://docs.snowflake.com/en/user-guide/data-sharing-intro ("offer a share and additional metadata as a data product to one or more accounts") ; https://docs.databricks.com/aws/en/marketplace/create-listing (public or private-exchange listings). See owner decision 2 |
| data-sharing | Consumer (SF) | kept | https://docs.snowflake.com/en/user-guide/data-sharing-intro |
| data-sharing | Reader account (SF) | kept | same |
| data-sharing | Recipient (DB) | kept | https://docs.databricks.com/aws/en/delta-sharing/ |
| data-sharing | Activation link (DB) | kept | same ("a secure activation link") |
| cost-management | Tag (shared) | kept | https://docs.snowflake.com/en/user-guide/budgets (custom budgets add resources "using a tag") ; https://docs.databricks.com/aws/en/admin/account-settings/budgets ("scope the budget to a selection of custom tags") |
| cost-management | Threshold (shared) | kept | https://docs.snowflake.com/en/user-guide/cost-controlling ("reaches a percentage (threshold) of the spending limit") ; https://docs.databricks.com/aws/en/admin/account-settings/budgets ("up to four shared thresholds") |
| cost-management | Credit (SF) | kept | https://docs.snowflake.com/en/user-guide/cost-controlling |
| cost-management | Custom budget (SF) | kept | https://docs.snowflake.com/en/user-guide/budgets |
| cost-management | DBU (DB) | kept | https://docs.databricks.com/aws/en/resources/glossary |
| cost-management | Account console (DB) | kept | https://docs.databricks.com/aws/en/admin/account-settings/budgets |
| pipeline-monitoring | Run (shared) | kept | https://docs.snowflake.com/en/user-guide/tasks-monitor ("Monitor task runs") ; https://docs.databricks.com/aws/en/admin/workspace-settings/notification-destinations ("run event notifications") |
| pipeline-monitoring | Webhook (shared) | kept | https://docs.snowflake.com/en/user-guide/notifications/webhook-notifications ; https://docs.databricks.com/aws/en/admin/workspace-settings/notification-destinations |
| pipeline-monitoring | Task (SF) | kept | https://docs.snowflake.com/en/user-guide/tasks-monitor |
| pipeline-monitoring | Notification integration (SF) | kept | https://docs.snowflake.com/en/user-guide/notifications/webhook-notifications |
| pipeline-monitoring | Job (DB) | kept | standard Lakeflow Jobs term; not re-fetched on its own page |
| pipeline-monitoring | Notification destination (DB) | kept | https://docs.databricks.com/aws/en/admin/workspace-settings/notification-destinations (workspace admins set them up; Slack, Teams, PagerDuty, Webhook and others) |

## Changed meanings
- Verified answer: old "A question and answer the data team has checked, reused when someone asks the same thing."
  New "An answer that uses SQL the data team has checked, given when a question matches it."
  Reason: in both vendors' docs the checked thing is SQL. Databricks: trusted assets (example SQL or SQL functions). Snowflake: verified queries, with a fast path on a match. Neither stores a fixed answer to reuse.

## Steps and code to look at (not changed)
1. semantic-layer / Databricks step "Unity Catalog metric views store" has no object. Options (<= 32 chars):
   - "Unity Catalog metric views hold" (31; keeps the product highlight)
   - "A metric view stores the rules" (30; matches the Snowflake step but loses the highlight)
   Also the docs path is now /uc-semantics/metric-views/. Check that "Unity Catalog metric views" is still the current product name.
2. data-apps / Databricks step "Write it in Python or JavaScript". The docs say Python and Node.js (React, Angular, Svelte, Express) and never say JavaScript. Proposed: "Write it in Python or Node.js" (29).
3. pipeline-monitoring / Snowflake product and step "Snowsight monitoring shows runs". "Snowsight monitoring" does not appear as a product name on the task monitoring page, which only lists "View tasks in Snowsight". Worth checking whether it is a real product name.
4. semantic-layer Databricks code: `fields:` with `version: 1.1` matches the YAML reference. OK.
5. masking Databricks code: the `ALTER TABLE ... ALTER COLUMN ... SET MASK` syntax matches row-and-column-filters. OK.
6. Genie: data access is checked as the end user, and SQL runs on the author's warehouse (genie-agents/concepts). The step "SQL runs as the user" matches Genie One ("queries run as you"). OK.

## Owner decisions
1. "Shared data permissions": the UI option is named "Share data permissions (default)". "Shared" is the docs' wording in prose. Keep, or match the UI label exactly?
2. "Listing": both vendors use the term. On Databricks, listings live in Databricks Marketplace, not in OpenSharing itself. The meaning ("offered to chosen parties or on a marketplace") fits both. Keep, or drop it to keep the column on OpenSharing?
3. "Account console" meaning says account admins create budgets. Workspace admins can now also create budgets for their workspaces through Governance Hub. The current wording is still true.

---

## fix4 notes

## 1. semantic-layer.databricks
- Product name confirmed: "Unity Catalog metric views" (page H1). Docs now live at
  https://docs.databricks.com/aws/en/uc-semantics/metric-views/ (old /aws/en/metric-views/ still serves the same page).
  Quote: "Metric views are the core implementation of Unity Catalog semantics in Unity Catalog."
  Page says you create them with "SQL DDL or the Catalog Explorer UI".
- Change: step 3 "Unity Catalog metric views store" -> "Save it in Unity Catalog".
  Products unchanged.
- Trade-off: no step contains the exact product string. With the full product name (26 chars),
  every readable step went over 32 chars ("Save as Unity Catalog metric views" = 34).
  Owner option: change products to ["Metric views"] (the docs' body wording) with step 3
  "Metric views store the rules". That mirrors Snowflake's "Semantic views store the rules"
  and gets highlighted, but it drops "Unity Catalog" from the product name.

## 2. pipeline-monitoring.snowflake
- "Snowsight monitoring" is not a doc name. https://docs.snowflake.com/en/user-guide/ui-snowsight-tasks
  has a section "View task history". Quote: the Tasks page has "two tabs for viewing task history:
  Task Graphs and Task Runs" (Transformation » Tasks). The Task Runs tab filters by status such as
  "Succeeded, Failed, Cancelled, or Skipped" and "uses the Account Usage TASK_HISTORY and
  COMPLETE_TASK_GRAPHS views".
- Change: products ["Event tables", "Task history", "Alerts"]. Step 2 "Task history lists each run"
  (contains "Task history", so it is highlighted).
- Snowflake Trail: this name exists in the docs (e.g. https://docs.snowflake.com/en/developer-guide/native-apps/native-apps-observability-provider:
  "Snowflake Trail provides built-in dashboards for app performance and resource usage").
  It covers event-table telemetry, not task-run history, so I did not use it for this step.
  https://docs.snowflake.com/en/user-guide/tasks-monitor ("Monitor task runs") names no Snowsight feature.
- Summary kept. "Snowsight shows task runs and failures" matches the Task Runs tab and the Failed filter.

## 3. streaming-ingestion.databricks
- https://docs.databricks.com/aws/en/ingestion/zerobus-overview. Quotes:
  "The service validates each record against the table schema and makes accepted records durable."
  "For interfaces that provide durability acknowledgments, Zerobus Ingest acknowledges a record after it is durable."
  "The data is materialized into the table shortly afterward, typically within seconds."
- Change: step 3 "Each record is checked" -> "Validated against table schema".
  Alternative if the owner prefers durability: "Zerobus Ingest acknowledges it" (30 chars, highlighted),
  but that only holds for interfaces that send acknowledgements.

## 4. data-quality.snowflake
- "Violation action" IS a current doc term. Sources:
  https://docs.snowflake.com/en/user-guide/data-quality-actions-run-task: "To respond to a data quality issue
  programmatically, configure an EXECUTE_TASK violation action". Syntax:
  "SET ON_VIOLATION_ACTION = (TYPE = 'EXECUTE_TASK', TARGET = ...)". The page's example is
  "Example: Quarantine rows that fail a check". Its task "copies the rows that fail a check into the quarantine table".
  https://docs.snowflake.com/en/release-notes/2026/other/2026-12-01-data-quality-violation-actions
  (title "Violation actions for data quality checks"): trigger a task "such as quarantining invalid rows".
  The feature is in Preview. The summary does not mention status, so it follows the no-status rule.
- Summary kept. It is accurate as written.
- Steps checked and kept:
  - "The DMF schedule starts a check": https://docs.snowflake.com/en/user-guide/data-quality-intro
    "The DMF schedule for a table or view determines how often a DMF runs."
  - "Expectations mark pass or fail": https://docs.snowflake.com/en/user-guide/data-quality-expectations
    "An expectation lets you define criteria for whether data passes a data quality check performed by a DMF."
  - "A failure sends a notification": https://docs.snowflake.com/en/user-guide/data-quality-notifications.
    Notifications go out by email or webhook when an expectation is violated or an anomaly is detected.
    They are enabled per database.
- Validator: apply-rev.mjs only handles steps/terms/code/note. I checked the steps with it
  ("Content check passed"). I checked products by hand: the highlighted step contains "Task history".

---

## Change tracking: automatic change data feed (owner decision, 2026-12-29)

Databricks now moved from legacy change data feed (`delta.enableChangeDataFeed = true` per table) to automatic change data feed, which "doesn't require individual table configuration" and needs a Unity Catalog table with row tracking (on by default for new managed Delta tables). Same `table_changes()` API. Product label is now "Change data feed" (doc title: "Use change data feed on Databricks"). Term "AUTO CDC" dropped (explained in the write-up and note); "Row tracking" added.
Sources: https://docs.databricks.com/aws/en/tables/features/change-data-feed, https://docs.databricks.com/aws/en/delta/row-tracking

Deploy as code as its own capability: owner decided to skip it.
