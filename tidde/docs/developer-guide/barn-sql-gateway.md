---
type: Guide
title: "BARN SQL gateway"
description: "Browse BARN tables from DBeaver, psql or any PostgreSQL client, read-only, over the PostgreSQL wire protocol, with a guard that refuses every write."
tags: [tidde, developer, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "BARN & Data Access"
x-runink-order: 20
resource: "https://docs.runink.org/tidde/docs/developer-guide/barn-sql-gateway/"
---

# BARN SQL gateway

The gateway (`tidde-barnsql`) lets you look at BARN, the application metastore, the way you look at any database: open DBeaver or `psql`, pick a table, run a `SELECT`. It speaks the PostgreSQL wire protocol (v3) and is **read-only**: it never writes to BARN, and it refuses every statement that could (`rust/crates/tidde-barnsql/src/lib.rs`).

BARN itself is a versioned key/value table on an object store: immutable data files plus a commit log, with time travel by version. It has no SQL of its own. The gateway adds a SQL view over a scan of one table.

## What you see

| In the client | Is |
| --- | --- |
| a **schema** | a tenant |
| a **table** | a BARN table, for example `acme.events` |
| columns | `key`, `op`, `ts`, `ver`, `ord`, `payload` (`jsonb`), `payload_raw` (`bytea`) |

`payload` is filled when the stored bytes are valid JSON, otherwise `payload_raw` is. `payload ->> 'field'`, `payload #>> '{a,b}'` and `::` casts work. By default you see the latest live rows; `SET barn.include_deleted = on` adds deleted keys as `op = 'del'` (`docs/design/barn-sql-gateway-runbook.md`).

**Time travel.** Read a table as of an older version:

```sql
SELECT count(*) FROM acme.events AS OF VERSION 42;
```

`SET barn.as_of_version` does the same for a session. A version that does not exist or was vacuumed is refused (`BARN-CAT-002`).

**The `barn_meta` schema** shows what is happening to the data, as ordinary tables:

| View | Shows |
| --- | --- |
| `tables` | head version, live files and bytes, stored rows, tombstones, last commit, `stale` |
| `log` | every commit: version, parent, writer, operation, files added and removed |
| `files`, `checkpoints`, `stats` | the data files, checkpoints and counters of a table |
| `sessions` | connections of this gateway replica (your own) |
| `audit`, `audit_status` | statements run (text cut to 512 characters) and whether audit is persisted |
| `cluster`, `store_nodes`, `cluster_events` | the replicated store under BARN: leader, term, quorum, applied index |
| `events`, `config` | the gateway's recent events and its effective configuration, secrets redacted |

`tables.rows` counts stored records, including overwritten keys and tombstones, until a compaction merges them, so it can be larger than `count(*)`.

## SQL that is supported

One BARN table per statement: `SELECT [DISTINCT] … FROM table [alias] [WHERE] [GROUP BY] [HAVING] [ORDER BY] [LIMIT] [OFFSET]`, the usual comparison, `LIKE`/`ILIKE`, `IN`, `BETWEEN`, `IS NULL`, `CASE`, arithmetic and `||`, `count`/`sum`/`avg`/`min`/`max`, `lower`/`upper`/`length`/`coalesce`/`nullif`/`substr`, `now()`, `date_trunc`, `extract`, the `jsonb` operators, and `EXPLAIN` (it shows the plan: scan, pushed key prefix, version).

Not supported over a BARN table, and refused with SQLSTATE `0A000` instead of answered wrongly:

- joins, subqueries and common table expressions (`BARN-SQL-002`, `BARN-SQL-003`)
- window functions, arrays and set-returning functions such as `generate_series` or `unnest` (`BARN-SQL-014`)
- `COPY`, binary result formats, logical replication

Joins and these functions do work over `pg_catalog` and `information_schema`, which is what DBeaver and JDBC use to build their navigators (`rust/crates/tidde-barnsql/ERRORS.md`).

## Connect

### 1. Mint a short-lived credential

The gateway has no user table. A credential is a token minted from a signing secret that sits in a Kubernetes Secret and is mounted as a file. Point at the file, never paste its content:

```sh
BARNSQL_SIGNING_SECRET_FILE=/path/to/signing-secret \
  tidde-barnsql token --tenant acme --table acme/events --ttl 1h --user alice
```

| Flag | Meaning |
| --- | --- |
| `--tenant T` | a tenant the credential may read; repeat for several. At least one is required: there is no all-tenants token |
| `--table T/table` | optional; narrows the credential to named tables |
| `--conn NAME`, `--unmask NAME` | a registered data source instead of tenants; see [Data sources and Test SQL access](../../user-guide/data-sources-and-test-sql-access/) |
| `--ttl` | `90s`, `30m`, `1h`, `2h30m`; default `1h`; more than `24h` is refused |
| `--user` | required; it labels the audit rows |
| `--host`, `--port` | only printed in the connection settings (defaults `localhost`, `5433`) |

It prints a username (starting `v1.`, long, because it carries the scope and expiry), the password and the client settings. The server keeps no credential state: the password is derived from the username and the secret, so any replica accepts any token and a token cannot outlive its expiry (`rust/crates/tidde-barnsql/src/barn/cli.rs`). Every refusal looks the same to the client (`28P01`); the reason is in the server log only.

The console's Barn page can mint the same credential for you; see [Barn console](../../user-guide/barn-console/).

### 2. Reach the gateway

The gateway is not on a public address. In the cluster it is a `ClusterIP` Service, and the network policy admits only the `tidde-system` namespace. Reach it with a port-forward:

```sh
kubectl -n tidde-system port-forward svc/tidde-barnsql 5433:5433
```

A port-forward picks one replica; if that pod is replaced, run it again.

### 3. DBeaver

New connection, driver **PostgreSQL**:

| Field | Value |
| --- | --- |
| Host / Port | `localhost` / `5433` (or the address you forwarded) |
| Database | `barn`. It does not choose the data: the tenant is the schema |
| Authentication | Database Native |
| Username / Password | from the token |
| SSL tab | Use SSL on; mode `require`, or `verify-ca` with the cluster CA certificate |
| General tab | tick **Read-only connection** (the gateway is read-only anyway) |

### 4. psql

```sh
PGSSLMODE=require psql "host=localhost port=5433 dbname=barn user=<username from the token>"
```

The password is asked for. `psql \d <table>` needs catalog relations the gateway does not provide; use `information_schema.columns` instead.

### First queries

```sql
SELECT * FROM barn_meta.tables;      -- what you may see
SELECT * FROM barn_meta.log;         -- the commit log
SELECT payload ->> 'status' AS status, count(*)
  FROM acme.orders GROUP BY 1 ORDER BY 2 DESC;
```

## Why it is safe to point a tool at it

BARN rows are tenant data sealed at rest. The gateway opens them, so it is as sensitive as the object store, and it is built that way (`docs/design/barn-sql-gateway.md`).

- **Read-only in two places.** A guard in front of the engine classifies every statement before the engine sees a byte, and refuses writes with SQLSTATE `25006` (`BARN-SQL-004`): `INSERT`, `UPDATE`, `DELETE`, DDL, `COPY`, and any function with side effects (`rust/crates/tidde-barnsql/src/wire/guard.rs`). The object-store credential the gateway holds is read-only as well, and a write toward the store is itself refused (`BARN-STORE-004`).
- **Scope per credential.** A credential names tenants and optionally tables. What is outside it does not exist: the answer is `42P01`, never "denied", so a name cannot be probed.
- **TLS and SCRAM-SHA-256 only.** No `md5`, no `trust`, no cleartext password. A listen address other than loopback without TLS files is refused at startup (`BARN-CFG-002`) (`rust/crates/tidde-barnsql/src/auth/mod.rs`).
- **Audit.** Every connect, authentication failure, statement and refusal is recorded. Statement text is cut to 512 characters and row contents are never logged. Rows of the audit are readable in `barn_meta.audit`.
- **Limits.** The default per-statement limits are 30 s timeout, 100,000 rows, 128 MiB scanned and 16 connections. A scan that would exceed the byte cap is refused with `54000` rather than cut silently; narrow it with `WHERE key LIKE 'prefix%'` or `AS OF VERSION`.

## Operating it

| Setting | Default | Meaning |
| --- | --- | --- |
| `BARNSQL_LISTEN` | `[::1]:5433` | the PostgreSQL wire listener |
| `BARNSQL_HEALTH_LISTEN` | `[::1]:5434` | `/healthz`, `/ready`, `/metrics` |
| `BARNSQL_TLS_CERT_FILE`, `BARNSQL_TLS_KEY_FILE` | unset | give both or neither |
| `BARNSQL_SIGNING_SECRET_FILE` | unset | at least 32 bytes, not group- or world-accessible |
| `BARNSQL_MAX_CONNECTIONS` | `16` | |
| `BARNSQL_STATEMENT_TIMEOUT_SECS` | `30` | |
| `BARNSQL_MAX_ROWS` | `100000` | a client can lower it per session with `SET barn.max_rows`, up to 1,000,000 |
| `BARNSQL_MAX_SCAN_BYTES` | `134217728` | |
| `BARNSQL_STALE_BOUND_SECS` | `300` | how long a cached listing may be served when the store is unreadable |
| `BARNSQL_STORE_TIMEOUT_SECS`, `BARNSQL_SCAN_TIMEOUT_SECS` | `15`, `60` | |
| `BARNSQL_LOG` | `info` | for example `info,barnsql.barn.source=debug` |

`SELECT * FROM barn_meta.config` shows every effective value and where it came from (`default`, `env` or `file`).

The commands are `tidde-barnsql serve | token | check | sources | smoke`. `check` verifies configuration, the secret file, TLS files, the read-only guard, the store, every table log and the audit credential, and prints PASS, FAIL or SKIP with the fix (`rust/crates/tidde-barnsql/src/main.rs`).

**Availability.** The gateway is stateless; the deployment files ask for 2 replicas, a rolling update that never drops below the running count and a disruption budget of one (`grpc/infrastructure/apps/tidde/kustomize/barnsql/`). It cannot be more available than the object store under it. When the store is down, listings are served from cache up to the stale bound (`barn_meta.tables.stale = true`), a data scan fails with `08006` within its timeout, and `/ready` goes red so the replica leaves the Service. During a leader change in the replicated store, reads are retried up to 6 times with a backoff from 50 ms doubling to 1 s, never past the statement deadline (`BARN-STORE-007`, `BARN-STORE-008`). A statement may fail once during an election; it never returns a wrong or partial answer.

On shutdown the replica turns not-ready, stops accepting, lets running statements finish up to `BARNSQL_DRAIN_SECS` (default 25) and exits.

The gateway logs one JSON object per line on stderr, with a stable `error_code` on every failure; the codes, their SQLSTATE and what to do are in `rust/crates/tidde-barnsql/ERRORS.md`.

## In the next release

The deployment of the gateway inside `tidde-system`, with its TLS certificate from the mesh CA and its read-only store credential, is part of a change that is not on the main branch yet. The base manifests above exist, but they are not applied by default.

## Not provided

Writes of any kind, joins, subqueries and common table expressions over BARN tables, `COPY`, binary results, a public listener, an all-tenants token, and a SQL editor in the console (the console shows the same `barn_meta` views and mints a credential).
