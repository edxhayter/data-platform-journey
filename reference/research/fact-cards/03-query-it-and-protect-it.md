# Fact cards: Query it, Protect it

Checked 2026-12-21 against vendor documentation. This is a working record, not published content. The rules in `01-get-it-in-and-store-it.md` apply:

- no "GA" in the content
- current product names only
- wording settled at the drafting stage
- facts, never "better"
- equivalents called out on both sides, but the columns don't have to match point for point

---

## 1. Warehouse

| | Snowflake | Databricks |
|---|---|---|
| Product | Virtual warehouses (standard, Gen2, Snowpark-optimized; multi-cluster needs Enterprise Edition) | SQL warehouses (serverless, pro, classic). Databricks recommends serverless. A Lakehouse Real-Time type is in preview. |

**Summary candidates (both platforms)**

- [pick] The compute that runs your queries, dashboards and reports. It's separate from where the data is stored, so you can start, stop or resize it without touching the data.
- [pick] It switches itself off when idle and back on when a query arrives.
- [pick] For many people at once, it adds more compute in parallel. That fixes queuing, not one slow query.

**Snowflake points** ([overview](https://docs.snowflake.com/en/user-guide/warehouses-overview), [multi-cluster](https://docs.snowflake.com/en/user-guide/warehouses-multicluster))

- [pick] You pick a T-shirt size (X-Small to 6X-Large) and can resize at any time, even while it's running.
- [pick] Multi-cluster warehouses add same-size clusters when many users query at once.
- [drop] Gen2 is the newer standard type; Snowpark-optimized suits memory-heavy work.
- [drop] Query result cache. (The same as on Databricks, so it isn't a difference.)

**Databricks points** ([overview](https://docs.databricks.com/aws/en/compute/sql-warehouse/), [types](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-types), [behaviour](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-behavior))

- [pick] Three types: serverless runs in Databricks' account and is the one Databricks recommends; pro and classic run in your own cloud account.
- [pick] T-shirt sizes (2X-Small to 5X-Large). Pro and classic add clusters between limits you set; serverless scales for you.
- [drop] Caching (result cache, remote result cache, disk cache).

**Difference this card shows:** where the compute runs. Snowflake warehouses always run in Snowflake's service. Databricks lets you choose between Databricks' account (serverless) and your own cloud account (pro or classic).

**Links:** [Virtual warehouses](https://docs.snowflake.com/en/user-guide/warehouses-overview) · [SQL warehouses](https://docs.databricks.com/aws/en/compute/sql-warehouse/)

**Decision:** Agreed, with serverless merged in (2026-12-21).

- Summary: S1, S2 and S3.
- Snowflake: SF1 (sizes, resize at any time) and SF2 (multi-cluster). Note: Adaptive warehouses size and scale each query for you; you can still cap performance and spend.
- Databricks: DB1 (serverless, pro, classic; serverless recommended) and DB2 (sizes, scaling). Note: serverless SQL warehouses size and scale for you; serverless compute also runs notebooks, jobs and pipelines.
- Out: Gen2 and Snowpark-optimized, caching, performance modes, per-query billing, versionless runtime.

---

## 2. Serverless compute (merged into the warehouse, 2026-12-21)

| | Snowflake | Databricks |
|---|---|---|
| Product | Adaptive Compute (Adaptive Warehouses); needs Enterprise Edition, select regions | Serverless compute (notebooks, Lakeflow Jobs, Lakeflow pipelines); serverless SQL warehouses |

**Naming problem:** Snowflake's docs call Adaptive Compute "a compute service", not "serverless". ([source](https://docs.snowflake.com/en/user-guide/warehouses-adaptive)) Snowflake uses "serverless" for features that run on its own managed compute, such as Snowpipe and serverless tasks. ([source](https://docs.snowflake.com/en/user-guide/cost-understanding-compute)) So the capability name "Serverless compute" is Databricks' term. A neutral name is needed, for example **"Automatically sized compute"**. The reader picked this card with the answer "Don't want to size machines", and the name could echo that.

**Summary candidates (both platforms)**

- [pick] The platform picks, starts and scales the machines for you, so you never choose a size or manage clusters.
- [pick] You can still set limits, and spending controls still apply.

**Snowflake points** ([source](https://docs.snowflake.com/en/user-guide/warehouses-adaptive))

- [pick] An adaptive warehouse sizes, scales and routes each query automatically. There's no warehouse size, cluster count or suspend setting to choose.
- [pick] You can cap the performance level per query and the overall throughput, and budgets still cap total spend.
- [drop] An existing standard warehouse can be converted with no downtime (with some exceptions).
- [drop] Billing is per query.

**Databricks points** ([serverless](https://docs.databricks.com/aws/en/compute/serverless/), [modes](https://docs.databricks.com/aws/en/compute/serverless/performance-modes), [limits](https://docs.databricks.com/aws/en/compute/serverless/limitations))

- [pick] Databricks provisions and scales compute for notebooks, jobs and pipelines, so there are no clusters to set up. SQL warehouses have their own serverless type.
- [pick] Jobs and pipelines have two modes: performance-optimized (starts fast) or standard (slower start, suits nightly batch work).
- [note?] The runtime is upgraded automatically ("versionless").
- [drop] Limits compared with classic clusters (no R, a 7-day maximum job length, and others).

**Overlap:** the Databricks serverless SQL warehouse appears in both the warehouse card and this one. Either keep it in one place (here) or accept the repeat.

**Links:** [Adaptive warehouses](https://docs.snowflake.com/en/user-guide/warehouses-adaptive) · [Serverless compute](https://docs.databricks.com/aws/en/compute/serverless/)

**Decision:**

---

## 3. Time travel

| | Snowflake | Databricks |
|---|---|---|
| Product | Time Travel; Fail-safe | Table history (time travel); RESTORE TABLE; UNDROP TABLE |

**Card-only facts (not for the content):**

- Snowflake Time Travel retention: Standard Edition up to 1 day; Enterprise up to 90 days. Fail-safe is a fixed 7 days.
- Databricks: history is kept 30 days by default, and VACUUM removes old files after 7 days by default.

**Summary candidates (both platforms)**

- [pick] Look at a table as it was at an earlier point, or roll it back. For example, if someone deletes the wrong rows on Tuesday, you can see or restore Monday's version.
- [pick] A dropped table can be brought back within a recovery window.
- [pick] It's a safety net for mistakes, not a long-term backup.

**Snowflake points** ([Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel), [Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe))

- [pick] Query data as it was at a time, a time offset, or just before a given statement ran. UNDROP brings back a dropped table, schema or database.
- [pick] The retention period is set per object.
- [note] **Fail-safe:** a further 7 days after Time Travel ends. You can't query it; only Snowflake Support can recover data from it, on a best-effort basis.

**Databricks points** ([history](https://docs.databricks.com/aws/en/delta/history), [UNDROP](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-ddl-undrop-table))

- [pick] Every change creates a new table version, and you can query any version by number or time. RESTORE rolls the table back.
- [pick] UNDROP recovers a dropped table, materialized view or streaming table within a recovery window.
- [drop] RESTORE counts as a data change, so downstream jobs may see duplicates.
- **Fail-safe equivalent:** none found. After the recovery window, files are purged, and recovery is "time-limited and best-effort". If you use your own cloud storage, its versioning or soft-delete may keep files longer. ([source](https://docs.databricks.com/aws/en/data-governance/unity-catalog/object-storage-lifecycle)) Under the refined rule, the Fail-safe note can stand alone on Snowflake. The Databricks column doesn't need to say "no equivalent".

**Links:** [Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel) · [Table history](https://docs.databricks.com/aws/en/delta/history)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (see or restore an earlier version), S2 (undrop within a window) and S3 (a safety net, not a backup).
- Snowflake: SF1 (query as of a time or statement; UNDROP for tables, schemas and databases). Note: Fail-safe.
- Databricks: DB1 (numbered versions; RESTORE) and DB2 (UNDROP).
- The Databricks column doesn't mention Fail-safe or "no equivalent".
- Out: SF2 (retention per object), DB3 (RESTORE duplicates), retention lengths.

---

## 4. Cloning

| | Snowflake | Databricks |
|---|---|---|
| Product | Cloning (`CREATE ... CLONE`), described as zero-copy | Shallow clone and deep clone (Delta Lake and Iceberg tables) |

**Naming:** the draft capability is called "Zero-copy cloning". That's Snowflake's wording. Databricks' shallow clone is similar, but its deep clone copies the data. A neutral name is **"Cloning"** or **"Copies for testing"**.

**Summary candidates (both platforms)**

- [pick] Make a copy of a table, or of a whole set of tables, to test changes on real data without touching the original.
- [pick] A copy can be made as the data was at an earlier point (works with time travel).
- [pick] A copy doesn't have to duplicate the stored data.

**Snowflake points** ([source](https://docs.snowflake.com/en/user-guide/object-clone))

- [pick] Clone a table, schema or whole database. The clone shares the original's storage, and only changes made afterwards are stored separately.
- [pick] Cloning a database or schema also clones what's inside it (tables, views, streams, tasks, dynamic tables).
- [drop] Cloned tasks start suspended; some objects aren't cloned.

**Databricks points** ([source](https://docs.databricks.com/aws/en/delta/clone))

- [pick] Two kinds. A *shallow clone* copies only the table's metadata and points at the original data (quick, for short-term testing). A *deep clone* copies the data too, so it stands alone (for archiving or recovery).
- [pick] Clones are made table by table, and can be as of an earlier version.
- [drop] A shallow clone breaks if the source's old files are cleaned up.
- [drop] Tables with row filters or column masks can't be cloned.

**Difference this card shows:** Snowflake clones whole databases or schemas at once, always sharing storage. Databricks clones tables, and lets you choose between sharing (shallow) and copying (deep).

**Links:** [Cloning considerations](https://docs.snowflake.com/en/user-guide/object-clone) · [Clone a table](https://docs.databricks.com/aws/en/delta/clone)

**Decision:** Agreed, refocused on **efficient cloning** (2026-12-21).

- The capability is named "Efficient cloning". It's about copies that don't duplicate the stored data: Snowflake zero-copy clones, and Databricks shallow clones as the equivalent.
- Summary: a copy to test on real data without touching the original or storing the data twice (S1 and S3), plus S2 (a copy as of an earlier point).
- Snowflake: zero-copy clone shares storage and stores only later changes; works on a table, schema or whole database, including what's inside.
- Databricks: shallow clone copies only the table's metadata and points at the original data; table by table; can be as of an earlier version.
- Out: deep clone (it copies the data, so it isn't the efficient option), shallow clone breaking after cleanup, cloned tasks paused, tables with masks not cloneable.

---

## 5. Masking and row filters

| | Snowflake | Databricks |
|---|---|---|
| Product | Masking policies; row access policies; tag-based masking (Enterprise Edition) | Row filters and column masks; ABAC policies with governed tags |

**Summary candidates (both platforms)**

- [pick] Hide sensitive values (like emails or salaries) or whole rows from people who shouldn't see them. The stored data isn't changed; what each person sees depends on who they are.
- [pick] Rules are written once and applied at query time, wherever the table is used. They live in the catalog. (This links back to the catalog card.)

**Snowflake points** ([column security](https://docs.snowflake.com/en/user-guide/security-column-intro), [row access](https://docs.snowflake.com/en/user-guide/security-row-intro))

- [pick] A masking policy is written once and attached to any number of columns. A row access policy decides which rows each user can see, across many tables.
- [pick] Tag-based masking: tag a column (for example "PII") and the matching masking policy applies automatically.
- [drop] Projection policies; external tokenization; sensitive data classification (agreed earlier as not important).

**Databricks points** ([filters and masks](https://docs.databricks.com/aws/en/tables/row-and-column-filters), [ABAC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/))

- [pick] Row filters and column masks are functions attached to a table that decide what each user sees.
- [pick] ABAC policies are attached once to a whole catalog or schema and use governed tags to find what to protect, so new tagged tables are covered automatically.
- [drop] Data classification (not important); runtime requirements; limits with views, time travel and cloning.

**Pairing:** per-column or per-table policies (SF1, DB1) and tag-driven policies (SF2, DB2). A like-for-like pair.

**Links:** [Column-level security](https://docs.snowflake.com/en/user-guide/security-column-intro) · [ABAC in Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (hide values or rows by who is asking; stored data unchanged) and S2 (written once, applied at query time, living in the catalog).
- Snowflake: SF1 (masking and row access policies) and SF2 (tag-based masking).
- Databricks: DB1 (row filters and column masks) and DB2 (ABAC policies with governed tags).
- When drafting, explain ABAC in plain words, not just the acronym.
- Out: projection policies, tokenization, classification, runtime requirements and limits.
