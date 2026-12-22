# Fact cards: Use it, Watch it

Checked 2026-12-21 against vendor documentation. This is a working record, not published content. The rules in `01-get-it-in-and-store-it.md` apply:

- no "GA" in the content
- current product names only
- wording settled at the drafting stage
- facts, never "better"
- equivalents called out on both sides, but the columns don't have to match point for point

**Names found:**

- **Databricks:** **OpenSharing** (the docs at `/opensharing/` don't use "Delta Sharing"); **Genie One**; **Genie Agents**; **Lakebase Postgres**.
- **Snowflake:** **Snowflake CoWork**; **Cortex Analyst**; **Snowflake Postgres**. "Snowflake Trail" is used on snowflake.com, but the docs observability page doesn't use it. Its branding is UNCONFIRMED.

---

## 1. Dashboards

| | Snowflake | Databricks |
|---|---|---|
| Product | **Built-in dashboards retired in 2026.** New creation was disabled in April 2026 and removal began in June 2026. Snowflake points to Streamlit in Snowflake apps (with a "Generate Streamlit app" converter) or a third-party BI tool. ([source](https://docs.snowflake.com/en/release-notes/bcr-bundles/un-bundled/bcr-2260)) | AI/BI dashboards ([source](https://docs.databricks.com/aws/en/dashboards/)) |

**Summary candidates (both platforms)**

- [pick] Charts and reports built on the platform's data, for people who read the numbers rather than write queries.
- [pick] Most organizations also connect a separate BI tool (Tableau, Power BI and others); both platforms support that.

**Snowflake options**

- **A.** No Snowflake entry. The column says "No direct equivalent". Factual, but bare.
- **B.** A Snowflake entry about Streamlit apps and BI tools, with a note that built-in dashboards were retired in 2026.
- **C.** Recommended: a Snowflake entry naming Streamlit in Snowflake as the way to build visuals in Snowflake, plus external BI tools, with no mention of the retirement. That follows the "current names only" rule.

**Databricks points**

- [pick] Build charts and reports on tables, views or SQL, with AI-assisted authoring, filters and drill-through.
- [pick] Share published dashboards with anyone in the Databricks account, even without workspace access. They can be scheduled by email or Slack, or embedded.
- [note?] Viewers can ask follow-up questions in plain English (Genie).
- [drop] Import from Power BI or Tableau; choosing between shared or viewer permissions.

**Agreed earlier:** dashboards are kept short (the summary and one sentence per platform).

**Links:** [Streamlit in Snowflake](https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit) · [AI/BI dashboards](https://docs.databricks.com/aws/en/dashboards/)

**Decision:** Agreed, option C (2026-12-21).

- Summary: S1 (charts and reports for people who read numbers) and S2 (most organizations also use a BI tool; both support that).
- Snowflake: Streamlit in Snowflake apps are the Snowflake option for building visuals. The retirement isn't mentioned.
- Databricks: one sentence on AI/BI dashboards (AI-assisted building; sharing, scheduling, embedding).
- No notes. Kept short.

---

## 2. Semantic layer

| | Snowflake | Databricks |
|---|---|---|
| Product | Semantic views ([source](https://docs.snowflake.com/en/user-guide/views-semantic/overview)) | Unity Catalog metric views ([source](https://docs.databricks.com/aws/en/metric-views/)). Overall status UNCONFIRMED; joins between metric views are Beta. |

**Summary candidates (both platforms)**

- [pick] Business definitions (like "revenue" or "active customer") are written once and reused everywhere, so dashboards, AI assistants and reports all give the same answer.
- [pick] The definitions live in the catalog as governed objects, alongside the tables. Confirmed on both platforms, which settles the open catalog question.

**Snowflake points**

- [pick] A semantic view stores metrics, dimensions and the relationships between tables as a "schema-level object".
- [pick] One definition feeds AI and BI: Cortex Analyst and CoWork write SQL from it.
- [note?] Can be created from Tableau or Power BI files.
- [drop] Open Semantic Interchange (OSI) export and import: UNCONFIRMED on the docs site.

**Databricks points**

- [pick] A metric view defines a measure once, separately from the dimensions used to slice it. It's a Unity Catalog object, and row filters and masks still apply. ([manage](https://docs.databricks.com/aws/en/business-semantics/metric-views/manage))
- [pick] Used by dashboards, Genie Agents, notebooks and alerts, and by external BI tools (Power BI, Tableau, Sigma).
- [drop] Excel and Sheets pivots; lineage.

**Links:** [Semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview) · [Metric views](https://docs.databricks.com/aws/en/metric-views/)

**Decision:** Agreed, with Apache Ossie added (2026-12-21).

- Summary: S1 (defined once, the same answer everywhere), S2 (definitions live in the catalog; confirmed on both platforms), plus **"both take part in Apache Ossie, an open standard for sharing business definitions between tools"**.
- Snowflake: SF1 (metrics, dimensions, relationships) and SF2 (feeds CoWork, Cortex Analyst and BI).
- Databricks: DB1 (measure defined once; row filters and masks still apply) and DB2 (dashboards, Genie Agents, external BI).
- No notes. Out: Tableau and Power BI import, Snowflake's Ossie import and export (preview; would imply a gap), Excel and Sheets, lineage.
- **Ossie facts checked:**
  - Apache Ossie (incubating), formerly Open Semantic Interchange, entered the Apache Incubator in June 2026. ([incubator](https://incubator.apache.org/projects/ossie.html), [announcement](https://ossie.apache.org/updates/ossie-enters-apache-incubator/))
  - Snowflake is a founding organization; Ossie import and export are in preview. ([import](https://docs.snowflake.com/en/sql-reference/stored-procedures/system_create_semantic_view_from_ossie_yaml), [export](https://docs.snowflake.com/en/sql-reference/functions/system_read_ossie_yaml_from_semantic_view))
  - Databricks "has joined the Apache Ossie (incubating) initiative and is actively contributing" ([blog](https://www.databricks.com/blog/redefining-semantics-data-layer-future-bi-and-ai)). There's no native metric view support; a community converter exists ([converters](https://github.com/apache/ossie-converters)). Don't claim a native Databricks feature.

---

## 3. Natural-language questions

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowflake CoWork (business-user app), Cortex Analyst (natural language to SQL, the building block). Snowflake recommends Cortex Agents over using Analyst directly. | Genie One (business-user app), Genie Agents (subject-area chat set up by analysts) |

**Summary candidates (both platforms)**

- [pick] Business users type a question in plain English and get an answer, a table or a chart, with the SQL behind it.
- [pick] Answers follow the user's own access rules, so people only see data they're allowed to see.
- [pick] Answers are better when the data team has set up definitions (the semantic layer). This links to the semantic layer card.

**Snowflake points** ([CoWork](https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-cowork), [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst))

- [pick] Snowflake CoWork is a ready-made chat assistant for business users, giving answers, charts and traceable sources.
- [pick] It respects row access and masking policies. Data teams can add "verified answers".
- [drop] Cortex Analyst is the API underneath; the roles it needs.

**Databricks points** ([Genie One](https://docs.databricks.com/aws/en/genie-one/), [Genie Agents](https://docs.databricks.com/aws/en/genie-agents/))

- [pick] Genie One is one place for business users to ask questions and find dashboards, Genie Agents and apps. It picks the relevant agent, writes and runs the SQL, and cites its sources.
- [pick] Genie Agents are set up by analysts for one subject area, with chosen tables, example SQL and instructions. Queries run with each user's own permissions.
- [drop] A Genie Agent can include at most 50 tables.

**Brainstorm row 21:** AI for business users is no longer a note. CoWork and Genie One *are* this card. The product names change from "Cortex Analyst / Genie" to "Snowflake CoWork / Genie One".

**Links:** [Snowflake CoWork](https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-cowork) · [Genie One](https://docs.databricks.com/aws/en/genie-one/)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (plain-English question, answer with the SQL), S2 (the user's own access rules) and S3 (better with definitions set up; links to the semantic layer).
- Snowflake: SF1 (CoWork, a ready-made assistant) and SF2 (respects policies; verified answers).
- Databricks: DB1 (Genie One picks a Genie Agent and cites sources) and DB2 (Genie Agents set up by analysts; the user's permissions).
- Products: **Snowflake CoWork** and **Genie One**, replacing Cortex Analyst and Genie. The business-user AI is the card, not a note.
- Out: the Cortex Analyst API and roles, the 50-table limit.

---

## 4. Data apps

| | Snowflake | Databricks |
|---|---|---|
| Product | Streamlit in Snowflake | Databricks Apps |

**Summary candidates (both platforms)**

- [pick] Build a small app (a form, a tool, a chat) on top of the data, hosted on the platform, with no separate servers.
- [pick] The app runs next to the data, under the platform's access rules.

**Snowflake points** ([about](https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit), [privileges](https://docs.snowflake.com/en/developer-guide/streamlit/object-management/privileges))

- [pick] Developers write Python Streamlit apps that run inside Snowflake, and Snowflake manages the compute.
- [pick] Viewers need a Snowflake sign-in and access to the app.
- [drop] Two runtimes (warehouse or container); owner's rights or caller's rights.
- [note?] Also Snowflake's route for building visuals since its dashboards were retired. Overlaps with card 1.

**Databricks points** ([source](https://docs.databricks.com/aws/en/dev-tools/databricks-apps/), [auth](https://docs.databricks.com/aws/en/dev-tools/databricks-apps/auth))

- [pick] Build and host apps on serverless compute, in Python (Streamlit, Dash, Gradio) or JavaScript (React, Angular, Svelte, Express).
- [pick] An app can run with its own identity or as the signed-in user, with Unity Catalog rules applied per user.
- [drop] Limit on the number of apps per workspace.

**Difference this card shows:** frameworks. Snowflake hosts Streamlit (Python). Databricks hosts several Python and JavaScript frameworks.

**Links:** [Streamlit in Snowflake](https://docs.snowflake.com/en/developer-guide/streamlit/about-streamlit) · [Databricks Apps](https://docs.databricks.com/aws/en/dev-tools/databricks-apps/)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (a small app hosted on the platform, no servers) and S2 (next to the data, under its access rules).
- Snowflake: SF1 (Python Streamlit apps; Snowflake manages compute) and SF2 (viewers need a Snowflake sign-in and access).
- Databricks: DB1 (serverless; Python and JavaScript frameworks) and DB2 (runs as itself or as the user; per-user Unity Catalog rules).
- Streamlit also appearing on the dashboards card is fine.
- Out: runtimes, rights modes, the app limit.

---

## 5. Operational database

| | Snowflake | Databricks |
|---|---|---|
| Product | Snowflake Postgres (AWS and Azure; GCP not supported); hybrid tables | Lakebase Postgres |

**Summary candidates (both platforms)**

- [pick] A database built for apps that save and update individual records quickly (orders, bookings), as opposed to analysing lots of rows at once.
- [pick] Both now offer a managed **Postgres** database inside the platform, so standard Postgres apps and tools work.

**Snowflake points** ([Postgres](https://docs.snowflake.com/en/user-guide/snowflake-postgres/about), [hybrid tables](https://docs.snowflake.com/en/user-guide/tables-hybrid))

- [pick] Snowflake Postgres is a fully managed, standard Postgres database for app workloads. Existing Postgres apps work with "no code changes".
- [pick] Hybrid tables are a lighter option: Snowflake tables tuned for fast single-row reads and writes.
- [note?] Not available on Google Cloud.
- UNCONFIRMED: which of the two Snowflake recommends when; how Postgres data flows into analytics (pg_lake, mirroring).

**Databricks points** ([Lakebase](https://docs.databricks.com/aws/en/oltp/), [synced tables](https://docs.databricks.com/aws/en/oltp/sync-data/sync-table))

- [pick] Lakebase is a fully managed Postgres database built into Databricks, for transactional app data.
- [pick] Synced tables copy lakehouse tables into Postgres so apps can read them quickly (read-only on the Postgres side).
- [drop] Autoscaling, scale to zero and branching; Postgres-to-Delta (preview).

**Links:** [Snowflake Postgres](https://docs.snowflake.com/en/user-guide/snowflake-postgres/about) · [Lakebase](https://docs.databricks.com/aws/en/oltp/)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (apps that save and update individual records) and S2 (both offer managed Postgres; standard apps and tools work).
- Snowflake: SF1 (Snowflake Postgres; existing apps work with no code changes).
- Databricks: DB1 (Lakebase, managed Postgres) and DB2 (synced tables bring lakehouse data to apps).
- Out: hybrid tables (not much extra value), the Google Cloud note, autoscaling and branching, Postgres-to-lakehouse.

---

## 6. Data sharing

| | Snowflake | Databricks |
|---|---|---|
| Product | Secure Data Sharing; listings and Snowflake Marketplace; reader accounts; Open Data Sharing (Iceberg) | OpenSharing; Databricks Marketplace; Clean Rooms |

**Summary candidates (both platforms)**

- [pick] Give another team, customer or partner live, read-only access to data without copying it or sending files.
- [pick] Both run a marketplace for publishing data products.

**Snowflake points** ([intro](https://docs.snowflake.com/en/user-guide/data-sharing-intro), [open sharing](https://docs.snowflake.com/en/user-guide/open-data-sharing))

- [pick] Secure Data Sharing gives another Snowflake account live access with "no actual data copied". Listings package data as products, privately or on Snowflake Marketplace, and can reach other regions and clouds.
- [pick] For people without Snowflake: reader accounts, or Open Data Sharing, which lets outside tools read Snowflake-managed Iceberg tables.
- [drop] Direct shares are same-region only; the consumer pays for their own compute.

**Databricks points** ([source](https://docs.databricks.com/aws/en/opensharing/))

- [pick] OpenSharing is an open protocol, so recipients can read shared data "whether or not they have access to Databricks", using tools like Spark, pandas or Power BI.
- [pick] Between Databricks accounts it can share notebooks, files, models and more, as well as tables, with built-in auditing.
- [note?] Clean Rooms let several parties work on sensitive data together without exposing it.
- [drop] Shares are read-only (already in the summary).

**Links:** [Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro) · [OpenSharing](https://docs.databricks.com/aws/en/opensharing/)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (live, read-only access without copying) and S2 (both have a marketplace).
- Snowflake: SF1 (Secure Data Sharing; listings and Marketplace across regions and clouds) and SF2 (reader accounts; Open Data Sharing for Iceberg).
- Databricks: DB1 (OpenSharing, an open protocol; recipients don't need Databricks) and DB2 (Databricks-to-Databricks sharing of notebooks, files and models; auditing).
- Out: Clean Rooms (neither platform), the same-region limit, the recipient's compute.

---

## 7. Cost management

| | Snowflake | Databricks |
|---|---|---|
| Product | Budgets; resource monitors; cost anomaly detection; Cost Management pages; usage views | Budgets; billing system tables; usage dashboards (v2.0 Preview); serverless usage policies (Preview) |

**Summary candidates (both platforms)**

- [pick] See where the money goes (by team, project or workload) and get warned before a budget runs out.
- [pick] Tags on resources let you split costs by team or project.

**Snowflake points** ([budgets](https://docs.snowflake.com/en/user-guide/budgets), [controlling cost](https://docs.snowflake.com/en/user-guide/cost-controlling))

- [pick] Budgets set a monthly limit for the account or a group of objects, alert when spending is forecast to go over, and can trigger actions such as suspending warehouses.
- [pick] Resource monitors watch warehouse use and can alert or suspend warehouses at a threshold.
- [note?] Cost anomaly detection flags unusual spending days automatically. (Search summary only: confirm before using.)

**Databricks points** ([budgets](https://docs.databricks.com/aws/en/admin/account-settings/budgets), [billing tables](https://docs.databricks.com/aws/en/admin/system-tables/billing))

- [pick] Budgets track spend by account, workspace or tag and send email alerts. They are alerts, not hard caps.
- [pick] Billing system tables record all usage as rows you can query and break down by tag, job or warehouse. Ready-made usage dashboards show it.
- [drop] Serverless usage policies (preview).

**Difference this card shows:** Snowflake budgets and resource monitors can *act* (suspend warehouses). Databricks budgets *alert*, and Databricks states they aren't a hard cap.

**Links:** [Budgets](https://docs.snowflake.com/en/user-guide/budgets) · [Databricks budgets](https://docs.databricks.com/aws/en/admin/account-settings/budgets)

**Decision:** Agreed (2026-12-21).

- Summary: S1 (where the money goes; warning before a budget runs out) and S2 (tags split costs).
- Snowflake: SF1 (budgets can alert and act) and SF2 (resource monitors can suspend warehouses).
- Databricks: DB1 (budgets alert by account, workspace or tag; not hard caps, in Databricks' own words) and DB2 (billing system tables and usage dashboards).
- Out: anomaly detection (unconfirmed), serverless usage policies.

---

## 8. Pipeline monitoring

| | Snowflake | Databricks |
|---|---|---|
| Product | Built-in observability: event tables, logs, traces, metrics (marketed as Snowflake Trail; branding UNCONFIRMED in the docs); task monitoring in Snowsight; alerts | Jobs & pipelines monitoring UI; job notifications; lakeflow system tables; pipeline event log; SQL alerts |

**Summary candidates (both platforms)**

- [pick] See which jobs ran, which failed and how long they took, and get told when something goes wrong.
- [pick] Notifications can go to email, Slack and other tools.

**Snowflake points** ([observability](https://docs.snowflake.com/en/developer-guide/builders/observability), [tasks UI](https://docs.snowflake.com/en/user-guide/ui-snowsight-tasks), [alerts](https://docs.snowflake.com/en/user-guide/alerts))

- [pick] Logs, traces and metrics are collected using the OpenTelemetry standard, so tools like Datadog or Grafana can read them.
- [pick] Snowsight shows task graphs, run history and failures, and lets you retry failed runs. Alerts send email or webhook notifications when a condition is met.
- [drop] Query, copy and task history views; how long history is kept.

**Databricks points** ([monitor](https://docs.databricks.com/aws/en/jobs/monitor), [notifications](https://docs.databricks.com/aws/en/jobs/notifications))

- [pick] One view lists runs across all jobs and pipelines, with a timeline, a task graph and the most common errors.
- [pick] Jobs notify on start, success, failure or running too long, by email, Slack, Teams, PagerDuty or webhook.
- [drop] Lakeflow system tables (long run history, cost per job); pipeline event log; SQL alerts.

**Naming question:** use "Snowflake Trail" (Snowflake's marketing name) or describe it ("Snowflake's built-in observability")? The docs page doesn't use the name.

**Links:** [Snowflake observability](https://docs.snowflake.com/en/developer-guide/builders/observability) · [Monitor jobs](https://docs.databricks.com/aws/en/jobs/monitor)

**Decision:** Agreed, option (b) (2026-12-21).

- Summary: S1 (which jobs ran or failed, and how long they took; told when something goes wrong) and S2 (notifications to email, Slack and more).
- Snowflake: SF1 (OpenTelemetry logs, traces and metrics readable by Datadog, Grafana and others) and SF2 (Snowsight task monitoring and retry; alerts).
- Databricks: DB1 (one view of all job and pipeline runs) and DB2 (job notifications).
- **Naming:** don't use "Snowflake Trail"; it isn't in the docs. Describe it as Snowflake's built-in observability, with products listed as event tables, Snowsight monitoring and alerts.
- Out: history views and retention, system tables, the event log, SQL alerts.
