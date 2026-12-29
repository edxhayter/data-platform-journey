# Deep dive detail: drafts for review

Phase 4, task 3.2. For each capability: In practice, shared key terms, and per platform the steps, platform terms and code.
File loading is the owner-approved model. Every section except In practice is optional; a capability shows only the sections listed.

## Get it in

### File loading

**In practice:** A retailer's till files land in cloud storage every few minutes and load into a sales table as they arrive.

**Key terms (both platforms):**
- *Schema evolution*: Adding new columns to a table when incoming files carry fields it doesn't have yet.

**Snowflake** (Snowpipe)
- Steps: Files land in a stage → A storage event alerts Snowpipe → Snowpipe loads each new file → Rows arrive in the table
- Terms: *Stage*: A named place in cloud storage where files wait to be loaded.; *Pipe*: The saved load instruction (a COPY INTO statement) that Snowpipe runs for each new file.
- Code (sql):

```sql
CREATE PIPE sales_pipe
  AUTO_INGEST = TRUE
AS
  COPY INTO sales
  FROM @sales_stage
  FILE_FORMAT = (TYPE = 'JSON')
  MATCH_BY_COLUMN_NAME = CASE_INSENSITIVE;
```

**Databricks** (Auto Loader)
- Steps: Files land in a volume → Auto Loader finds new files → A checkpoint records each file → Rows arrive in a Delta table
- Terms: *Volume*: A folder in cloud storage that Unity Catalog governs.; *Checkpoint*: A record of the files already processed, so a restarted load carries on where it stopped.
- Code (python):

```python
(spark.readStream
    .format("cloudFiles")
    .option("cloudFiles.format", "json")
    .option("cloudFiles.schemaLocation", "/Volumes/main/raw/meta")
    .load("/Volumes/main/raw/landing/sales")
  .writeStream
    .option("checkpointLocation", "/Volumes/main/raw/meta")
    .toTable("main.sales.orders"))
```

*Sources:* snowflake steps and code: https://docs.snowflake.com/en/user-guide/data-load-snowpipe-auto-s3; databricks steps and code: https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/

*Drafting notes:* Reference sample approved by the owner.

*Decision:* pending

### Streaming ingestion

**In practice:** A delivery firm's vans send their location every few seconds, so the control room map shows where each van is now.

**Key terms (both platforms):**
- *Producer*: The app or device that sends records into the platform.

**Snowflake** (Snowpipe Streaming)
- Steps: An app adds rows to a channel → The SDK batches and sends them → Snowpipe Streaming writes rows → Rows arrive in the table
- Terms: *Channel*: A path that carries rows from an app, through a pipe, into one table.; *Offset token*: A marker sent with rows, so the app can track which rows are committed.
- Code (python):

```python
from snowflake.ingest.streaming import StreamingIngestClient

client = StreamingIngestClient.from_table(
    client_name="van_client",
    db_name="MY_DB",
    schema_name="MY_SCHEMA",
    table_name="VAN_LOCATIONS",
    profile_json="profile.json",
)
channel = client.get_elastic_channel()
channel.append_row_with_wait({"VAN_ID": 7}, "batch-1").result()
client.close(wait_for_flush=True, timeout_seconds=60)
```

**Databricks** (Zerobus Ingest)
- Steps: A producer opens a stream → Records go to Zerobus Ingest → Each record is checked → Rows arrive in a Delta table
- Terms: *Stream*: A connection a producer opens to send records to one target table.; *Acknowledgement*: A reply that confirms a record is stored safely.
- Code (python):

```python
from zerobus.sdk.sync import ZerobusSdk
from zerobus.sdk.shared import TableProperties

sdk = ZerobusSdk(SERVER_ENDPOINT, DATABRICKS_WORKSPACE_URL)
props = TableProperties("main.fleet.van_locations")
stream = sdk.create_stream(CLIENT_ID, CLIENT_SECRET, props)
stream.ingest_record_offset({"van_id": 7, "lat": 51.5})
stream.close()
```

*Sources:* snowflake steps and code: https://docs.snowflake.com/en/user-guide/snowpipe-streaming/snowpipe-streaming-elastic-channels-getting-started; snowflake terms (channel, offset token): https://docs.snowflake.com/en/user-guide/snowpipe-streaming/data-load-snowpipe-streaming-overview; databricks steps, terms and code: https://docs.databricks.com/aws/en/ingestion/zerobus-overview

*Drafting notes:* All three sections. Code is natural here: both products are used from an SDK. Both samples are Python, cut down from the vendors' own tutorials. Snowflake sample uses Elastic Channels (the docs call these the starting point for new apps); it needs a profile.json with connection details. Databricks sample keeps the docs' upper-case placeholders (SERVER_ENDPOINT, CLIENT_ID and so on), which the reader fills in. The Zerobus 'Acknowledgement' term: docs say only some interfaces give durability acknowledgements, so the meaning stays general. Shared term 'Producer' is used by both vendors' docs.

*Decision:* pending

### Managed connectors

**In practice:** Customer records copy from the sales team's CRM into the platform every hour, bringing across only the records that changed.

**Key terms (both platforms):**
- *Connector*: A ready-made link that copies data from one kind of source.
- *Change data capture (CDC)*: Reading a database's change log to copy only new, changed or deleted rows.

**Snowflake** (Snowflake Openflow)
- Steps: Set up a deployment and runtime → Add a connector to the runtime → Choose the source and tables → Snowflake Openflow runs the flow → Rows arrive in Snowflake tables
- Terms: *Deployment*: Where data flows run: inside Snowflake, or in your own cloud account.; *Runtime*: A space inside a deployment that hosts your data flows.

**Databricks** (Lakeflow Connect)
- Steps: Create a source connection → Choose the tables to copy → Lakeflow Connect runs a pipeline → A schedule repeats the run → Rows arrive in streaming tables
- Terms: *Connection*: A Unity Catalog object that stores the login details for a source.; *Ingestion gateway*: For databases, a job that captures source changes and stages them for the pipeline.

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/user-guide/data-integration/openflow/about; databricks steps and terms: https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/

*Drafting notes:* Terms and steps only; code left out on both sides. Both products are mainly set up through a UI or wizard (Openflow also offers SQL set-up, Lakeflow Connect also offers APIs and bundles), but a minimal sample would be long and connector-specific, so code would not be the natural way in for a newcomer. Steps are general across connectors; individual connectors differ in detail. 'Choose the source and tables' on the Snowflake side is drawn from connector set-up pages in general (the overview page points to per-connector set-up), so worth an owner glance. Ingestion gateway applies to database connectors only, which the meaning states.

*Decision:* pending

## Store it

### Catalog

**In practice:** An analyst searches for 'customer', finds the right table, and sees who owns it and where its data came from.

**Key terms (both platforms):**
- *Privilege*: A right on an object, such as SELECT on a table. It is given with GRANT.
- *Lineage*: The record of which tables and jobs feed a table, and what it feeds in turn.

