---
type: Guide
title: "Migrate from an embedded analytics database"
description: "Export from an embedded analytics database, Parquet and CSV into BARN, and what a columnar workload gives up."
tags: [barn, user, migration]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Migrating to BARN"
x-runink-order: 70
resource: "https://docs.runink.org/barn/user-guide/migrate-from-duckdb/"
---

# Migrate from an embedded analytics database

Read [Migrating to Barn](migrating-to-barn.md) first.

## Export

DuckDB writes newline-delimited JSON directly:

```sql
COPY (SELECT * FROM people) TO 'rows.jsonl' (FORMAT JSON);
```

From the shell:

```sh
duckdb yourdb.duckdb -c "COPY (SELECT * FROM people) TO 'rows.jsonl' (FORMAT JSON);"
```

If you have a Parquet file rather than a database, DuckDB is also the shortest way
to convert it, since Barn has no Parquet reader:

```sh
duckdb -c "COPY (SELECT * FROM 'data.parquet') TO 'rows.jsonl' (FORMAT JSON);"
```

The same trick works for CSV: `SELECT * FROM 'data.csv'`.

## Choose the key

DuckDB tables often have no primary key. Pick a column that is genuinely unique, or
build one:

```sql
COPY (SELECT *, printf('%s:%s', tenant, id) AS barn_key FROM people)
  TO 'rows.jsonl' (FORMAT JSON);
```

Do not use `row_number()` unless the table is static. A row number changes between
exports, so a second import would write every row again under new keys instead of
replacing the old ones.

## Import

```sh
export BARN_KEK_HEX=<64 hex characters>
./barn-import /var/lib/barn public people barn_key < rows.jsonl
```

## Types

DuckDB's JSON export is close to what Barn wants, with two things to check:

- **`BLOB`** exports base64-encoded. As with other sources, prefer `payload_raw`
  when you need real bytes.
- **`DECIMAL`** exports as a number and may lose precision at the extremes. Cast to
  `VARCHAR` in the export if exactness matters.
- **`LIST` and `STRUCT`** export as JSON arrays and objects and are reachable with
  `->` and `#>`.

## What you give up

DuckDB is a columnar analytical engine; Barn is an append-only log with a read-only
SQL view over JSON documents. Aggregate queries that DuckDB answers by scanning one
column will, in Barn, read whole documents. If your workload is wide-table analytics
over many columns, measure before committing to the move.

What you gain is the log: every version is retained, `ver` and `ts` are on every
row, and an import can be re-run safely.

## Verified

The import side of this page is tested: the importer in
[Migrating to BARN](migrating-to-barn.md) was compiled and run against a real
table, and the same importer is used here.

The DuckDB `COPY ... (FORMAT JSON)` commands on this page are the documented form
and have **not** been run by us, unlike the PostgreSQL and ClickHouse pages, where
every command was executed. If you hit a difference, please open an issue so this
note can be replaced with a tested one.
