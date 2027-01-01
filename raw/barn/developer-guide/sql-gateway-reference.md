---
type: Guide
title: "SQL gateway reference"
description: "The gateway (tidde-barnsql) is a read-only PostgreSQL-wire (v3) server. It lets any PostgreSQL client read BARN tables with SELECT. It never writes to BARN. This page is the contract: what is accepted, what is refused, who may"
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Reference"
x-runink-order: 210
resource: "https://docs.runink.org/barn/developer-guide/sql-gateway-reference"
---


# SQL gateway reference

The gateway (`tidde-barnsql`) is a **read-only** PostgreSQL-wire (v3) server. It lets any PostgreSQL client read BARN tables with `SELECT`. It never writes to BARN. This page is the contract: what is accepted, what is refused, who may read what, and the limits. For the console steps (minting a token from the UI, DBeaver set-up) see BARN SQL gateway and Data sources and Test SQL access in the TIDDE guide.

BARN has no SQL of its own. The gateway puts a SQL view over a scan of one table.

## What a client sees

| In the client | Is |
| --- | --- |
| schema | a tenant |
| table | a BARN table |
| columns | `key`, `op`, `ts`, `ver`, `ord`, `payload` (`jsonb`), `payload_raw` (`bytea`) |

**Declared columns.** When the tenant has a `meta.columns` descriptor table with rows for a table, that table is also served with its declared columns after these seven, typed from the payload (a value that does not fit its type is NULL; a name equal to a fixed column is not added). See [Query the quickstart data](/barn/user-guide/query-the-quickstart-data).

`payload` holds the stored bytes when they are valid JSON, otherwise `payload_raw` does. By default you see the latest live rows. `SET barn.include_deleted = on` adds deleted keys as `op = 'del'`. A table can be read at an older version with `AS OF VERSION n` or `SET barn.as_of_version`; a version that does not exist or was vacuumed is refused (`BARN-CAT-002`).

The `barn_meta` schema shows the engine itself as ordinary tables: `tables`, `log`, `files`, `checkpoints`, `stats`, `sessions`, `audit`, `audit_status`, `cluster`, `store_nodes`, `cluster_events`, `events`, `config`.

## Allowed statements

Over a BARN table, one statement at a time, one table per statement:

```
SELECT [DISTINCT] ... FROM table [alias]
  [WHERE ...] [GROUP BY ...] [HAVING ...] [ORDER BY ...] [LIMIT n] [OFFSET n]
EXPLAIN SELECT ...
```

Supported expressions: comparisons, `LIKE`/`ILIKE`, `IN`, `BETWEEN`, `IS NULL`, `CASE`, arithmetic, `||`, the aggregates `count`, `sum`, `avg`, `min`, `max`, the functions `lower`, `upper`, `length`, `coalesce`, `nullif`, `substr`, `now`, `date_trunc`, `extract`, and the `jsonb` operators (`->>`, `#>>`) and `::` casts. There are no implicit casts between text and numbers; cast explicitly. A `WHERE key LIKE 'prefix%'` is pushed down to the store scan, which is the cheapest way to narrow a read (`EXPLAIN` shows it).

Joins and the catalog functions that JDBC clients use work over `pg_catalog` and `information_schema` only, so client navigators keep working.

Session settings that may be changed: `search_path`, `statement_timeout`, `application_name`, `client_encoding`, `datestyle`, `timezone`, `extra_float_digits`, `barn.as_of_version`, `barn.max_rows`, `default_transaction_read_only`, `client_min_messages` (`BARN-SQL-009` for anything else).

## Refusals

A refused statement gets a SQLSTATE and a stable `BARN-*` code in the error hint. Every row below is a code the gateway can return.