**Snowflake** (Snowflake Horizon Catalog)
- Steps: A new table is created → A role is granted access → Policies mask columns, hide rows → The engine applies them on query → Search Snowflake Horizon Catalog
- Terms: *Role*: A named set of privileges. Users get access through the roles they hold.; *Masking policy*: A rule that hides a column's values unless the query runs with an allowed role.; *Row access policy*: A rule that decides which rows each role can see in a table.
- Code (sql):

```sql
CREATE MASKING POLICY email_mask AS (val STRING)
  RETURNS STRING ->
  CASE WHEN CURRENT_ROLE() IN ('ANALYST') THEN val
       ELSE '*****' END;

ALTER TABLE customers MODIFY COLUMN email
  SET MASKING POLICY email_mask;
```

**Databricks** (Unity Catalog)
- Steps: A new table is created → A group is granted access → Filters hide rows, masks columns → The engine applies them on query → Search Unity Catalog
- Terms: *Catalog*: The top level of names: catalog, then schema, then table (main.sales.orders).; *Column mask*: A function that hides a column's values unless the user is in an allowed group.; *Row filter*: A function that decides which rows each user can see in a table.
- Code (sql):

```sql
CREATE FUNCTION email_mask(email STRING)
  RETURN CASE WHEN is_account_group_member('analysts')
    THEN email ELSE '*****' END;

ALTER TABLE customers ALTER COLUMN email
  SET MASK email_mask;
```

*Sources:* snowflake steps and code: https://docs.snowflake.com/en/user-guide/security-column-ddm-use; snowflake steps (catalog, search, lineage): https://docs.snowflake.com/en/user-guide/snowflake-horizon; databricks steps and code: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks/manually-apply; databricks steps (filters and masks): https://docs.databricks.com/aws/en/tables/row-and-column-filters

*Drafting notes:* All sections included. Code shows a column mask on each side because the capability summary says access rules are set once in the catalog and applied wherever data is queried; both snippets follow the vendor doc examples (Snowflake CURRENT_ROLE() IN (...), Databricks is_account_group_member). Steps are kept parallel, one highlighted product step per side (the search step). Snowflake grants privileges to roles; Databricks grants to users, groups or service principals, hence 'role' vs 'group' in step 2. Databricks search happens in Catalog Explorer (part of the workspace UI over Unity Catalog); 'Search Unity Catalog' is a simplification.

*Decision:* pending

### Open table formats

**In practice:** A separate machine learning tool reads the data team's tables straight from cloud storage, with no copy to keep in step.

**Key terms (both platforms):**
- *Parquet*: The open file format that holds the data rows of both Iceberg and Delta Lake tables.
- *Iceberg REST catalog*: A standard interface that lets any engine find Iceberg tables and get access to them.

**Snowflake** (Apache Iceberg tables)
- Steps: Apache Iceberg tables are made → Data is stored as Parquet files → Metadata files track each change → Engines connect to Horizon
- Terms: *External volume*: A named link to your own cloud storage, where Snowflake writes the table's files.; *Catalog integration*: A link to another Iceberg catalog, for tables that a different catalog manages.
- Code (sql):

```sql
CREATE ICEBERG TABLE my_table (id INT, name STRING)
  CATALOG = 'SNOWFLAKE'
  EXTERNAL_VOLUME = 'my_ext_vol'
  BASE_LOCATION = 'my_table';
```

**Databricks** (Delta Lake, UniForm, Managed Iceberg tables)
- Steps: A Delta Lake table is created → Data is stored as Parquet files → UniForm adds Iceberg metadata → Engines connect to Unity Catalog
- Terms: *Transaction log*: The folder of files (_delta_log) that records every change to a Delta table.; *Managed table*: A table whose files Unity Catalog stores and looks after for you.
- Code (sql):

```sql
CREATE TABLE main.sales.my_table (id INT, name STRING)
TBLPROPERTIES (
  'delta.columnMapping.mode' = 'id',
  'delta.enableIcebergCompatV2' = 'true',
  'delta.universalFormat.enabledFormats' = 'iceberg'
);
```

*Sources:* snowflake steps and code: https://docs.snowflake.com/en/user-guide/tables-iceberg-create; snowflake step 4 (Horizon Iceberg REST catalog): https://docs.snowflake.com/en/user-guide/tables-iceberg-access-using-external-query-engine-snowflake-horizon; databricks steps and code: https://docs.databricks.com/aws/en/delta/uniform; databricks step 4 and managed Iceberg: https://docs.databricks.com/aws/en/iceberg/

*Drafting notes:* All sections included. Databricks steps and code follow the Delta Lake plus UniForm path (two highlighted product steps); managed Iceberg tables are not shown in steps or code, only in the write-up. Owner may prefer the managed Iceberg path instead, which would match Snowflake more closely (both read and write from other engines; UniForm gives Iceberg reads only). Snowflake code uses an external volume because the example is about reading straight from your cloud storage; Snowflake docs also offer Snowflake storage (EXTERNAL_VOLUME = 'SNOWFLAKE_MANAGED' or default), so an external volume is not always needed, hence it is a term rather than a step. Databricks code uses IcebergCompatV2 as in the UniForm doc example; the doc also mentions IcebergCompatV3 for Iceberg v3. 'Engines connect to Horizon' says Horizon rather than the full product name to fit 32 characters, so it is not highlighted. Snowflake has one highlighted step.

*Decision:* pending

## Keep it fresh

### Declarative pipelines

**In practice:** A daily sales summary is written once as a query, and the platform refreshes it as new orders arrive, with no schedule to maintain.

**Key terms (both platforms):**
- *Incremental refresh*: Updating a table with only the rows that changed since the last update.
- *Full refresh*: Rebuilding the whole table from its query.

**Snowflake** (Dynamic Tables)
- Steps: Write the table as a query → Set a target lag and warehouse → Dynamic Tables map dependencies → Refreshes keep within the lag
- Terms: *Target lag*: The longest time a dynamic table may fall behind its source tables.; *DOWNSTREAM lag*: A setting that refreshes a table only when the tables that read from it refresh.
- Code (sql):

```sql
CREATE DYNAMIC TABLE daily_sales
  TARGET_LAG = '1 hour'
  WAREHOUSE = my_wh
AS
  SELECT order_date, SUM(amount) AS total
  FROM orders
  GROUP BY order_date;
```

**Databricks** (Lakeflow pipelines)
- Steps: Write tables in SQL or Python → Lakeflow pipelines map the graph → Streaming tables add new rows → Materialized views stay current
- Terms: *Streaming table*: A table that takes in each new record once, for data that keeps arriving.; *Materialized view*: A table that stores a query result and updates it when its sources change.; *Flow*: The step that reads a source, applies your logic and writes to a table.
- Code (sql):

```sql
CREATE OR REFRESH STREAMING TABLE orders
AS SELECT * FROM STREAM read_files(
  '/Volumes/main/raw/orders', format => 'json');

CREATE OR REFRESH MATERIALIZED VIEW daily_sales
AS SELECT order_date, SUM(amount) AS total
FROM orders
GROUP BY order_date;
```

*Sources:* snowflake steps and code: https://docs.snowflake.com/en/sql-reference/sql/create-dynamic-table; databricks steps and terms: https://docs.databricks.com/aws/en/ldp/concepts; databricks code: https://docs.databricks.com/aws/en/ldp/developer/ldp-sql-ref-create-streaming-table

