---
type: Guide
title: "Vectors reference (barn-vec)"
description: "barn-vec is a Rust library crate. Read this page first for what is not there:"
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Reference"
x-runink-order: 240
resource: "https://docs.runink.org/barn/developer-guide/vectors-reference"
---


# Vectors reference (barn-vec)

`barn-vec` is a Rust library crate. Read this page first for what is **not** there:

| Question | Answer |
| --- | --- |
| Can I write vectors through BARN? | **No.** The crate has no write path to storage. Its own header says writes "go through the Barn write door later" |
| Can I query vectors with SQL? | **No.** The SQL gateway does not use the crate |
| Can an agent search vectors over MCP? | **No.** `barn-mcp` has no vector tool and does not depend on the crate (see [MCP reference](/barn/developer-guide/mcp-reference)) |
| Is there a network service? | No. It is a library with no binary |

So today `barn-vec` is a building block, not a feature a BARN user can reach. For the console view of the same topic see BARN vectors, model state and time series in the TIDDE guide.

## What the library does

The library states its scope: version 1 is the **read side and the pure encoders**. In code that means:

- typed rows and binary encoders and decoders with checksums, so a stored object that is truncated or corrupt is refused rather than misread (`BARN-VEC-001`);
- an **exact** nearest-neighbour search, not an approximate one, over a set of segments. Distances are cosine or squared Euclidean. Tag filters (all of, any of, none of) are applied before scoring. A newer row shadows an older row of the same id, and deleted ids are honoured. The same query over the same bytes gives the same bytes;
- reading a table version: a search or range can be run "as of" a version (`BARN-VEC-005` when it does not exist or was vacuumed);
- a reader for learning-model state lineage, and a reader for harness time series with range and rolled-up queries.

Whether and when these become part of the BARN write path, the SQL view or MCP is not decided by this page; nothing here is a promise.

## Limits

Every limit below maps to `BARN-VEC-003` when exceeded.

| Limit | Value |
| --- | --- |
| vector dimension | 4,096 |
| results per search (`k`) | 1,000 |
| rows scanned by one search | 16,000,000 |
| id length | 128 |
| tags per row / tag length | 16 / 64 |
| tags in a filter | 32 |
| rows per segment | 4,194,304 |
| segments per manifest | 4,096 |
| time-series raw range | 31 days |
| time-series points scanned / buckets | 5,000,000 / 10,000 |
| late-data window (default) | 300 s |

## Error codes

From the component'"'"'s error list. Messages carry names and numbers only, never ids, tags or values.

| Code | Meaning | Cause | Fix |
| --- | --- | --- | --- |
| `BARN-VEC-001` | a stored row or object is malformed (magic, version, length, checksum) | corrupt object, truncated read, newer writer | check the object's checksum; re-read |
| `BARN-VEC-002` | dimension mismatch between query and index | wrong embedding model | embed with the model the index names |
| `BARN-VEC-003` | a request exceeds a documented limit | unbounded query | narrow; the message names the limit |
| `BARN-VEC-004` | embedding model id or version differs between query and index | model upgraded, index not rebuilt | re-embed the query or rebuild the index |
| `BARN-VEC-005` | the `AS OF` version does not exist or was vacuumed | version beyond head or below the vacuum horizon | list the versions |
| `BARN-VEC-006` | the model-state lineage is broken | writer bug or vacuumed parent | check the parent links |
| `BARN-VEC-007` | a time-series query has an invalid range, bucket or aggregate | `from` after `to`, unaligned bounds, too many buckets | align the bounds, see the limits |
| `BARN-VEC-008` | a value is not valid (NaN or infinite float, empty id, over-long tag, duplicate id) | a producer bug | fix the producer |
| `BARN-VEC-009` | a late point arrived outside the late window and went to the late segment | backfill, clock skew | expected for backfills |
| `BARN-VEC-099` | internal error | a bug | file it with the `trace_id` |
