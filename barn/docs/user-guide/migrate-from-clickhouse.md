---
type: Guide
title: "Migrate from a columnar analytics server"
description: "Chunked export, the non-unique sorting-key trap, 64-bit integers, and workload fit."
tags: [barn, user, migration]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Migrating to BARN"
x-runink-order: 80
resource: "https://docs.runink.org/barn/user-guide/migrate-from-clickhouse/"
---

# Migrate from a columnar analytics server

Read [Migrating to Barn](migrating-to-barn.md) first.

## Export

ClickHouse has a format that is exactly one JSON object per line:

```sh
clickhouse-client --query \
  "SELECT * FROM people FORMAT JSONEachRow" > rows.jsonl
```

For a large table, export in ordered chunks so a failure can be resumed rather than
restarted:

```sh
clickhouse-client --query \
  "SELECT * FROM people ORDER BY id LIMIT 1000000 OFFSET 0 FORMAT JSONEachRow" \
  > rows-000.jsonl
```

Import each chunk as it lands. Because keys replace rather than duplicate, a chunk
that is imported twice after a retry costs nothing.

## Choose the key

ClickHouse's sorting key is usually the right choice, but it is **not required to be
unique**, and that is the trap in this migration. Two rows sharing a key means the
second replaces the first, and the import will quietly finish with fewer rows than
the source.

Check first:

```sql
SELECT count() AS rows, uniqExact(id) AS distinct_ids FROM people;
```

If those differ, build a composite key in the export:

```sql
SELECT *, concat(toString(id), ':', toString(event_time)) AS barn_key
FROM people FORMAT JSONEachRow
```

## Import

```sh
export BARN_KEK_HEX=<64 hex characters>
./barn-import /var/lib/barn public people barn_key < rows.jsonl
```

## Types

- **`DateTime` / `DateTime64`** export as strings. Use
  `SETTINGS date_time_output_format = 'iso'` for ISO-8601, which sorts and compares
  as text correctly.
- **`UInt64` and `Int64`** can exceed what a JSON number holds exactly. ClickHouse
  has a setting for this: `SETTINGS output_format_json_quote_64bit_integers = 1`
  exports them as strings, which is what you want for keys and identifiers.
- **`Nullable`** becomes JSON `null`.
- **`Array` and `Map`** export as JSON arrays and objects.
- **`LowCardinality`** is a storage detail and exports as the underlying type.

## What you give up

ClickHouse answers aggregate queries over billions of rows by reading a few columns.
Barn reads whole JSON documents and has no columnar index. A migration that moves an
analytical workload onto Barn will be slower, often by a lot, and no amount of query
tuning closes that gap — it is a difference in storage shape.

Barn suits the metadata, state and audit side of a system: the tables where you want
every version retained, a commit log, and a key you can address a row by. Moving a
wide fact table is usually the wrong call.

## Verified

The export commands and both settings on this page were run against ClickHouse and
produced the output described.

The defaults are the thing to watch. Unset, the export gives a space-separated
timestamp and an unquoted 64-bit integer:

```json
{"id":1,"evt":"2026-01-02 03:04:05","big":18446744073709551615}
```

With `date_time_output_format = 'iso'` and
`output_format_json_quote_64bit_integers = 1`:

```json
{"id":"1","evt":"2026-01-02T03:04:05Z","big":"18446744073709551615"}
```

Note that the quoting setting also quotes `id`. That is usually what you want,
because the key is written as text either way, and a quoted integer survives the
round trip without any chance of a float conversion.