*Drafting notes:* All sections. Code is natural on both sides (each is defined by a SQL statement). Snowflake code is one dynamic table; Databricks code shows a streaming table feeding a materialized view because the platform write-up names streaming tables, so it is two statements (8 lines vs 7). If the owner wants strict parity, the Databricks code can drop to the materialized view alone. Databricks code runs inside a pipeline's source file, not as a standalone query. Incremental refresh of Databricks materialized views needs serverless compute (not stated on the page). Snowflake TARGET_LAG minimum is 60 seconds.

*Decision:* pending

### Change tracking

**In practice:** Of ten million customer rows, two hundred changed overnight, so the morning job processes those two hundred instead of the whole table.

**Key terms (both platforms):**
- *Change data capture (CDC)*: Recording each insert, update and delete so other steps can apply the same changes.

**Snowflake** (Streams)
- Steps: Create a stream on a table → Streams bookmark a start point → A query returns changed rows → Using it in DML moves the mark
- Terms: *Offset*: The bookmark in a table's history that a stream reads changes from.; *METADATA$ACTION*: A stream column that shows whether a row was inserted or deleted.; *METADATA$ISUPDATE*: A stream column set to TRUE when a delete and insert pair is an update.
- Code (sql):

```sql
CREATE STREAM customers_stream ON TABLE customers;

INSERT INTO customer_changes
  SELECT id, name, METADATA$ACTION, METADATA$ISUPDATE
  FROM customers_stream;
```

**Databricks** (Delta change data feed)
- Steps: Delta change data feed is on → Each commit logs row changes → Read changes from a version → Rows carry a change type
- Terms: *_change_type*: A column that labels each row insert, update_preimage, update_postimage or delete.; *Table version*: A numbered snapshot of a Delta table, made by each change to it.; *AUTO CDC*: A Lakeflow pipelines statement that applies incoming changes to a target table.
- Code (sql):

```sql
ALTER TABLE customers
  SET TBLPROPERTIES (delta.enableChangeDataFeed = true);

INSERT INTO customer_changes
  SELECT id, name, _change_type, _commit_version
  FROM table_changes('customers', 5);
```

*Sources:* snowflake steps, terms and code: https://docs.snowflake.com/en/user-guide/streams-intro; databricks steps, terms and code: https://docs.databricks.com/aws/en/tables/features/change-data-feed; databricks AUTO CDC term: https://docs.databricks.com/aws/en/ldp/cdc

*Drafting notes:* All sections. Both codes enable tracking then copy the changed rows into another table, for parity. Worth the owner's attention: (1) A Snowflake stream moves its bookmark only when read inside DML (a plain SELECT does not), which is why the Snowflake code uses INSERT. (2) table_changes takes a start version (5 here, a placeholder); it keeps no bookmark, so the reader tracks the version (or uses a streaming read with a checkpoint). (3) Databricks docs now describe 'automatic change data feed' on Databricks Runtime 19+ with row tracking, needing no table property; the TBLPROPERTIES route is labelled 'legacy' but still documented. The step 'Delta change data feed is on' is worded to cover both. If the owner prefers, the ALTER TABLE lines could be dropped, but then the code only works on eligible tables. (4) In a Snowflake stream an update appears as a DELETE and INSERT pair with METADATA$ISUPDATE = TRUE; in Databricks it appears as update_preimage and update_postimage rows.

*Decision:* pending

### Orchestration

**In practice:** At two every morning new files load, the clean-up step runs after, and the sales dashboard refreshes only when both have finished.

**Key terms (both platforms):**
- *Cron expression*: A short text pattern that sets a schedule, such as 2am every day.
- *Dependency*: A rule that one step starts only after another step finishes.

**Snowflake** (Tasks)
- Steps: Write SQL or call a procedure → Tasks run it on a schedule → AFTER links tasks into a graph → A stream can trigger a task
- Terms: *Task graph*: A set of tasks linked so each runs after the tasks before it.; *Root task*: The first task in a graph, which holds the schedule.; *Serverless task*: A task with no warehouse set, so Snowflake manages its compute.
- Code (sql):

```sql
CREATE TASK load_task
  SCHEDULE = 'USING CRON 0 2 * * * Europe/London'
AS CALL load_sales();

CREATE TASK clean_task
  AFTER load_task
AS CALL clean_sales();

ALTER TASK clean_task RESUME;
ALTER TASK load_task RESUME;
```

**Databricks** (Lakeflow Jobs)
- Steps: Add tasks to a job → Set which tasks depend on which → Pick a schedule or trigger → Lakeflow Jobs run the graph
- Terms: *Task*: One unit of work in a job, such as a notebook or a pipeline.; *Trigger*: The condition that starts a job, such as new files or a table update.
- Code (python):

```python
from databricks.sdk import WorkspaceClient
from databricks.sdk.service import jobs as j
WorkspaceClient().jobs.create(
    name="nightly_sales",
    schedule=j.CronSchedule(quartz_cron_expression="0 0 2 * * ?",
                            timezone_id="Europe/London"),
    tasks=[
        j.Task(task_key="load",
               notebook_task=j.NotebookTask(notebook_path="/load")),
        j.Task(task_key="clean",
               depends_on=[j.TaskDependency(task_key="load")],
               notebook_task=j.NotebookTask(notebook_path="/clean"))])
```

*Sources:* snowflake steps, terms and code: https://docs.snowflake.com/en/sql-reference/sql/create-task; databricks steps and terms: https://docs.databricks.com/aws/en/jobs/; databricks code (field names): https://docs.databricks.com/api/workspace/jobs/create; databricks code (Python SDK imports): https://docs.databricks.com/aws/en/dev-tools/sdk-python

*Drafting notes:* All sections. Both codes build the same two-step graph: load at 2am London time, then clean after it. Worth the owner's attention: Snowflake tasks are made in SQL, so code is natural there. Lakeflow Jobs are most often built in the UI (or YAML bundles, which the code box cannot show), so the Databricks code uses the Python SDK; the owner may prefer to drop code on both sides for this capability. Snowflake: new tasks are created suspended, hence the RESUME lines (children first); omitting WAREHOUSE makes them serverless. Databricks: notebook tasks with no cluster set assume serverless jobs compute is on in the workspace. SDK class and field names (CronSchedule, Task, TaskDependency, NotebookTask, depends_on) are checked against the Jobs API field list; Snowflake triggered tasks (WHEN SYSTEM$STREAM_HAS_DATA) and Databricks trigger types (file arrival, table update, periodic, continuous) are verified on the linked pages.

*Decision:* pending

## Prepare it

### Data quality rules

**In practice:** A check finds orders with no customer ID, and the data team gets an alert before the numbers reach the finance report.

**Key terms (both platforms):**
- *Expectation*: A rule that data must meet. Data that fails the rule is recorded as a violation.

**Snowflake** (Data metric functions)
- Steps: Rows land in a table → The DMF schedule starts a check → Data metric functions measure → Expectations mark pass or fail → A failure sends a notification
- Terms: *Data metric function (DMF)*: A function that measures one thing about a table, such as the count of blank values.; *DMF schedule*: How often the checks on a table run, for example hourly or each time the table changes.
- Code (sql):

