# Fact cards: Get it in, Store it

Checked 2026-12-21 against vendor documentation. This is a working record, not published content: the site does not load `research/`.

How to read the markers:

- `[pick]` Claude's recommendation for the deep dive
- `[note?]` might work as a platform note
- `[drop]` detail; recommend leaving out
- `UNCONFIRMED` the pages read did not state this; it must not go in as fact

**Decisions that apply to every card (2026-12-21):**

- Content doesn't say "GA". Release status is on the cards only, so we know what's safe to include.
- Cards decide *what* goes in. Wording is settled at the drafting stage.
- Name products the way the vendor does (for example "Snowpipe", not "pipe"). Say "API call", not "app call".
- Use current product names only. Never mention old names ("formerly ..."). (Added 2026-12-21.)
- Platform differences are stated as facts, never as one platform being better. Where both platforms have an equivalent, call it out on both. The columns don't have to match point for point: showing that a platform works a bit differently is useful. (Refined 2026-12-21.)

Each card has candidate points for the shared summary (at most 60 words, written once for both platforms) and for each platform column (at most 40 words), plus the proposed links. **Decision** lines are filled in when we agree.

---

## 1. File loading

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowpipe | Auto Loader |
| Status | GA. Auto-ingest from *internal* stages (AWS only) is in preview. | Core feature with no status label. Ingesting files as the `FILE` type is Beta. |

**Summary candidates (both platforms)**

- [pick] Loads new files into tables soon after they land in cloud storage, without someone running a load by hand.
- [pick] Keeps track of which files it has already loaded, so it doesn't load the same file twice.
- [drop] Neither guarantees the order files are loaded in.

**Snowflake points**

- [pick] A "pipe" runs a saved `COPY INTO` statement each time files arrive. It is triggered by cloud storage events or by an app calling a REST endpoint. ([source](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro))
- [pick] Serverless: Snowflake provides and scales the compute, so there is no warehouse to size. (same source)
- [drop] Load history is kept for 14 days, and a file with the same name is skipped even if its contents changed. (same source)
- [drop] Only light transformations are allowed during the load: no joins, `WHERE` or `GROUP BY`. (same source)

**Databricks points**

- [pick] Processes new files incrementally and can also backfill files that are already there. A checkpoint gives exactly-once processing and lets a failed job resume where it stopped. ([source](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/))
- [pick] Infers the schema, detects when it drifts, and "rescues" data that doesn't fit instead of dropping it. (same source)
- [note?] Recommended inside Lakeflow pipelines, which manage the checkpoint and schema settings for you. (same source)
- [drop] File formats and sources (JSON, CSV, Parquet and others; S3, ADLS, GCS and volumes). (same source)

**Difference worth showing:** Snowpipe is its own serverless loading service. Auto Loader is a way of reading files that runs inside a pipeline or a streaming job. Its schema-drift handling is the distinctive part. *Check before using: whether Auto Loader runs on serverless compute depends on where it runs. This wasn't confirmed on the pages read.*

**Links:** [Snowpipe introduction](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro) · [What is Auto Loader?](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/)

**Extra research for the decision (2026-12-21), Snowflake:**

