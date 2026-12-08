---
type: Guide
title: "SQL warehouses and databases"
description: "How FACE reads Snowflake, Databricks, BigQuery, PostgreSQL and MySQL: the settings and credentials each takes, the read-only query rules, TLS requirements, what Test checks, and the Explore and sample limits."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/sql-warehouses/"
---

# SQL warehouses and databases

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE reads Snowflake, Databricks, BigQuery, PostgreSQL and MySQL. Add each one in
**Settings > Integrations > Data sources** with **New connection**. The cards are
**Snowflake**, **Databricks**, **BigQuery**, **PostgreSQL** and **MySQL**. See
**Connections and credentials** for the wizard, the credential bundle and the security
rules that apply to every connection.

## Summary

| Engine | Type spellings | Test | Explore | Sample |
| --- | --- | --- | --- | --- |
| Snowflake | `snowflake` | Live (driver ping) | Yes | Yes, up to 100 rows |
| Databricks | `databricks` | Live (driver ping) | Yes | Yes, up to 1,000 rows |
| BigQuery | `bigquery`, `bq` | Live (reads the dataset, or lists datasets) | Yes | Yes, up to 1,000 rows |
| PostgreSQL | `postgres`, `postgresql` | Live (driver ping) | Yes | Yes, up to 1,000 rows |
| MySQL | `mysql` | Live (driver ping) | Yes | Yes, up to 1,000 rows |

A passing **Test** means the endpoint answered and the credential was accepted. It does not
mean the role can read any particular table. Nothing is read from the source.

Redshift is listed in the type catalogue, but this FACE has no connector for it. **Test**
answers `Unknown connection type "redshift"`.

On a trial, only Databricks, Snowflake, Google Cloud Storage, PostgreSQL and MySQL can be
connected, at most 3 in all. See [Access and trial](/face/admin-guide/access-and-trial).

## Common behaviour

- **Queries are read-only.** Every statement must start with `SELECT`, `WITH`, `SHOW`, `DESCRIBE`, `DESC` or `EXPLAIN`. A statement that contains `UPDATE`, `INSERT`, `DELETE`, `DROP`, `ALTER`, `GRANT`, `REVOKE`, `REPLACE`, `TRUNCATE`, `MERGE`, `EXEC`, `EXECUTE` or `CREATE` is refused with `query contains restricted keywords`. Unclosed comments and unclosed string literals are refused.
- **Parameters are bound.** Values in `params` go to the driver as bound parameters and are never put into the SQL text. A positional parameter list may accompany only a single statement.
- **Batches run one statement at a time.** FACE splits the text on semicolons and sends each statement alone, so the driver never receives stacked queries. If the engine refuses some statements, the read still returns the rows from the others, and the message states how many statements failed and lists up to 8 reasons. The count is never cut down.
- **Credentials come from the credential bundle**, never from the record. See [Connections and credentials](/face/admin-guide/data-sources-connections).
- **How a fetch reads each engine.** For Snowflake and Databricks, a fetch runs FACE's built-in catalogue template for that engine on the connection's runner. For PostgreSQL and MySQL, a fetch explores the business tables the credential can `SELECT`: it lists them, samples each and reads what the question needs. See [Explore, sample and profile](/face/admin-guide/data-sources-discovery). BigQuery has no built-in fetch query: a fetch calls its connector with no SQL, and BigQuery refuses that with `query is required`. Use Explore, sample, or `SqlService.Execute` with a `SELECT`.
- **Explicit queries.** Outside a fetch, `SqlService.Execute` and `SqlService.ExecuteSelect` take a `connection_id`, a `sql` text and `params`. See the [SQL API reference](/face/developer-guide/api-sql).
- **A failure is reported as a failure.** When an engine cannot be read, the fetch reports `<type> Execution Failed for <name>: …` with personal data masked. No other data is substituted.
- **Internal addresses.** Snowflake, Databricks and BigQuery refuse internal and private addresses unless the connection has the property `allow_internal_network` set to `true`. PostgreSQL and MySQL allow them by default, because databases usually sit on private networks; set the property to `false` to refuse them.

## Snowflake

| | |
| --- | --- |
| Settings | `account` (required), `warehouse`, `database`, `schema`, `username`, `role` |
| Credentials | `password`. A programmatic access token also goes in `password` (the keys `pat` and `token` are accepted). `username` may come from the bundle instead of the setting. |
| Connection string | In the wizard, **Paste a connection string**: `user[:password]@account/database[/schema][?param=value…]`. It is parsed at save time. A field FACE does not carry is refused, and so is an explicit host that is not an account. |
| Transport | HTTPS to the account, through FACE's hardened transport. |
| Test | Live: opens a connection and pings. |
| Explore | `INFORMATION_SCHEMA` tables and columns, scoped to `database` and to `schema` when set. Includes the table kind, column order, Snowflake's own type spelling, declared nullability, and `ROW_COUNT` (not stated for views). |
| Sample | `SAMPLE (n ROWS)`. Default 10 rows, at most 100. Each cell is cut at 512 bytes. |