```sql
ALTER TABLE orders
  SET DATA_METRIC_SCHEDULE = 'TRIGGER_ON_CHANGES';

ALTER TABLE orders
  ADD DATA METRIC FUNCTION SNOWFLAKE.CORE.NULL_COUNT
    ON (customer_id)
  EXPECTATION no_blank_ids (VALUE = 0);
```

**Databricks** (Pipeline expectations)
- Steps: A pipeline reads new rows → Pipeline expectations test rows → Bad rows: keep, drop or fail → Counts go to the event log
- Terms: *Violation action*: What happens to a row that fails: keep it (warn), drop it, or stop the update (fail).; *Event log*: The pipeline's record of each update, with counts of rows that passed and failed each rule.
- Code (sql):

```sql
CREATE OR REFRESH STREAMING TABLE orders_clean (
  CONSTRAINT has_customer
    EXPECT (customer_id IS NOT NULL)
    ON VIOLATION DROP ROW
)
AS SELECT * FROM STREAM(orders_raw);
```

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/user-guide/data-quality-intro; snowflake code (schedule and DMF): https://docs.snowflake.com/en/user-guide/data-quality-working; snowflake code (expectation clause): https://docs.snowflake.com/en/user-guide/data-quality-expectations; databricks steps, terms and code: https://docs.databricks.com/aws/en/ldp/expectations

*Drafting notes:* All sections included: both sides are set up in code (SQL on both). One shared term: both platforms use the word 'expectation'. Snowflake code is assembled from the documented ALTER TABLE grammar (ADD DATA METRIC FUNCTION ... ON (...) EXPECTATION name (VALUE = 0)); the docs show the same clause on ALTER VIEW, not this exact table statement. Databricks code only runs inside a Lakeflow pipeline, not as a standalone query. Step 3 on Databricks ('Bad rows: keep, drop or fail') is terse to fit 32 characters; 'fail' stops the whole update, which the term meaning explains. Snowflake step 5 says notification; the docs page 'Send notifications for failed quality checks' covers this but I did not read it in full.

*Decision:* pending

### Python on the platform

**In practice:** A Python sales forecast runs on the platform's compute against two years of orders, without downloading the data to a laptop.

**Key terms (both platforms):**
- *DataFrame*: A table of rows and named columns that you filter, join and sum in code.
- *Lazy evaluation*: Code describes the work first. The work runs only when you ask for a result or save it.

**Snowflake** (Snowpark)
- Steps: Write DataFrame code in Python → Snowpark turns it into SQL → A warehouse runs the SQL → Results save to a table
- Terms: *Session*: Your connection to Snowflake. Snowpark code uses it to read tables and run work.; *Stored procedure*: Saved code, such as a Python function, that runs inside Snowflake when called.
- Code (python):

```python
import snowflake.snowpark as snowpark
from snowflake.snowpark.functions import col, sum as sum_

def main(session: snowpark.Session):
    totals = (session.table("orders")
        .filter(col("status") == "SHIPPED")
        .group_by("region")
        .agg(sum_("amount").alias("total")))
    totals.write.mode("overwrite").save_as_table("region_totals")
    return totals
```

**Databricks** (PySpark)
- Steps: Write DataFrame code in Python → PySpark sends it to Spark → Spark splits work across nodes → Results save to a table
- Terms: *Action*: A call, such as count or saveAsTable, that makes Spark run the work.; *pandas API on Spark*: Lets pandas-style code run across many machines on Databricks.
- Code (python):

```python
from pyspark.sql import functions as F

totals = (spark.read.table("main.sales.orders")
    .filter(F.col("status") == "SHIPPED")
    .groupBy("region")
    .agg(F.sum("amount").alias("total")))
totals.write.mode("overwrite").saveAsTable("main.sales.region_totals")
```

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/developer-guide/snowpark/index; snowflake code (Python worksheet handler): https://docs.snowflake.com/en/developer-guide/snowpark/python/python-worksheets; databricks steps, terms and code: https://docs.databricks.com/aws/en/pyspark/

*Drafting notes:* All sections included: writing code is how this capability is used. Both code samples do the same job (filter shipped orders, total by region, save a table). Snowflake code is a Snowsight Python worksheet (main(session) handler; default return type Table, so returning the DataFrame is valid). Databricks code assumes a notebook, where the 'spark' session is already defined. Snowflake step 'A warehouse runs the SQL' reflects Snowpark pushing work down as SQL to a virtual warehouse; stored procedures and UDFs run Python inside Snowflake too, which the write-up already covers. 'Lazy evaluation' is shared: Databricks PySpark docs define it; Snowpark DataFrames are also lazily evaluated (Snowpark docs), not re-fetched this session.

*Decision:* pending

### AI-assisted development

**In practice:** An engineer asks the assistant why a query fails; it explains the error, suggests a fix and waits for approval before running it.

**Key terms (both platforms):**
- *Context*: The files, tables and metadata the assistant reads before it answers.
- *Skill*: Saved instructions for a repeated task. The assistant uses them when the task comes up.

**Snowflake** (Snowflake CoCo)
- Steps: Ask Snowflake CoCo in Snowsight → It reads your open file → Snowflake CoCo writes the code → You review the change and accept
- Terms: *Agent mode*: A CoCo Desktop mode that completes a task of several steps on its own.; *AGENTS.md*: A file in your project that gives the CoCo command-line tool standing instructions.

**Databricks** (Genie Code)
- Steps: Ask Genie Code in a notebook → It reads Unity Catalog metadata → Genie Code plans and runs code → It fixes errors from cell output
- Terms: *Instructions*: User or workspace guidance that Genie Code follows in its answers.; *Lineage*: Unity Catalog's record of which tables and code feed each table.

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code; databricks steps and terms: https://docs.databricks.com/aws/en/genie-code/

*Drafting notes:* Steps and terms only. Code left out on both sides: you use these assistants by talking to them in the editor, not by writing setup code. Snowflake step 4 refers to the Snowsight diff view where you review and accept suggested changes. Databricks does not get an equivalent approval step because, by default, an AI classifier approves Genie Code's tool actions (you can switch to approving each action yourself); the capability summary already mentions approval. Owner may want to check: 'You review the change and accept' (Snowflake) versus 'It fixes errors from cell output' (Databricks) describe different moments, both documented. Snowflake 'You review the change and accept' is 32 characters.

*Decision:* pending

## Query and protect it

### Warehouse

**In practice:** Fifty people open the sales dashboard at nine on Monday; the warehouse adds compute to keep up, then switches off when the queries stop.

**Key terms (both platforms):**
- *Cluster*: A set of compute machines that work as one to run queries.
- *Concurrency*: How many queries run at the same time.

**Snowflake** (Virtual warehouses, Adaptive warehouses)
- Steps: A query arrives → An idle warehouse auto-resumes → Virtual warehouses run the query → More clusters start when busy → It auto-suspends when idle
- Terms: *Auto-suspend*: The number of idle seconds before the warehouse switches itself off.; *Credit*: The unit Snowflake uses to measure and bill compute use.

