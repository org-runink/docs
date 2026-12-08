---
type: Guide
title: "Explore, sample and profile"
description: "How FACE learns what a data source holds in three bounded steps: Explore reads the source's catalogue and no rows, Sample reads a bounded set of real rows from one dataset, and the estate read profiles a few datasets per connection. Covers what each step reads, its limits and which connectors support it."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/discovery/"
---

# Explore, sample and profile

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE learns about a source in three steps. Each reads more than the one before it, and
each is bounded separately. All of them need a connection that meets the security rules
(see [Connections and credentials](/face/admin-guide/data-sources-connections)): a stored connection that fails them is refused
before anything is dialled.

| Step | Call | Reads | Moves customer rows? |
| --- | --- | --- | --- |
| **Explore** | `ConfigService.ExploreConnection` | The source's own catalogue: dataset names, column names, declared types, nullability and declared constraints | No |
| **Sample** | `ConfigService.SampleConnectionDataset` | A bounded set of real rows from one dataset | Yes, bounded |
| **Profile** | The estate read (`BuildDomainGraph` with `include_connected_sources`, and the causal analysis built on it) | A bounded row sample of named columns per dataset, plus optional per-column aggregates | Bounded |

## Where you see it

After a passing **Test** on a stored connection (a row's **Test**, or **Test & save** in
the wizard), the Data sources page asks the source what it holds and shows **What this
connection can see**: the datasets it listed, with row counts where the source states one.
Possible results:

- **Partial access**: the source refused some questions. Each refusal is shown in the source's words.
- **None visible to this credential.**: the source answered and listed nothing this login may see. That is not proof the source is empty, because a catalogue shows only what the login is granted.
- **The source was asked and did not describe what it holds.** or **Nothing asked the source what it holds.**: the connector has no catalogue, or discovery did not run. The reason is shown as written.

The estate map page (shared with Runink TIDDE, Trusted Intelligence for Developer & Data Experience) has admin-only actions **Test**, **Explore**,
**Access patterns** and a map run. It dials a source only when an admin presses a button,
never on page load or on a timer. Whether your cockpit build shows that page is not
covered here. Sample has no screen in the cockpit; it is an API call.

## Explore

Explore asks the connector to describe what the source holds, without assuming a data
model. The response has:

- `description` (`SourceDescription`), always set on a non-error return:
  - `supported`: whether this source has a catalogue FACE can read.
  - `reason`: a human-readable explanation. Show it; do not match on it.
  - `datasets[]`: each with a `name`, a `kind` (table, view, entity set, topic, media track and so on), a `qualifier` (for example `DATABASE.SCHEMA`) and `columns[]`, plus row counts, relationships, tags and partition keys where the source states them. `datasets[].sample` is always unset: Explore does not sample.
  - `aspects[]`: which questions were asked (`asked`), whether the answer was readable (`readable`), the source call used (`source`) and a `detail`. Check this before concluding that something is absent.
- `discovery_attempted`: whether discovery ran. It is false when the id did not resolve or the type has no connector. `true` with `supported=false` is a normal answer for a source with no catalogue.
- If the connector tried and failed, the response says `the <type> connector could not read this source's catalogue: …` and `discovery_attempted` is true.

Every `*_stated` flag means the source itself said so. A column's `nullable` means
something only when `nullable_stated` is true; the same holds for units, row counts, sizes
and last-altered times. FACE never fills these from defaults.

### What Explore does not read

- Row counts that would need a scan (`COUNT(*)`).
- Most-common-value lists or histograms, because those are literal customer values.
- Sample rows.

A catalogue is permission-filtered: you get what this credential can see, which may be less
than what exists.

### Explore by connector