| Code | SQLSTATE | Meaning | Cause | Fix |
| --- | --- | --- | --- | --- |
| `BARN-SQL-001` | 42601 | Syntax error | typo, unsupported dialect form, unterminated quote | compare the statement with the shapes above |
| `BARN-SQL-002` | 0A000 | A join, subquery or several tables over a BARN table | ad-hoc analytics, "open data" with joins | query one table at a time |
| `BARN-SQL-003` | 0A000 | A construct outside the supported subset (CTE, `UNION`, `INTERVAL`, `ESCAPE`, `FOR UPDATE`, ...) | the statement uses a feature this version lacks | the hint names it; rewrite without it |
| `BARN-SQL-004` | 25006 | A write was refused: the gateway is read-only | `INSERT`, `UPDATE`, `DELETE`, DDL, `COPY` | none; writes stay with the app that owns the data |
| `BARN-SQL-005` | 42P01 | Relation does not exist, **or is outside the credential's scope** (same answer on purpose) | wrong name, token for another tenant, wrong `search_path` | check `\dt`, mint a token with the right scope |
| `BARN-SQL-006` | 42703 / 42702 | Column does not exist or is ambiguous | wrong column name | the columns are in the table above |
| `BARN-SQL-007` | 42804 / 42883 / 42846 / 22P02 / 2201B / 22023 | Type, function or value error | comparing text with a number, bad literal, unknown function | cast explicitly |
| `BARN-SQL-008` | 54000 | The statement would read or return more rows than `barn.max_rows` (never cut silently) | unbounded `select *` | add `WHERE key LIKE 'prefix%'` or `LIMIT`, or `SET barn.max_rows` (up to 1,000,000) |
| `BARN-SQL-009` | 42704 / 55P02 / 22023 | A session setting is unknown, not changeable or invalid | a client setting outside the list above | use an allowed setting |
| `BARN-SQL-010` | 42803 / 42P10 | Grouping or ordering rule violated | a column neither grouped nor aggregated | add it to `GROUP BY` or aggregate it |
| `BARN-SQL-011` | 22003 / 22012 / 22011 / 2201W / 2201F / 21000 / 22008 | Arithmetic or cardinality error | division by zero, overflow, negative `LIMIT`, a subquery with several rows | fix the data or expression |
| `BARN-SQL-012` | 42P02 | A `$n` parameter was not supplied | the client bound too few parameters | check the driver's parameter count |
| `BARN-SQL-013` | XX000 | Internal error, or a relation returned a row of the wrong width | a bug (the only `error`-level SQL code) | file it with the `statement_hash` from the log |
| `BARN-SQL-014` | 0A000 | A window function, an array form or a set-returning function in a statement that reads a BARN table | `row_number`, `ARRAY[..]`, `generate_series`, `unnest` | compute in the client; the construct works only over `pg_catalog` / `information_schema` |
| `BARN-SQL-099` | other | An SQL error with no specific code | a SQLSTATE without its own code | report it |

Related non-SQL codes a client can meet:

| Code | Meaning |
| --- | --- |
| `BARN-AUTH-001` (28P01) | credential refused; the client is always told the same thing, the reason is in the server log only |
| `BARN-CAT-001` (42P01) | relation missing or out of scope |
| `BARN-CAT-003` (54000) | a scan would read more than the byte limit |
| `BARN-STORE-001` (08006) | the object store did not answer |
| `BARN-STORE-004` | the read-only guard refused a write toward the store (a bug if seen) |

Errors are logged by code, fixed rule, statement shape and hash. Statement text, literals, identifiers a client typed and error messages are never logged.

## Tokens

The gateway has no user table. A credential is minted from a signing secret that is mounted as a file (`BARNSQL_SIGNING_SECRET_FILE`: at least 32 bytes, not group- or world-accessible, `BARN-CFG-003`).

```sh
BARNSQL_SIGNING_SECRET_FILE=/path/to/signing-secret \
  tidde-barnsql token --tenant acme --table acme/events --ttl 1h --user alice
```

| Flag | Meaning |
| --- | --- |
| `--tenant T` | a tenant the credential may read; repeat for several. At least one tenant or one `--conn` is required: there is no all-tenants token |
| `--table T/table` | optional; narrows the credential to named tables |
| `--conn NAME` | a registered data source instead of tenants (see below) |
| `--unmask NAME` | allow unmasked values for that data source; the name must also be given with `--conn` |
| `--ttl` | `90s`, `30m`, `1h`; default `1h`; more than 24 hours is refused (`BARN-AUTH-002`) |
| `--user` | required; it labels the audit rows |

The username starts `v1.` and carries the scope and expiry; the password is derived from it with the secret. The server stores no credential state, so any replica accepts any valid token and a token cannot outlive its expiry. Authentication is SCRAM-SHA-256 over TLS only: no `md5`, no `trust`, no cleartext, no channel binding.

A name outside the token's scope does not exist as far as the client can tell (`42P01`), so names cannot be probed.

## Read-only data sources and the masking guard

Besides BARN tables, the gateway can serve a registered **data source** as the connection's database. A token with `--conn NAME` opens it. Served engines are `postgres`, `redshift`, `mysql` and `mariadb`; other engines are refused (`BARN-GW-002`). The source session is itself opened read-only, so the guard below is the first of two locks.

**One statement.** A statement for a source must be one statement starting with `SELECT`, `WITH`, `SHOW`, `EXPLAIN`, `VALUES` or `TABLE`. These are refused with SQLSTATE 25006 and `BARN-GW-003`: a second statement, a write or session-changing keyword, `INTO`, a row-locking clause, `EXPLAIN ANALYZE`, and a call to a function that writes, reads server files, reaches another server or changes the session. The rule that fired is in the `source_statement_refused` log event.

**Masking.** Values from a source are masked as `[masked]` unless every one of these holds:

1. the token carries `unmask` for this connection;
2. the source's governance read for the tables involved succeeded (if it failed, everything is masked);
3. that read names no row-level security on the table and no security label on the table or column;
4. the connection's own mask rules (the `sql_gateway_mask` property: a list of `schema.table.column`, `table.column` or `column`) do not name the column.