**Databricks** (SQL warehouses)
- Steps: A query arrives → A stopped warehouse starts → SQL warehouses run the query → More clusters start when busy → It auto-stops when idle
- Terms: *Auto stop*: The number of idle minutes before the warehouse switches itself off.; *DBU*: Databricks unit: the unit Databricks uses to measure and bill compute use.

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/sql-reference/sql/create-warehouse; snowflake steps (multi-cluster): https://docs.snowflake.com/en/user-guide/warehouses-multicluster; databricks steps and terms: https://docs.databricks.com/aws/en/compute/sql-warehouse/create

*Drafting notes:* Terms, steps and platform terms included. Code left out on both sides: Databricks has no SQL statement to create a SQL warehouse (it is made in the UI, the REST API or Terraform), so a fair pair is not possible; Snowflake CREATE WAREHOUSE alone would break the pairing rule. Steps describe the common multi-cluster path; the 'More clusters' step needs max clusters above 1 (Snowflake Enterprise edition or higher). Adaptive warehouses are not named in the steps; the note covers them. Auto-suspend is set in seconds on Snowflake and auto stop in minutes on Databricks (both checked in the docs).

*Decision:* pending

### Time travel

**In practice:** On Tuesday someone deletes last month's orders by mistake; the team looks at the table as it was on Monday and restores it.

**Key terms (both platforms):**
- *Retention period*: How long past versions of data are kept, so you can go back to them.

**Snowflake** (Time Travel, Fail-safe)
- Steps: Time Travel keeps changed data → Query AT or BEFORE a point → Clone that point to restore → UNDROP returns dropped tables → Fail-safe holds 7 more days
- Terms: *Query ID*: The unique ID of a statement. BEFORE uses it to show data just before that statement ran.; *DATA_RETENTION_TIME_IN_DAYS*: The setting that controls how many days of Time Travel a table keeps.
- Code (sql):

```sql
-- See the table as it was 24 hours ago
SELECT * FROM orders AT(OFFSET => -60*60*24);

-- Keep that state as a new table
CREATE TABLE orders_restored CLONE orders
  AT(OFFSET => -60*60*24);

-- Bring back a dropped table
UNDROP TABLE orders;
```

**Databricks** (Table history, RESTORE, UNDROP)
- Steps: Each change adds a version → Table history lists versions → Query a version or timestamp → RESTORE rolls the table back → UNDROP returns dropped tables
- Terms: *Table version*: A numbered snapshot of the table, made each time data changes.; *VACUUM*: A command that removes old data files. Time travel cannot go back past them.
- Code (sql):

```sql
-- List the versions of the table
DESCRIBE HISTORY orders;

-- See the table as it was on a date
SELECT * FROM orders TIMESTAMP AS OF '2026-12-28';

-- Roll the table back, or bring back a dropped one
RESTORE TABLE orders TO TIMESTAMP AS OF '2026-12-28';
UNDROP TABLE orders;
```

*Sources:* snowflake steps, terms and code: https://docs.snowflake.com/en/user-guide/data-time-travel; snowflake Fail-safe step: https://docs.snowflake.com/en/user-guide/data-failsafe; databricks steps, terms and code: https://docs.databricks.com/aws/en/tables/history; databricks UNDROP: https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-undrop-table

