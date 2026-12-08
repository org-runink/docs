---
type: Guide
title: "Data sources and Test SQL access"
description: "Add a data source, then press Test SQL access to prove the SQL gateway can read it, read-only, before anyone points a SQL client at it."
tags: [tidde, user, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DataEx"
x-runink-order: 45
resource: "https://docs.runink.org/tidde/docs/user-guide/data-sources-and-test-sql-access/"
---

# Data sources and Test SQL access

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A data source is a connection TIDDE holds to a system of yours: a database, a warehouse, an API, a file store. This page covers the one question people ask after adding a SQL database: **can I look at it with a SQL client, and is that safe?** The answer is the **SQL gateway**, and the check that proves it is the **Test SQL access** button.

The button is available to platform administrators; it is not shown for other roles (`rust/crates/tidde-console/src/s32_barn/mod.rs`).

## Add a source

Add the connection in Settings › Integrations › Connections (the wizard is described in [Integrations](../../admin-guide/integrations/)). The password or key is sealed with the envelope key as soon as you save; it is never shown again and never reaches your browser.

For the gateway to serve a source, three things must hold (`docs/design/barn-datasource-gateway.md`):

1. **The engine is served.** PostgreSQL and Redshift, and MySQL and MariaDB. Other types (SQL Server, Oracle, Snowflake, Databricks, BigQuery, HTTP connectors, message and device sources) are not SQL-over-wire sources yet and are refused (`BARN-GW-002`).
2. **The connection is registered and not switched off.** A connection with the property `sql_gateway=off` is refused (`BARN-GW-001`).
3. **The gateway may dial it.** The gateway resolves the address first and then checks the address it will dial. Loopback, private, link-local and shared-address ranges are refused unless the connection carries `allow_internal_network=true`; the unspecified, multicast and cloud-metadata addresses are always refused. `ssl_mode` `prefer` and `allow` are refused: `require`, `verify-ca` and `verify-full` all verify the certificate chain and the host name, and `disable` must be stated on purpose (`BARN-GW-005`). If your database uses a private certificate authority, add its PEM as the `ssl_root_cert` property.

## Press Test SQL access

On the row of a PostgreSQL, Redshift, MySQL or MariaDB source, press **Test SQL access** (`flutter/lib/features/dataex/datasources_view.dart`). The same check is on the Barn page (Intelligence overview › Storage), in the "Data sources (SQL access)" section: pick the connection and press the button.

The console mints a short-lived credential scoped to that one connection (5 minutes, read-only, never unmasked), runs the checks from the cluster, and shows a verdict with one PASS or FAIL line per step. The credential never leaves the server (`rust/crates/tidde-console/src/s32_barn/source.rs`).

| Step | What it proves | PASS looks like |
| --- | --- | --- |
| Connect and `SELECT 1` | the gateway can dial the source with the sealed credentials and the source answers | `returned 1` |
| List databases | the source's catalog is readable through the gateway | the names of the databases found |
| Writes refused | the gateway refuses a write (`DELETE FROM pg_class`) | `refused (25006)` |
| Values masked | only if you typed a probe: a read-only `SELECT` over a sensitive column returns nothing but `[masked]` | `every value is [masked]` |

The optional probe is a single statement of up to 500 characters. If the probe returns a plain value, the step fails with "a value was shown": either the column is not sensitive, or the credential was minted with unmask. The test itself never unmasks (`rust/crates/tidde-barnsql/src/source_smoke.rs`).

If a step fails, the line carries the SQLSTATE or the kind of I/O error, never a value or a password. A failed test is recorded as `BARN-CONSOLE-011`. Every test is written to the audit chain as `barn.source.test`, with the connection name and the number of failed steps only.

| You see | Likely cause |
| --- | --- |
| token minting is not configured | the console has no signing secret or gateway address; ask your platform administrator |
| `3D000` on the first step | the connection is not registered, or carries `sql_gateway=off` |
| `0A000` | the engine is not served over the gateway |
| `08006` | the source could not be dialled: firewall, wrong host or port, a private address without `allow_internal_network`, a certificate the gateway does not trust, or a rotated password. Fix the connection record |
| "writes refused" fails | stop and report it: that step must always pass |

## Use a SQL client on a source

**Create client token** (next to the test button) mints a credential for a person. It is valid for that connection only, read-only and masked, 15 minutes by default (up to 480), and shown **once** with the host, port, database, user and SSL mode to enter in DBeaver or `psql`. The database name is the connection name. The navigator then lists the source's own schemas and tables (`s32_barn/source.rs`).

Every value shows as `[masked]` unless the token was minted with unmask, and unmask can only be minted on the gateway host by an operator (`tidde-barnsql token --conn NAME --unmask NAME`). Even then a column stays masked when the source's own governance says so: row-level security or a security label on the table or column, or a mask rule on the connection (`sql_gateway_mask`) (`docs/design/barn-datasource-gateway.md`).

Read-only is enforced twice. The gateway admits one statement, starting with `SELECT`, `WITH`, `SHOW`, `EXPLAIN`, `VALUES` or `TABLE`, and refuses write keywords, `SELECT … INTO`, locking clauses, `EXPLAIN ANALYZE` and functions that write, read files or change the session (`rust/crates/tidde-barnsql/src/source/guard.rs`). Each statement also runs in a read-only transaction on the source and is rolled back. Limits per statement: 100,000 rows, 64 MiB and 30 seconds; a limit is an error, never a silent cut (`BARN-GW-006`).

## The SQL reader

Under **Intelligence › Sources**, every configured database gets a **SQL** action that opens a reader in the console: type one read-only statement, see the rows, with no client to install. It runs through the same gateway and the same guard, with a credential that lasts 5 minutes and is never unmasked.

- Only one `SELECT`, `WITH`, `SHOW`, `EXPLAIN` or `VALUES` statement is accepted. Catalog views that expose row values, other sessions' text, settings or credentials (for example `pg_stats`, `pg_stat_activity`, `pg_settings`) are refused (`BARN-SQL-025`).
- The answer is capped on rows, total bytes and bytes per cell, and says `truncated` when it was cut. The shipped limits are 500 rows (ceiling 1,000), 4 MiB, 64 KiB per cell, a 15 second timeout and 16,384 characters per statement. They are stored as application metadata, so an administrator can change them, but never above the ceiling.
- Every run is audited as `barn.source.query` with the connection, a hash of the statement, the number of rows and the time. The statement text and the values are not recorded.