A column is identified by where it comes from, not by the name the client sees, so an alias does not escape a rule. Pure metadata statements (the system catalogs, `SHOW`, `version()`) read no tenant data and are not masked. The console never mints a token with `unmask`; it is granted only with `--unmask` on the gateway host.

Data-source codes:

| Code | SQLSTATE | Meaning |
| --- | --- | --- |
| `BARN-GW-001` | 3D000 | the data source is not registered, or is disabled for the gateway (`sql_gateway=off`) |
| `BARN-GW-002` | 0A000 | the connection's engine is not served yet |
| `BARN-GW-003` | 25006 | the read-only guard refused the statement |
| `BARN-GW-004` | 28000 | the connection registry or its sealed credentials could not be read |
| `BARN-GW-005` | 08006 | the source could not be dialled, was refused by the dial policy, failed TLS verification or refused the registered login |
| `BARN-GW-006` | 54000 / 57014 | the statement hit the row, byte or time limit |
| `BARN-GW-007` | the source's | the source answered with an SQL error; its SQLSTATE is passed on |

## In the next release: the hardened SQL reader

The following is on an open branch and is **not in the current release**. The console's SQL reader sends one statement through the gateway under a screen that is stricter than the guard above.

The screen refuses, in addition to the guard:

- calls to any function that is not on a short allowlist of scalar, aggregate and window functions;
- `SHOW` forms that are not table, column, index or database metadata, system variables (`@@`), and identity keywords (`USER`, `CURRENT_USER`, ...);
- catalog relations that expose row values, other sessions' statement text, server settings or credentials (a statistics view, a session list, a settings view, a user-mapping view), also when written as a quoted name;
- control, invisible and non-ASCII characters outside string literals, and a backslash inside a quoted statement, because SQL dialects disagree on how those end a string.

It masks by default: only statements of one fixed shape are shown unmasked, namely a plain `SELECT` of named structural columns (names, types, nullability, ordinals, sizes, counts) from one allowlisted catalog relation, with a simple `WHERE`, `ORDER BY` and `LIMIT`, no alias, quote, cast or function but `count(*)`. Any other statement runs but its values are masked. A statement that can yield a whole-row value has its originless columns masked.

Reader codes (console side):

| Code | HTTP | Meaning | Fix |
| --- | --- | --- | --- |
| `BARN-SQL-020` | 200 | the statement ran; `truncated` says whether more rows existed | none |
| `BARN-SQL-021` | 400 | refused before it ran: more than one statement, a verb other than the allowed ones, a write keyword, `INTO`, a locking clause, a function that writes or reads files, or too long | send one read-only statement |
| `BARN-SQL-022` | 504 | ran past `statement_timeout_seconds` | narrow it or add `LIMIT` |
| `BARN-SQL-023` | 502 | the gateway or the source refused or did not answer | read the SQLSTATE, then the gateway events |
| `BARN-SQL-024` | 503 | the reader's limits row is missing or malformed in application metadata | import the seed; there is no default |
| `BARN-SQL-025` | 400 | the statement names a catalog relation that exposes values, sessions, settings or credentials | read the data through its table, which the gateway masks |

The reader's limits live in application metadata (`meta_sqlreader_config/limits`), seeded as 500 rows, a 1,000-row ceiling, 4 MiB response, 64 KiB per row, 15 s and 16,384 statement bytes (`appmeta/seed/sqlreader.toml` on the branch). The effective row cap is the smaller of the row limit and the ceiling.

## Limits

| Setting | Default | Meaning |
| --- | --- | --- |
| `BARNSQL_LISTEN` | `[::1]:5433` | wire listener; a non-loopback address needs TLS (`BARN-CFG-002`) |
| `BARNSQL_HEALTH_LISTEN` | `[::1]:5434` | `/healthz`, `/ready`, `/metrics` |
| `BARNSQL_MAX_CONNECTIONS` | 16 | |
| `BARNSQL_STATEMENT_TIMEOUT_SECS` | 30 | |
| `BARNSQL_MAX_ROWS` | 100,000 | per session `SET barn.max_rows` up to 1,000,000 |
| `BARNSQL_MAX_SCAN_BYTES` | 134,217,728 | a larger scan is refused (`BARN-CAT-003`), not cut |
| `BARNSQL_SOURCE_MAX_ROWS` | 100,000 | data sources; range 1 to 10,000,000 |
| `BARNSQL_SOURCE_MAX_BYTES` | 64 MiB | data sources; range 1 KiB to 1 GiB |
| `BARNSQL_SOURCE_TIMEOUT_SECS` | 30 | data sources; range 1 to 600 |

A limit hit is always an error, never a silently shortened result. `SELECT * FROM barn_meta.config` shows every effective value, secrets redacted. `tidde-barnsql check` verifies configuration, secret, TLS, the guard, the store and the audit credential. Operations (replicas, store outages, shutdown) are in BARN SQL gateway.