*Drafting notes:* All sections included; writing SQL is how both platforms use this. Snowflake docs describe no in-place roll-back of an existing table, so the Snowflake steps and code restore by cloning the past state into a new table (the docs' own pattern). The DATA_RETENTION_TIME_IN_DAYS term is 27 characters and fits the limit; swap for 'Retention time' if the owner prefers plain words. The Databricks VACUUM term uses the history page's statement that time travel needs both log and data files kept (deletedFileRetentionDuration, 7 days by default). UNDROP in Databricks needs a Unity Catalog managed table.

*Decision:* pending

### Efficient cloning

**In practice:** Before changing how revenue is worked out, an engineer clones the live tables and tests the change on real data, leaving the original untouched.

**Key terms (both platforms):**
- *Clone*: A new table that starts out sharing its data with the original table.
- *Metadata*: Data about data, such as which files make up a table.

**Snowflake** (Zero-copy cloning)
- Steps: Zero-copy cloning makes a copy → The clone shares stored data → Changes to it are stored apart → The original stays untouched
- Terms: *Micro-partition*: One of the small storage blocks a table is made of. A clone shares them.
- Code (sql):

```sql
-- Copy a whole database for testing
CREATE DATABASE dev_db CLONE prod_db;

-- Copy a table as it was one hour ago
CREATE TABLE revenue_test CLONE revenue
  AT(OFFSET => -3600);
```

**Databricks** (Shallow clone)
- Steps: Shallow clone copies metadata → It points at source data files → New writes go to new files → The source table is unchanged
- Terms: *Deep clone*: A clone that also copies the data files, so it does not depend on the source.
- Code (sql):

```sql
-- Copy a table for testing
CREATE TABLE revenue_test SHALLOW CLONE revenue;

-- Copy a table as it was at version 3
CREATE TABLE revenue_v3 SHALLOW CLONE revenue VERSION AS OF 3;
```

*Sources:* snowflake steps, terms and code: https://docs.snowflake.com/en/user-guide/object-clone; snowflake micro-partition term: https://docs.snowflake.com/en/user-guide/tables-storage-considerations; snowflake AT clause: https://docs.snowflake.com/en/user-guide/data-time-travel; databricks steps, terms and code: https://docs.databricks.com/aws/en/tables/operations/clone

*Drafting notes:* All sections included; a clone is made with one SQL statement on both platforms. Snowflake code shows a database clone because the summary says Snowflake clones whole databases; Databricks clones table by table, so its code shows tables only. Worth the owner's attention: the Databricks clone page says that if VACUUM runs on the source, a shallow clone can no longer read the removed files (described for Hive metastore; Unity Catalog has a separate page I did not fully check). Not added to the content, since it is a caveat and the note field is not ours to change. Unity Catalog managed tables need Databricks Runtime 13.3 LTS or above for shallow clone (release detail, kept out).

*Decision:* pending

### Masking and row filters

**In practice:** Everyone queries the same staff table, but only HR sees salaries, and each manager sees only the rows for their own team.

**Key terms (both platforms):**
- *Tag*: A label on a column, such as PII, that rules can match.

**Snowflake** (Masking policies, Row access policies, Tag-based masking)
- Steps: Write the rule as a policy → Masking policies hide values → Row access policies pick rows → Each query checks the user role
- Terms: *Role*: A named set of access rights. Policies often check the role of the person querying.
- Code (sql):

```sql
CREATE MASKING POLICY email_mask AS (val STRING)
  RETURNS STRING ->
  CASE
    WHEN CURRENT_ROLE() IN ('HR') THEN val
    ELSE '*****'
  END;

ALTER TABLE staff MODIFY COLUMN email
  SET MASKING POLICY email_mask;
```

**Databricks** (Row filters and column masks, ABAC policies)
- Steps: Write the rule as a function → Attach it as a mask or filter → ABAC policies apply it by tag → Each query checks the user
- Terms: *UDF*: User-defined function: SQL code that returns the masked value, or decides if a row shows.; *Account group*: A named set of users. Rules often check if the person querying is a member.
- Code (sql):

```sql
CREATE FUNCTION email_mask(email STRING)
  RETURN CASE
    WHEN is_account_group_member('hr') THEN email
    ELSE '*****'
  END;

ALTER TABLE staff ALTER COLUMN email SET MASK email_mask;
```

*Sources:* snowflake steps, terms and code: https://docs.snowflake.com/en/user-guide/security-column-ddm-use; snowflake row access step: https://docs.snowflake.com/en/user-guide/security-row-intro; databricks steps, terms and code: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks/manually-apply; databricks ABAC step: https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/

*Drafting notes:* All sections included. Both code samples show a column mask on an email column, following each vendor's own example (Snowflake email_mask with CURRENT_ROLE; Databricks ssn_mask with is_account_group_member), so the two sides match. Row filters are named in steps but not in code, to stay inside 12 lines. Databricks has 1 highlighted step: the product name 'Row filters and column masks' is too long to sit in a 32-character step with a verb. The ABAC page confirms policies use governed tags and apply automatically at catalog or schema level.

*Decision:* pending

## Use it

### Dashboards

**In practice:** Store managers open a weekly dashboard of sales against target, without writing a query or asking an analyst.

**Snowflake** (Streamlit in Snowflake)
- Steps: Write an app in Python → Streamlit in Snowflake runs it → Queries run on a warehouse → Chosen roles open the app
- Terms: *App*: A Streamlit app stored as a Snowflake object, with its Python code and settings.; *Owner's rights*: The app runs queries with its owner's role, so viewers need no direct table access.

**Databricks** (AI/BI dashboards)
- Steps: Datasets query tables or views → Add charts in AI/BI dashboards → Publish the dashboard → Viewers open or subscribe
- Terms: *Dataset*: A table, view or SQL query that supplies data to the dashboard's charts.; *Shared data permissions*: A publish setting where viewers see data through the publisher's access, not their own.

*Sources:* snowflake steps: https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit; snowflake terms (owner's rights): https://docs.snowflake.com/en/developer-guide/streamlit/object-management/owners-rights; databricks steps: https://docs.databricks.com/aws/en/dashboards/; databricks terms (data permissions): https://docs.databricks.com/aws/en/dashboards/share/share

*Drafting notes:* Steps and platform terms on both sides. No shared terms: the two products use different words. No code on either side: AI/BI dashboards are built in the UI, and the pairing rule then rules out Streamlit code too. 'Queries run on a warehouse' is the warehouse runtime default; Streamlit in Snowflake can also use a container runtime. Owner's rights is the default model; container-runtime apps can use restricted caller's rights instead. The Databricks permission term is checked against the main Databricks docs; one Microsoft Learn page describes the two options the other way round.

*Decision:* pending

### Semantic layer

**In practice:** 'Active customer' is defined once, so the dashboard, the AI assistant and the monthly report all count the same customers.

**Key terms (both platforms):**
- *Dimension*: A column used to group or filter results, such as region or month.

**Snowflake** (Semantic views)
- Steps: Choose the tables to describe → Define dimensions and metrics → Semantic views store the rules → AI and BI tools query it
- Terms: *Logical table*: A table in the semantic view, usually one business thing such as customers or orders.; *Metric*: A calculation over rows, such as total revenue, defined once in the semantic view.
- Code (sql):

```sql
CREATE SEMANTIC VIEW sales_sv
  TABLES (orders AS my_db.sales.orders PRIMARY KEY (order_id))
  DIMENSIONS (orders.order_region AS orders.region)
  METRICS (orders.total_sales AS SUM(orders.amount));
```

**Databricks** (Unity Catalog metric views)
- Steps: Pick a source table or query → Define fields and measures → Unity Catalog metric views store → Queries ask via MEASURE()
- Terms: *Measure*: A calculation, such as total revenue, that a query can group by any field.; *Field*: The metric view word for a dimension. The YAML also accepts 'dimensions'.
- Code (sql):

```sql
CREATE VIEW main.sales.sales_metrics
WITH METRICS LANGUAGE YAML AS $$
version: 1.1
source: main.sales.orders
fields:
  - name: region
    expr: region
measures:
  - name: total_sales
    expr: SUM(amount)
$$;
```

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/user-guide/views-semantic/overview; snowflake code: https://docs.snowflake.com/en/sql-reference/sql/create-semantic-view; databricks steps and terms: https://docs.databricks.com/aws/en/uc-semantics/metric-views; databricks code: https://docs.databricks.com/aws/en/uc-semantics/metric-views/create; databricks fields keyword and MEASURE(): https://docs.databricks.com/aws/en/uc-semantics/metric-views/yaml-reference

*Drafting notes:* All sections included: both platforms define the layer in code (SQL on Snowflake, SQL with embedded YAML on Databricks), and both also offer a UI (Semantic View Autopilot / Semantic Studio; Catalog Explorer). Shared term 'Dimension'; the metric/measure words differ, so they sit under each platform. Snowflake code follows the documented syntax (single table, no RELATIONSHIPS or FACTS is allowed by the syntax) but was not run. Databricks code follows the documented 'fields' keyword and version 1.1; not run. The Databricks product name is 26 characters, so its highlighted step is short ('Unity Catalog metric views store'); the owner may want other wording.

*Decision:* pending

### Natural-language questions

**In practice:** A sales manager types 'which regions missed target last quarter?' and gets a chart back, without waiting for an analyst.

**Key terms (both platforms):**
- *Verified answer*: A question and answer the data team has checked, reused when someone asks the same thing.

**Snowflake** (Snowflake CoWork)
- Steps: Ask in Snowflake CoWork → The agent plans the steps → Cortex Analyst writes the SQL → Answer comes back with sources
- Terms: *Orchestrator*: The AI model that reads the question, chooses tools and plans the steps.; *Cortex Analyst*: The tool that turns a question into SQL, using a semantic view.

**Databricks** (Genie One, Genie Agents)
- Steps: Ask in Genie One → It finds a matching agent → SQL runs as the user → Answer comes back with sources
- Terms: *Genie Agent*: A chat space for one subject area, with tables, example SQL and instructions chosen by analysts.; *Instructions*: Plain-text notes that teach a Genie Agent the organisation's own terms.

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-cowork; databricks steps: https://docs.databricks.com/aws/en/genie-one/; databricks terms: https://docs.databricks.com/aws/en/genie-agents/

*Drafting notes:* Steps and terms on both sides. No code: business users drive both products through a chat UI. Shared term 'Verified answer': both vendors use the phrase, but neither page read explains in detail how verified answers are matched to new questions, so the 'reused when someone asks the same thing' wording is a reasonable plain reading, not a quoted definition. The Genie One page says it 'finds a relevant Genie Agent or data asset' without explaining how. Cortex Analyst is not in the Snowflake products list, so its step is not highlighted.

*Decision:* pending

### Data apps

**In practice:** The finance team adjusts next quarter's forecast in a small form app, which saves the changes straight to a table.

**Key terms (both platforms):**
- *Streamlit*: An open-source Python library that turns a short script into a web app.

**Snowflake** (Streamlit in Snowflake)
- Steps: Write the app in Python → Streamlit in Snowflake runs it → It runs with owner's rights → Roles give viewers access
- Terms: *Owner's rights*: The app reads data with the privileges of the role that owns it, not the viewer's.; *Query warehouse*: The warehouse that runs the app's SQL queries.
- Code (python):

```python
import streamlit as st
from snowflake.snowpark.context import get_active_session

session = get_active_session()
df = session.table("forecast").to_pandas()
st.dataframe(df)
```

**Databricks** (Databricks Apps)
- Steps: Write it in Python or JavaScript → Databricks Apps runs it → It runs as app or as user → Users get CAN USE permission
- Terms: *App service principal*: An identity Databricks creates for each app. All users share its permissions.; *User authorization*: The app acts with the signed-in user's own Unity Catalog permissions.
- Code (python):

```python
import streamlit as st
from databricks import sql
from databricks.sdk.core import Config
cfg = Config()
conn = sql.connect(
    server_hostname=cfg.host,
    http_path="/sql/1.0/warehouses/my_warehouse_id",
    credentials_provider=lambda: cfg.authenticate,
)
with conn.cursor() as cur:
    cur.execute("SELECT * FROM main.finance.forecast")
    st.dataframe(cur.fetchall_arrow().to_pandas())
```

*Sources:* snowflake steps: https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit; snowflake steps (query warehouse): https://docs.snowflake.com/en/sql-reference/sql/create-streamlit; snowflake owner's rights: https://docs.snowflake.com/en/developer-guide/streamlit/object-management/owners-rights; databricks steps and terms: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/key-concepts; databricks code: https://docs.databricks.com/aws/en/dev-tools/databricks-apps/tutorial-streamlit

*Drafting notes:* All sections. Code is the app itself, a Streamlit script that shows a table, since writing that script is how you use the capability. Owner, please look at: (1) the Databricks code is longer (12 lines against 6) only because the app has to open its own SQL warehouse connection, while Snowflake hands the app a session. A reader could take length as 'simpler'. The other choice is to drop code on both sides. (2) The Databricks code follows the official Streamlit tutorial (sql.connect with Config and cfg.authenticate), checked through search snippets, not a full page read. The tutorial puts @st.cache_resource on the connection; I left it out for length. (3) 'CAN USE' is how the permission shows in the UI; the API spells it CAN_USE. (4) I did not fetch the owner's-rights page in full; the overview page links it as 'apps run with the owner's privileges'.

*Decision:* pending

### Operational database

**In practice:** A booking website saves and updates thousands of reservations an hour in a Postgres database run on the same platform as its analytics.

**Key terms (both platforms):**
- *Postgres*: A widely used open-source database built for apps that save and update records.
- *Transaction*: A group of changes saved together, so either all of them happen or none do.

**Snowflake** (Snowflake Postgres)
- Steps: Choose a size and storage → Snowflake Postgres runs a server → The app connects with a driver → Rows save and update one by one
- Terms: *Instance*: A Postgres database server on its own machine, managed by Snowflake.; *Compute family*: The machine size the instance runs on, chosen when you create it.

**Databricks** (Lakebase Postgres)
- Steps: Create a project and database → Lakebase Postgres scales compute → Lakehouse tables sync in → The app connects with a driver
- Terms: *Project*: The container for a Lakebase database, its branches and its compute.; *Branch*: An isolated copy of the database for development and testing.; *Synced table*: A read-only Postgres copy of a lakehouse table, kept up to date by a pipeline.

*Sources:* snowflake steps and terms: https://docs.snowflake.com/en/user-guide/snowflake-postgres/about; snowflake compute family: https://docs.snowflake.com/en/sql-reference/sql/create-postgres-instance; databricks steps and terms: https://docs.databricks.com/aws/en/oltp/projects; databricks synced table: https://docs.databricks.com/aws/en/oltp/projects/sync-tables

*Drafting notes:* Terms and steps, no code. After setup, both are standard Postgres, so app code would look the same on both sides. Setup code is not a fair pair: Snowflake creates an instance with one SQL statement (CREATE POSTGRES INSTANCE), while a Lakebase project is usually made in the UI, CLI or SDK, and the synced-table SDK call is over 12 lines. So I left code out on both sides. Owner, please look at: the Databricks 'Lakehouse tables sync in' step is optional in the docs (an app can use Lakebase without synced tables). I kept it because the site's write-up names synced tables. Snowflake has data movement and logical replication pages, but I did not check them, so I left out any Snowflake sync step. 'Scales compute' is the docs' autoscaling (with scale to zero).

*Decision:* pending

### Data sharing

**In practice:** A wholesaler gives each supplier live access to its own sales figures, so no one emails spreadsheets at the end of the month.

**Key terms (both platforms):**
- *Share*: A named set of tables that one party gives another party read access to.
- *Provider*: The party that owns the data and creates the share.
- *Listing*: A data product with a description, offered to chosen parties or on a marketplace.

**Snowflake** (Secure Data Sharing)
- Steps: Create a share → Grant tables to the share → Add the consumer's account → Secure Data Sharing gives access → Consumer queries live tables
- Terms: *Consumer*: The Snowflake account that receives a share and makes a database from it.; *Reader account*: An account the provider creates so people without Snowflake can read shared data.
- Code (sql):

```sql
CREATE SHARE sales_share;
GRANT USAGE ON DATABASE sales_db TO SHARE sales_share;
GRANT USAGE ON SCHEMA sales_db.public TO SHARE sales_share;
GRANT SELECT ON TABLE sales_db.public.orders TO SHARE sales_share;
ALTER SHARE sales_share ADD ACCOUNTS = partner_org.supplier_a;
```

**Databricks** (OpenSharing)
- Steps: Create a share → Add tables to the share → Create a recipient → Grant the share to them → Recipient reads via OpenSharing
- Terms: *Recipient*: The person or organisation that a share is granted to.; *Activation link*: A link a recipient without Databricks uses once to download a credential file.
- Code (sql):

```sql
CREATE SHARE sales_share;
ALTER SHARE sales_share ADD TABLE main.sales.orders;
CREATE RECIPIENT supplier_a;
GRANT SELECT ON SHARE sales_share TO RECIPIENT supplier_a;
```

*Sources:* snowflake steps and code: https://docs.snowflake.com/en/user-guide/data-sharing-provider; snowflake account name format: https://docs.snowflake.com/en/sql-reference/sql/alter-share; databricks share code: https://docs.databricks.com/aws/en/delta-sharing/create-share; databricks recipient code and activation link: https://docs.databricks.com/aws/en/opensharing/create-recipient-token; databricks grant code: https://docs.databricks.com/aws/en/opensharing/grant-access

*Drafting notes:* All sections. Code is natural here: on both platforms you set up a share with a few SQL statements. The Databricks recipient is a token (open sharing) recipient with no USING ID, to match the site's point that recipients may not use Databricks. A Databricks-to-Databricks recipient would add USING ID '<sharing identifier>'. Owner, please look at: (1) Snowflake needs separate USAGE grants on the database and schema, so its code is one line longer. That is a fact about the commands, not a ranking. (2) 'Listing' is a shared term: Snowflake uses it in Provider Studio and Marketplace, and Databricks Marketplace also uses 'listings' (I know this from memory; I did not check a Databricks page this session). (3) The share pages still have 'delta-sharing' in their Databricks URLs, but the page text says OpenSharing.

*Decision:* pending

## Watch it

### Cost management

**In practice:** The marketing team has a monthly budget, and its lead gets a warning when spending passes eighty percent.

**Key terms (both platforms):**
- *Tag*: A label on a resource, such as team=marketing, used to group its costs.
- *Threshold*: A spending level that sends a warning when usage reaches it.

**Snowflake** (Budgets, Resource monitors)
- Steps: Tags group objects by team → Budgets track the team's spend → Forecast spend passes the limit → An email warns the team lead
- Terms: *Credit*: The unit Snowflake uses to measure and bill compute use.; *Custom budget*: A budget that tracks a chosen group of objects, such as one team's warehouses.
- Code (sql):

```sql
CREATE RESOURCE MONITOR marketing_monitor
  WITH CREDIT_QUOTA = 100
  FREQUENCY = MONTHLY
  START_TIMESTAMP = IMMEDIATELY
  TRIGGERS ON 80 PERCENT DO NOTIFY
           ON 100 PERCENT DO SUSPEND;

ALTER WAREHOUSE marketing_wh SET RESOURCE_MONITOR = marketing_monitor;
```

**Databricks** (Budgets, Billing system tables)
- Steps: Tags mark each team's compute → Budgets watch the tagged spend → An email goes out at a threshold → Billing system tables show usage
- Terms: *DBU*: Databricks Unit, the unit Databricks uses to measure and bill compute use.; *Account console*: The account-level admin site where account admins create budgets.
- Code (sql):

```sql
SELECT
  custom_tags['team'] AS team,
  SUM(usage_quantity) AS dbus
FROM system.billing.usage
WHERE usage_unit = 'DBU'
  AND usage_date >= date_trunc('MONTH', current_date())
GROUP BY custom_tags['team'];
```

*Sources:* snowflake steps and terms (budgets, custom budgets, tags, forecast, notifications): https://docs.snowflake.com/en/user-guide/budgets; snowflake code (resource monitor): https://docs.snowflake.com/en/user-guide/resource-monitors; databricks steps and terms (budgets, tag filters, thresholds, email, account console): https://docs.databricks.com/aws/en/admin/account-settings/budgets; databricks code and DBU (system.billing.usage columns): https://docs.databricks.com/aws/en/admin/system-tables/billing

*Drafting notes:* All sections included. Code: Snowflake creates a resource monitor (warns at 80%, suspends at 100%, matching the example); Databricks queries the billing system table for this month's DBUs by team tag. Databricks budgets are set up in the account console, not in code, so the Databricks code shows the queryable side instead; Snowflake budgets can be set in SQL but need several method calls, so the shorter resource monitor was used. Snowflake has 1 highlighted step (Budgets): 'Resource monitors' did not fit a 32-character step naturally. Resource monitors cover warehouses only, not serverless features; budgets cover those. Databricks budget thresholds are dollar amounts; Snowflake limits are in credits. The Databricks query is built from the documented schema (not copied from a docs example).

*Decision:* pending

### Pipeline monitoring

**In practice:** The overnight load fails at three in the morning, and the on-call engineer gets a Slack message before anyone opens an empty report.

**Key terms (both platforms):**
- *Run*: One execution of a job or task, with a start time, end time and result.
- *Webhook*: A web address from a tool such as Slack that accepts posted messages.

**Snowflake** (Event tables, Snowsight monitoring, Alerts)
- Steps: A task runs the nightly load → Snowsight monitoring shows runs → Alerts check for failed runs → A webhook posts to Slack
- Terms: *Task*: A saved SQL statement or procedure that runs on a schedule.; *Notification integration*: A saved setting that lets Snowflake send email, queue or webhook messages.
- Code (sql):

```sql
CREATE ALERT failed_load_alert
  WAREHOUSE = my_wh
  SCHEDULE = '60 MINUTE'
  IF (EXISTS (
    SELECT 1 FROM TABLE(SNOWFLAKE.INFORMATION_SCHEMA.TASK_HISTORY(
      SCHEDULED_TIME_RANGE_START =>
        DATEADD('hour', -1, CURRENT_TIMESTAMP()),
      ERROR_ONLY => TRUE))))
  THEN CALL SYSTEM$SEND_EMAIL('my_email_int', 'oncall@example.com',
    'Nightly load failed', 'A task failed in the last hour.');

ALTER ALERT failed_load_alert RESUME;
```

**Databricks** (Jobs & pipelines monitoring, Job notifications)
- Steps: A job runs the nightly load → The Runs tab lists each run → The task graph shows the failure → Job notifications post to Slack
- Terms: *Job*: A set of tasks, such as notebooks or queries, that runs on a schedule or trigger.; *Notification destination*: A Slack, Teams, PagerDuty or webhook target that an admin sets up once.
- Code (python):

```python
from databricks.sdk import WorkspaceClient
from databricks.sdk.service import jobs

w = WorkspaceClient()
w.jobs.update(
    job_id=123,
    new_settings=jobs.JobSettings(
        email_notifications=jobs.JobEmailNotifications(
            on_failure=["oncall@example.com"]
        )
    ),
)
```

*Sources:* snowflake code (CREATE ALERT, suspended until RESUME): https://docs.snowflake.com/en/sql-reference/sql/create-alert; snowflake code (TASK_HISTORY with ERROR_ONLY): https://docs.snowflake.com/en/sql-reference/functions/task_history; snowflake steps (webhook to Slack, notification integration): https://docs.snowflake.com/en/user-guide/notifications/webhook-notifications; snowflake steps (observability, Snowsight): https://docs.snowflake.com/en/developer-guide/builders/observability; databricks steps (Runs tab, task graph, top errors): https://docs.databricks.com/aws/en/jobs/monitor; databricks steps and terms (notification types, destinations): https://docs.databricks.com/aws/en/jobs/notifications; databricks code (Python SDK JobSettings, JobEmailNotifications, jobs.update): https://databricks-sdk-py.readthedocs.io/en/latest/dbdataclasses/jobs.html

*Drafting notes:* All sections included. Both code samples send an email on failure, kept alike for balance; Slack is shown in the steps (Snowflake via a webhook notification integration and SYSTEM$SEND_SNOWFLAKE_NOTIFICATION, Databricks via a notification destination that an admin creates). Databricks job notifications are usually set in the job UI; the Python SDK is one code route, so the owner may prefer to drop code on both sides here. The Snowflake alert action can be any SQL statement, so calling the email procedure is valid; I did not find a docs page showing an alert calling the webhook procedure, so code uses email. Event tables are not in the steps (they hold logs and traces, already covered by the write-up). Databricks has 1 highlighted step: 'Jobs & pipelines monitoring' (27 characters) does not fit a 32-character step. Snowflake has 2.

*Decision:* pending
