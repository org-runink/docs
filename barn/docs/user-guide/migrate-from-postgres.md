---
type: Guide
title: "Migrate from a relational database"
description: "Export, key choice, type mapping and what vector embeddings can and cannot do in BARN."
tags: [barn, user, migration]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Migrating to BARN"
x-runink-order: 60
resource: "https://docs.runink.org/barn/user-guide/migrate-from-postgres/"
---

# Migrate from a relational database

Read [Migrating to Barn](migrating-to-barn.md) first: it explains the row shape, the
read-only SQL surface and the importer used here.

## Export

One row per line, as JSON:

```sh
psql -d yourdb -At -c \
  "SELECT row_to_json(t) FROM public.people t" > rows.jsonl
```

For a large table, stream it to avoid holding the result in memory:

```sh
psql -d yourdb -At -c \
  "\copy (SELECT row_to_json(t) FROM public.people t) TO 'rows.jsonl'"
```

## Choose the key

Use the primary key. If it is composite, build the key in the query so it stays
stable and unique:

```sql
SELECT row_to_json(t) FROM (
  SELECT tenant_id || ':' || id AS barn_key, * FROM public.people
) t
```

Then import with `barn_key` as the key field.

## Import

```sh
export BARN_KEK_HEX=<64 hex characters>
./barn-import /var/lib/barn public people id < rows.jsonl
```

## What your queries become

| PostgreSQL | Barn |
| --- | --- |
| `SELECT name FROM people` | `SELECT payload->>'name' FROM people` |
| `WHERE email = $1` | `WHERE payload->>'email' = $1` |
| `WHERE age > 30` | `WHERE (payload->>'age')::int > 30` |
| `SELECT * FROM people` | `SELECT key, payload FROM people` |

Types are the thing to watch. Everything inside `payload` is JSON, so numeric and
date comparisons need a cast. `payload->>'age'` is text; `(payload->>'age')::int`
is a number.

## Types that need thought

- **`timestamp` / `date`** export as ISO-8601 strings and compare correctly as text
  when the format is consistent, which `row_to_json` guarantees. Cast when you need
  date arithmetic.
- **`numeric`** exports as a JSON number. Very large or high-precision values are
  worth checking after import; if exactness matters, export them as text with
  `to_char` and cast on read.
- **`bytea`** exports as a hex string. If you need the raw bytes, keep them out of
  the payload and use `payload_raw` instead.
- **`NULL`** becomes JSON `null`. `payload->>'x'` yields SQL NULL for it, so
  `IS NULL` behaves as you expect.
- **Arrays and composites** survive as JSON arrays and objects, reachable with
  `->` and `#>`.

## pgvector

**Barn has no vector type, no vector index and no distance function.** There is no
`<->`, no cosine similarity and no ANN search. This is a real limitation, not a
syntax difference, and it is the one thing to settle before migrating a vector
workload.

What does work: embeddings export as JSON arrays and are stored and returned intact.

```sh
psql -d yourdb -At -c \
  "SELECT row_to_json(t) FROM (
     SELECT id, content, embedding::float4[] AS embedding FROM docs
   ) t" > rows.jsonl
```

Casting `vector` to `float4[]` is what makes it export as a JSON array rather than
pgvector's text form. After import:

```sql
SELECT key, payload->'embedding' FROM docs LIMIT 1;
SELECT jsonb_array_length(payload->'embedding') FROM docs LIMIT 1;
```

The vectors are all there and the dimensions are intact. What you cannot do is ask
Barn for the nearest neighbours — ranking has to happen in your application, after
reading the candidates out. For a small corpus that is often fine. For a large one,
with an ANN index doing the work today, Barn is not a replacement for that part of
your stack, and you should keep the vector search where it is.

## Verify

```sql
SELECT count(*) FROM people;
```

Compare it with `SELECT count(*) FROM public.people` on the source. The counts
should match exactly; if they do not, the usual cause is a key collision, which
means two source rows shared the key you chose and one replaced the other.

## Verified

Every command on this page was run against PostgreSQL 16 with the `vector`
extension, and the exported rows were imported into a real Barn table and read
back. The type notes above are what the export actually produced, not what it
should produce.

The `::float4[]` cast is the part worth keeping. Without it, pgvector exports the
embedding as a *string*:

```json
{"id":1,"embedding":"[0.1,0.2,0.3]"}
```

With it, the embedding is a JSON array that Barn stores and returns as an array:

```json
{"id":1,"content":"hello","embedding":[0.1,0.2,0.3]}
```