| Connector | Explore reads |
| --- | --- |
| PostgreSQL, MySQL | `information_schema` tables and columns, up to 500 tables. Declared keys come from `pg_catalog.pg_constraint` on PostgreSQL and `information_schema` on MySQL. |
| PostgreSQL (also) | Table, view and column comments, and view definitions, for the listed datasets. |
| Snowflake | `INFORMATION_SCHEMA` tables and columns for the connection's database (and schema, when set), with `ROW_COUNT` where Snowflake maintains it. |
| Databricks | `system.information_schema` columns and tables, column tags and `CHECK … IN (…)` vocabularies. Metastore-wide unless a `catalog` property scopes it. |
| SAP (OData) | One `GET` of the service `$metadata`. Entity sets become datasets. |
| Salesforce | Org version list, Describe Global, then a per-object describe (up to 200 objects). |
| Guidewire | `/rest/apis`, the per-API OpenAPI documents and typelists. |
| Kafka | Topic catalogue plus Schema Registry value schemas. It reads no record. |
| CCTV | RTSP `DESCRIBE`, or ONVIF profiles followed by `DESCRIBE`. |
| Flipper field reader, Sniffer | The agent's capability catalogue. |
| BigQuery, ServiceNow, Dynamics 365, logistics APIs, Excel, Files, Object Store | Each connector reads its own catalogue (tables, entities, operations, sheets with header rows, or files whose columns can be read). |
| Webpage, MQTT, RFID, GPS telematics, Sensor Gateway, BIM / CAD plans, Shopify | `supported=false`, with a reason saying the source has no catalogue or the connector does not read one. |

## Sample

`SampleConnectionDataset` is the one `ConfigService` call that moves customer data. You
name one dataset by `qualifier` and `name`, exactly as Explore reported them. Every
identifier part passes an allowlist first; a name it rejects is refused with the reason,
never escaped.

Bounds:

- `row_limit` must be 0 to 1000. `0` means the connector's default. A value outside that range is refused, not clamped.
- Each connector then applies its own ceiling:

| Connector | Default rows | Ceiling | Cell size cap | Method |
| --- | --- | --- | --- | --- |
| Snowflake | 10 | 100 (a larger request is held to 100) | 512 bytes | `FIXED_SIZE_RANDOM` (`SAMPLE (n ROWS)`) |
| Databricks | 25 | 1000 (above is refused) | 4096 bytes | `FIRST_ROWS` |
| PostgreSQL, MySQL | 10 | 1000 (above is refused) | 4096 bytes | `FIRST_ROWS` (`LIMIT`) |

- Sampling is also served for BigQuery, Salesforce, SAP, Guidewire, ServiceNow, Dynamics 365, the logistics APIs, Excel, Files and Object Store. Any other type answers `sampled: false` with a reason naming the source type.

Before sampling, the server explores the dataset to learn its governance (masked columns,
row filters). The response `sample` then carries:

- `columns` and `rows`. Each `SampleCell` keeps `is_null` apart from an empty `value`.
- `method` and `method_detail`: the statistical class and the source's own clause.
- `masked_columns`, `row_filter` and `governance_checked`. `governance_checked` is false when the governance answer could not be obtained.
- `caveats`, never empty.

Show `masked_columns`, `row_filter` and `governance_checked` beside the rows. A masked
column returns its masked value and still counts as a successful read.

Sampled rows are not the dataset. A null rate, a distinct count or an absent value computed
over a few rows says nothing about the table. A sample writes no lineage record.

## Profile

The estate read asks every configured connection what it holds, reads a bounded sample
where you have not opted the connection out, and groups what it finds into domains. It
runs only when called; it is not a background job. Per connection:

- **Catalogue.** One catalogue read, bounded at 30 seconds, run concurrently across connections.
- **Which datasets.** At most 12 datasets are sampled, taken in catalogue order. The result reports `datasets_profiled` beside `datasets_discovered`, so nobody reads 12 tables as the whole estate.
- **Sample reads.** The columns it names from the catalogue, `LIMIT 25`, never `SELECT *` and no `COUNT(*)`. Four sampling queries run at once against one source, each with a 10 second deadline. The deadline bounds how long FACE waits, not the work the warehouse does.
- **Statistics.** A later stage runs one aggregate pass per dataset (up to the same 12) over the whole dataset, which is a scan on your compute. It computes non-null and null counts, null rate, distinct count, range, mean and standard deviation. Each figure carries a `*Stated` flag and a basis.
- **Opting out.** A connection listed in `metadata_only_connection_ids` is read for its catalogue only: no rows and no aggregates.

No sampled value is written to a log, a lineage record, an error string or a model prompt.
The result carries value-derived counts and shapes, never a cell.