- Snowpipe keeps "load metadata", a record of the files each pipe processed in the last 14 days, and skips a file whose path and name match. Once a record expires, staging the same file again can load it twice. ([source](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-intro))
- Schema evolution: with `ENABLE_SCHEMA_EVOLUTION` on the table, and loading by column name, a load automatically adds new columns and drops NOT NULL from columns missing in new files. It works with COPY and Snowpipe, for Avro, Parquet, CSV, JSON and ORC. ([source](https://docs.snowflake.com/en/user-guide/data-load-schema-evolution))
- By default Snowpipe doesn't load a file that contains an error (`ON_ERROR = SKIP_FILE`), and carries on with the other files. (Snowpipe intro source)
- `INFER_SCHEMA` can work out a table's columns from files. (schema evolution source)

**Decision (2026-12-21): agreed, with two themes called out for both platforms.**

- Summary: S1 (loads new files soon after they land) and S2 (remembers what it has loaded).
- Theme 1, **keeping track of what's loaded**:
  - Snowflake: Snowpipe's load metadata (14 days; skips matching files).
  - Databricks: Auto Loader's checkpoint (exactly once; a failed job resumes where it stopped).
- Theme 2, **handling schema changes**:
  - Snowflake: schema evolution adds new columns when it's switched on; files with errors are skipped by default.
  - Databricks: infers the schema, evolves it when it changes, and "rescues" data that doesn't fit.
- Snowflake also: SF1 (Snowpipe runs on storage events or an API call) and SF2 (serverless).
- Notes: Snowflake on stages; Databricks on volumes.
- Out: load order, light transforms only, DB3 (Lakeflow pipelines), external locations.
- Stated as facts, with no "better". This is tight against 40 words a column, so it gets checked when drafting.
- **Correction (2026-12-21):** don't put the 14-day figure in the content. Read alone, it suggests a file gets reloaded once it's more than 14 days old. In fact, Snowpipe is triggered by *new* files arriving, and a repeat load only happens if the same file is staged again after its record expires. Content says only that Snowpipe keeps a record of the files it has loaded and skips repeats.

---

## 2. File landing areas (merged into file loading)

| | Snowflake | Databricks |
|---|---|---|
| Product | Stages (internal and external) | Unity Catalog volumes; external locations |
| Status | GA | No status label on the core pages. The per-user "My Files" volume is Beta. |

**Summary candidates (both platforms)**

- [pick] A named, governed place where files sit before they are loaded, so access is controlled by the platform, not by handing out storage keys.
- [pick] Files can live in storage the platform manages, or in your own cloud bucket.

**Snowflake points**

- [pick] Internal stages use Snowflake-managed storage. External stages point at your own S3, GCS or Azure storage. ([source](https://docs.snowflake.com/en/user-guide/data-load-overview))
- [pick] External stages connect through a *storage integration*, which uses a cloud identity instead of stored keys, and only admins can create one. ([source](https://docs.snowflake.com/en/user-guide/data-load-s3-config-storage-integration))
- [drop] Every user has a personal user stage, and every table has its own table stage. (overview source)
- [drop] Archive storage tiers (Glacier and similar) can't be read. (overview source)

**Databricks points**

- [pick] Volumes are governed storage for files that aren't tables, and Databricks names "landing areas for raw data" as a main use. They are managed (Unity Catalog owns the storage) or external (an existing cloud path). ([source](https://docs.databricks.com/aws/en/volumes/))
- [pick] External locations pair a cloud path with a credential. They are mainly an admin tool, and most users should work with volumes. ([source](https://docs.databricks.com/aws/en/connect/unity-catalog/cloud-storage/external-locations))
- [note?] Unity Catalog doesn't govern tools that read the cloud storage directly, so you need separate controls for those. (volumes source)
- UNCONFIRMED: the exact privilege names (READ VOLUME and so on).

**Overlap to consider:** this capability always appears alongside file loading, in the same "Files through the day" set. The two could be merged into one capability, "File loading", with landing areas as a platform note. That would mean less to read and one node fewer.

**Links:** [Loading data overview (stages)](https://docs.snowflake.com/en/user-guide/data-load-overview) · [What are Unity Catalog volumes?](https://docs.databricks.com/aws/en/volumes/)

**Decision (2026-12-21):** Merged into file loading. The points here become the platform notes on the file loading card.

---

## 3. Streaming ingestion

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowpipe Streaming (high-performance architecture) | Zerobus Ingest (part of Lakeflow Connect) |
| Status | GA on AWS, Azure and GCP ([release note](https://docs.snowflake.com/en/release-notes/2025/other/2025-09-23-snowpipe-streaming-high-performance-architecture)) | GA on AWS for all interfaces; Avro is Beta ([release stages](https://docs.databricks.com/aws/en/ingestion/zerobus-release-stages)). Other clouds may differ: UNCONFIRMED. |

**Summary candidates (both platforms)**

- [pick] Apps and devices send records straight into tables, one at a time, and they're queryable within seconds. No files are staged in between.
- [pick] It's a managed service, so there's no message queue or cluster for you to run.

**Snowflake points**

- [pick] Rows go straight into Snowflake tables or Snowflake-managed Iceberg tables. ([source](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-streaming-overview))
- [pick] Use the high-performance architecture for new work; the classic version is planned for deprecation. ([source](https://docs.snowflake.com/en/user-guide/snowpipe-streaming/snowpipe-streaming-classic-overview))
- [drop] SDKs for Java, Python, Node.js and C++, plus a REST API. (overview source)
- [drop] Two kinds of "channel": in-order exactly-once, or elastic at-least-once. (overview source)
- [note?] Kafka topics are loaded through the Snowflake Connector for Kafka. (overview source)
- UNCONFIRMED: whether the classic deprecation has been formally announced.

**Databricks points**

- [pick] A push API: records are written straight into Unity Catalog Delta tables, with no message bus to run, and land within seconds. ([source](https://docs.databricks.com/aws/en/ingestion/zerobus-overview))
- [pick] Producers can use SDKs, REST, OpenTelemetry, MQTT or Kafka-compatible APIs, so existing device and app protocols work. (same source)
- [drop] Each record is checked against the table schema and acknowledged once it's stored. (same source)
- [note?] For data already in Kafka, Structured Streaming in a Lakeflow pipeline is the alternative. ([source](https://docs.databricks.com/aws/en/connect/streaming/kafka))

**Links:** [Snowpipe Streaming overview](https://docs.snowflake.com/en/user-guide/data-load-snowpipe-streaming-overview) · [Zerobus Ingest overview](https://docs.databricks.com/aws/en/ingestion/zerobus-overview)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (records straight into tables, queryable in seconds, nothing staged) and S2 (managed service).
- Snowflake: SF1 (into Snowflake or Snowflake-managed Iceberg tables) and SF2 (SDKs and REST API).
- Databricks: DB1 (into Unity Catalog Delta tables) and DB2 (SDKs, REST, OpenTelemetry, MQTT, Kafka-compatible APIs).
- Notes: Kafka on both platforms.
- Out: the classic and high-performance versions, channels, per-record checks.
- **Jargon:** don't use "message bus" or "queue". Say there's no extra system in the middle to set up and run.

---

## 4. Managed connectors

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowflake Openflow | Lakeflow Connect |
| Status | GA. Built on Apache NiFi. "Gen 2" configuration is in preview. ([source](https://docs.snowflake.com/en/user-guide/data-integration/openflow/about)) | GA. Individual connectors vary: Salesforce, Workday Reports, SQL Server, HubSpot and query-based connectors are GA; Google Drive, GitHub and others are Beta. |

**Summary candidates (both platforms)**

- [pick] Ready-made connectors that copy data from apps (like Salesforce or Workday) and databases (like PostgreSQL or SQL Server) into the platform, with no custom code.
- [pick] After the first full copy, they bring across only what changed.

**Snowflake points**

- [pick] A managed integration service for batch and streaming, structured and unstructured data. Connectors cover databases with change capture, SaaS apps, files (SharePoint, Google Drive) and streams. (about source)
- [pick] It runs either in your own cloud account or inside Snowflake. (about source)
- [note?] Openflow replaces the older native-app connectors, which stay in preview and point users to Openflow. ([source](https://docs.snowflake.com/en/connectors/postgres6/reinstall))
- [drop] It isn't switched on automatically in trial accounts. (about source)
- UNCONFIRMED: the Salesforce connector's status.

**Databricks points**

- [pick] A managed ingestion service whose connectors create pipelines governed by Unity Catalog and run on serverless compute. ([source](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/))
- [pick] Connectors for SaaS apps, databases with change capture, file sources and Kafka, plus community and custom connectors. (same source)
- [drop] Database connectors add an "ingestion gateway" and staging storage. (same source)
- [drop] Scheduling a connector creates a Lakeflow Job automatically. (same source)

**Links:** [About Openflow](https://docs.snowflake.com/en/user-guide/data-integration/openflow/about) · [Lakeflow Connect](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (ready-made connectors for apps and databases; examples Salesforce, Workday, PostgreSQL and SQL Server, which both platforms have) and S2 (only changes after the first full copy).
- Summary also, kept short because it's a minor point: **both platforms let you build your own connectors or flows.**
  - Openflow: "build completely new pipelines using Openflow processors and controller services", Python processors (with limits), and custom flows kept in Git. ([about](https://docs.snowflake.com/en/user-guide/data-integration/openflow/about), [Python processors](https://docs.snowflake.com/en/user-guide/data-integration/openflow/processors-python-ext-guide), [version control](https://docs.snowflake.com/en/user-guide/data-integration/openflow/version-control-custom-flows))
  - Lakeflow Connect: custom and community connectors. (overview source)
- Snowflake: SF1 (batch and streaming; databases, apps, file stores, streams) and SF2 (runs in your own cloud or inside Snowflake). Note: replaces the older connectors.
- Databricks: DB1 (connector pipelines governed by Unity Catalog, serverless). DB2 without "custom", which is now in the summary.
- Out: SF3 (NiFi, jargon), DB3 (Lakeflow Job auto-created), the ingestion gateway, trial accounts.

---

## 5. Catalog

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowflake Horizon Catalog | Unity Catalog |
| Status | No overall status label. "Business Ontology" is in preview. | No status label. Turned on automatically for new workspaces. |

**Summary candidates (both platforms)**

- [pick] The platform's record of every table, file and model: what exists, who can use it, and where it came from (lineage).
- [pick] Access rules are set once in the catalog and enforced everywhere the data is queried.
- [pick] It also lets other tools read and write the platform's Iceberg tables (an Iceberg REST catalog). This links to open table formats.

**Snowflake points**

- [pick] Built-in catalog for finding, describing and governing data inside and outside Snowflake. Masking and row-access policies are enforced in the query engine. ([source](https://docs.snowflake.com/en/user-guide/snowflake-horizon))
- [pick] Its Iceberg REST Catalog API (based on Apache Polaris) lets Spark, Trino, DuckDB and others read and write Snowflake-managed Iceberg tables: GA. ([source](https://docs.snowflake.com/en/user-guide/tables-iceberg-query-using-external-query-engine-snowflake-horizon))
- [note?] Automatically finds and tags sensitive columns, and tracks column-level lineage. (Horizon source)
- [drop] Snowflake Open Catalog (managed Polaris) still exists, but new customers are pointed to Horizon. ([source](https://docs.snowflake.com/user-guide/opencatalog/overview))
- UNCONFIRMED: reads of *externally managed* Iceberg tables through Horizon (one release note; the docs disagree).

**Databricks points**

- [pick] One governance layer for data and AI: access control (including row and column filters), lineage, auditing and discovery. Every object has a three-part name: catalog, schema, object. ([source](https://docs.databricks.com/aws/en/data-governance/unity-catalog/))
- [pick] Its Iceberg REST Catalog API gives external engines temporary credentials to Unity Catalog tables. ([source](https://docs.databricks.com/aws/en/iceberg/))
- [note?] There is also an open-source Unity Catalog (LF AI & Data Foundation, Apache 2.0). ([source](https://www.unitycatalog.io/))
- [drop] Recent additions: catalog commits (GA), cross-engine attribute-based access (Beta).

**Fairness note:** the two catalogs don't fully talk to each other. Snowflake lists Unity Catalog interop as "Not announced". Databricks can read Horizon Iceberg tables, read-only, through federation. That's probably too much detail for the deep dive.

**Links:** [Snowflake Horizon Catalog](https://docs.snowflake.com/en/user-guide/snowflake-horizon) · [What is Unity Catalog?](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)

**Decision:** Agreed (2026-12-21).

- Summary: S1, broadened to cover definitions as well as tables ("every table, file, model and definition"), (record of what exists, who can use it, lineage) and S2 (rules set once, applied everywhere).
- Snowflake: SF1. Note: Horizon's Iceberg catalog is built on the open-source Apache Polaris.
- Databricks: DB1. Note: there is also an open-source Unity Catalog.
- **Moved to open table formats:** S3, SF2 and DB2 (the Iceberg REST catalogs).
- Out: Open Catalog, three-part names, recent additions, automatic sensitive-data tagging (not important).
- **Open question resolved:** the catalog holds definitions as well as tables on both platforms, so S1 is broadened. The specific "these definitions live in the catalog" link goes on the semantic layer card. Check those facts when researching Use it.

---

## 6. Open table formats

| | Snowflake | Databricks |
|---|---|---|
| Product | Apache Iceberg tables | Delta Lake; UniForm (Iceberg reads); Unity Catalog managed Iceberg tables |
| Status | GA (Parquet Direct is in preview) | Delta is the default. Managed Iceberg tables are GA (May 2026 release notes; some older pages still say preview). UniForm needs Runtime 14.3 LTS or later. |

**Summary candidates (both platforms)**

- [pick] Tables stored as open files (Apache Iceberg or Delta Lake) in cloud storage, so more than one engine can use the same data without copying it.
- [pick] A catalog is what makes this work: it tells other tools where the tables are and who may use them.

**Snowflake points**

- [pick] Snowflake's own table format is the default. Iceberg tables are the open option and are either Snowflake-managed (full features) or managed by another catalog (fewer features). ([source](https://docs.snowflake.com/en/user-guide/tables-iceberg))
- [pick] Other engines can read and write Snowflake-managed Iceberg tables through Horizon. (external-engine source above)
- [note?] Delta Lake tables can be read but not written ("Delta Direct"). (tables-iceberg source)
- [drop] Iceberg data kept in your own storage isn't covered by Fail-safe. (same source)

**Databricks points**

- [pick] Delta Lake, an open format, is the default for every table. ([source](https://docs.databricks.com/aws/en/delta/))
- [pick] For Iceberg tools: UniForm adds Iceberg metadata to Delta tables (read-only for Iceberg clients), and managed Iceberg tables can be read and written by external engines. ([UniForm](https://docs.databricks.com/aws/en/delta/uniform), [Iceberg](https://docs.databricks.com/aws/en/iceberg/))
- [note?] Iceberg tables owned by other catalogs (Glue, Snowflake Horizon) can be read, not written, through federation. (Iceberg source)
- [drop] Managed Iceberg limits: no branching, tagging or sort orders. (Iceberg source)

**Difference worth showing:** Databricks is open by default (Delta). Snowflake's default is its own format, with Iceberg as the open option. Each can *read* the other's format but writes only its own. That's a fair, factual difference, and probably the most interesting point for readers.

**Links:** [Apache Iceberg tables](https://docs.snowflake.com/en/user-guide/tables-iceberg) · [Iceberg on Databricks](https://docs.databricks.com/aws/en/iceberg/)

**Decision:** Agreed with a change of framing (2026-12-21).

- **Less prescriptive.** The summary presents an open format as something the data *can* be stored in, not as how tables are stored. For example: "Data can be stored in an open table format (Apache Iceberg or Delta Lake), so other tools can use the same tables without copying them."
- Summary: that S1, plus S2 (moved from the catalog card: the catalog tells other tools where the tables are and who may use them).
- Columns say which open formats each platform supports and how other tools reach them. They don't contrast "open by default" with "open as an option".
  - Snowflake: Iceberg tables, Snowflake-managed or managed by another catalog; other tools read and write the Snowflake-managed ones through Horizon's Iceberg catalog. Note: reads Delta Lake tables but doesn't write them.
  - Databricks: Delta Lake tables, readable by Iceberg tools through UniForm; managed Iceberg tables that other tools read and write through Unity Catalog's Iceberg catalog. Note: reads Iceberg tables from other catalogs but doesn't write them.
- Out: Fail-safe on your own storage, managed Iceberg limits.

---

## Found while researching (affects later stages)

- **Databricks pipelines naming.** The docs now say "Lakeflow pipelines" / "Spark Declarative Pipelines on Lakeflow" (formerly Delta Live Tables), not "Lakeflow Declarative Pipelines". Stage 3 needs to use the current name.
- **Delta Sharing may be renamed "OpenSharing".** The Unity Catalog overview mentions the "OpenSharing protocol", and the docs live under `/opensharing/`. Your brainstorm used "OpenSharing". The rename is UNCONFIRMED: check it in stage 4.