Snowflake resolves `INFORMATION_SCHEMA` under the session role. If **Role** is blank, the
user's default role is used, which can see fewer objects than the role you granted. A role
that connects has not proved it can read your tables.

Optional runner-deploy settings, none of them a credential: `compute_pool`,
`image_repository`, `runner_image` (pinned by digest, `…@sha256:<hex>`), `network_rule`,
`external_access_integration`. To let FACE deploy a runner on Snowflake, the `password` must
be a programmatic access token, or the bundle must also hold a `private_key`. See
**Runners**.

## Databricks

| | |
| --- | --- |
| Settings | `host` (the workspace host: `https://` is assumed when no scheme is given, and `http://` is refused), `http_path` (the `/sql/1.0/warehouses/…` path of one SQL warehouse or cluster). Both are required. |
| Scope | The property `catalog` (also `databricks_catalog`, `unity_catalog`) and the property `schema` (also `databricks_schema`). In the wizard, **Catalog**. |
| Credentials | `personal_access_token` (the key `token` is accepted) |
| Connection string | **Paste a connection string**, parsed at save time. The user name in it must be `token`. |
| Transport | Port 443, through FACE's hardened transport. |
| Test | Live: opens a connection and pings. |
| Explore | `system.information_schema` columns joined to tables, metastore-wide or limited to one catalog when `catalog` is set. Left blank, every catalog the token can see is listed, and a very large metastore is truncated. Declared units and personal-data classes come from column tags. Complete vocabularies come from `CHECK (col IN (…))` constraints. |
| Sample | Default 25 rows, at most 1,000. A larger value is refused, not cut. Each cell is cut at 4,096 bytes. |

Optional runner-deploy settings, none of them a credential: `cluster_policy_id`,
`node_type_id`, `spark_version`, `runner_artifact`, `runner_artifact_sha256`,
`runner_scope` (the name of a secret scope), `service_principal` (an application id, not
its secret).

## BigQuery

| | |
| --- | --- |
| Settings | `project_id` (required: the Google Cloud project whose quota queries use), `dataset_id` (optional: scopes Explore and is the default dataset of queries), `location` (optional property: the jobs' location, for example `US` or `europe-west1`) |
| Credentials | `service_account_json`: the whole JSON key of a service account (the keys `credentials_json` and `google_credentials` are accepted) |
| Access | Read-only scope. Grant the service account `roles/bigquery.dataViewer` on the datasets it reads and `roles/bigquery.jobUser` on the project. |
| Transport | HTTPS to Google's BigQuery API. |
| Test | Live: reads the dataset when `dataset_id` is set, otherwise lists one dataset of the project. |
| Query | One GoogleSQL statement. A batch is refused, because BigQuery returns only a script's last statement. Bound `params` are sent as positional string parameters. A query that is still running after 10 minutes is abandoned and not cancelled: the message names the job so you can cancel it in the BigQuery console. |
| Read bound | At most 100,000 rows or 256 MiB, whichever comes first. A clipped read says `TRUNCATED` and names the cap. |
| Explore | Datasets and tables with their schemas: at most 200 datasets and 500 tables, and the message says what was not listed. |
| Sample | Reads the first rows of a table. Default 10, at most 1,000. |

## PostgreSQL

| | |
| --- | --- |
| Settings | `host`, `port` (default `5432`), `database`, `username`, `ssl_mode` |
| Credentials | `password`. `username` may also come from the bundle. |
| Test | Live: opens a connection and pings. |
| Explore | `information_schema` tables and columns (up to 500 tables) and declared keys from `pg_catalog.pg_constraint`. |
| Sample | The first rows of a table (`LIMIT`). Default 10, at most 1,000. Each cell is cut at 4,096 bytes. |

## MySQL

| | |
| --- | --- |
| Settings | `host`, `port` (default `3306`), `database`, `username`. `ssl_mode` is a property. |
| Credentials | `password`. `username` may also come from the bundle. |
| Test | Live: opens a connection and pings. |
| Explore | `information_schema` tables and columns (up to 500 tables) and declared keys from `TABLE_CONSTRAINTS` joined to `KEY_COLUMN_USAGE`. |
| Sample | The first rows of a table (`LIMIT`). Default 10, at most 1,000. |

The driver's multi-statement mode is off.

### Database TLS (ssl_mode)

PostgreSQL reads the typed `ssl_mode` setting. MySQL reads the `ssl_mode` property. The
wizard offers `require`, `verify-ca` and `verify-full`, and starts on `require`. Every
PostgreSQL and MySQL connection must state it, and must have a username and a `password`
credential. See [Connections and credentials](/face/admin-guide/data-sources-connections).

| Value | Behaviour |
| --- | --- |
| *(empty)* | **Refused at save.** The setting must be stated, so that it can be audited. |
| `require` | Encrypt without verifying the server certificate |
| `verify-ca`, `verify-full` | Encrypt and verify |
| `disable`, `prefer`, `allow` | **Refused.** These modes send data without TLS, or can fall back to it silently. |
