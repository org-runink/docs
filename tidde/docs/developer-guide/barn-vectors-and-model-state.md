---
type: Guide
title: "BARN vectors, model state and time series"
description: "The three table families BARN carries for agents and harnesses: vector indexes with exact top-k search, learning-model checkpoints with lineage, and harness time series with rollups."
tags: [tidde, developer, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "BARN & Data Access"
x-runink-order: 23
resource: "https://docs.runink.org/tidde/docs/developer-guide/barn-vectors-and-model-state/"
---

# BARN vectors, model state and time series

BARN holds more than application metadata. The `barn-vec` crate (`rust/crates/barn-vec`) defines three **table families** for what agents and harnesses need to remember: vector indexes, the state of learning models, and harness time series. Each is stored as ordinary BARN rows, so they are versioned, append-only and sealed at rest like everything else.

## Where this stands

Be exact about what exists before you build on it (`rust/crates/barn-vec/src/lib.rs`, `docs/design/barn-vec.md`):

| Part | State |
| --- | --- |
| Binary formats, validating builders, encoders and decoders | built |
| Read side: exact top-k search, lineage reader, time-series readers, rollup builders, merge planning | built, as a library |
| Writing to storage | **not built.** The crate has no write path; writes are meant to go through BARN's write door and call these builders |
| `barn_meta` views (`vec_indexes`, `ts_series`, ...) and MCP tools for search, lineage and series | **not wired.** No other crate depends on `barn-vec` yet |
| Approximate search (HNSW, IVF-PQ), hybrid text search, SQL distance operators, percentile rollups, grouping by tag | not in version 1 |

So today this page is a reference for the formats and the read functions, not a feature you can click. Weights are never stored here: BARN does not host or train models.

## Principles

1. **One engine, three families.** Every row is an ordinary BARN table row. "Update" is a new row, "delete" is a tombstone, physical removal is vacuum.
2. **A reader at table version V sees one consistent state.** Immutable sealed objects plus a manifest row that names them. The manifest row is the only thing that changes, and it is versioned.
3. **Typed errors, no data in logs, hard limits on every request.** Codes are `BARN-VEC-NNN` (`rust/crates/barn-vec/ERRORS.md`).
4. **Exact search only.** Version 1 scans; it does not approximate.

All integers are little-endian. Every sealed object ends with a 16-byte trailer, the first 16 bytes of the SHA-256 of the body, as a corruption check; confidentiality and authenticity come from the BARN seal underneath. Strings are UTF-8 with a 16-bit length prefix and no control characters.

## Vector indexes: `vec/<index>`

`<index>` is a tenant-qualified name of at most 256 bytes. The tenant is also inside every segment and manifest and must match; a mixed-tenant segment set is refused.

| Key | Row | Mutable |
| --- | --- | --- |
| `vec/<index>/seg/<min_seq>-<sha8>` | a sealed segment | never; vacuum only |
| `vec/<index>/manifest/<generation>` | a manifest | never; a new generation is a new row |

**Segment.** A header with the dimension, the number of rows, the tenant, the embedding model id and version and a tag dictionary; then rows of id (1 to 128 bytes), a writer sequence number (unique per id across the index), flags (bit 0 marks a tombstone), up to 16 tags and the vector. A vector is `f32` or quantised `i8` (symmetric: scale is the largest absolute value divided by 127). Floats must be finite. A tombstone carries no vector.

**Manifest.** Names the segments (key, SHA-256, rows, tombstones, bytes, sequence range), the dimension, dtype, embedding model, a `disjoint` flag (no id appears in two segments: what a full merge produces) and the `vacuum_horizon_ver`. A reader never sees a segment it has no manifest for, and never a manifest whose segments are missing, because segments are written before the manifest commits and are not vacuumed while a manifest at or above the horizon names them.

**Search.** `search(manifest, segments, Query{vector, k, metric, filter, model, max_scan_rows})`:

- metric `cosine` (distance is `1 - cos`; a zero vector has distance 1) or `l2` (squared Euclidean);
- a tag filter (all-of, any-of, none-of) is applied **before** scoring;
- the visible row of an id is the one with the highest sequence; a tombstone hides the id;
- results are ordered by distance, then id, so ties are deterministic, and the distance kernel sums in a fixed order: the same query over the same bytes returns the same bytes;
- if you pass an embedding model id and version, they must equal the manifest's (`BARN-VEC-004`).

**Merge rule.** A segment's tier is the integer part of log base 4 of its rows divided by 1,024 (under 1,024 rows is tier 0). With at least 4 segments in a tier, the 8 oldest of the lowest such tier merge. A segment with more than 20% tombstones forces a full merge. Tombstones are dropped only when the merge covers every segment. The merge is deterministic and writes a new manifest generation; old segments stay readable as of older versions until vacuum.

**Time travel and erasure.** `as_of(V)` returns the newest manifest at or below `V`; a version before the first manifest or below the vacuum horizon is `BARN-VEC-005`. A tombstone hides an id at once, but its bytes remain in old segments and older manifests until a merge and a vacuum: deletion is not instant physical erasure.

## Model state: `modelstate/<model>`

| Key | Row |
| --- | --- |
| `modelstate/<model>/ckpt/<version>` | a checkpoint |
| `modelstate/<model>/evt/<ts_micros>/<seq>` | a promote, rollback or reject event |

A **checkpoint** records the model id, a monotonic version, an optional older parent, up to 64 finite metrics (names up to 64 bytes), the key and SHA-256 of the artifact (the weights stay in the object store), who created it and when. An **event** records the kind (promote, rollback, reject), the target version, who, a reason up to 256 bytes and up to 8 evidence run ids; a promote needs at least one. Rows hold digests and keys only, no weights and no text.

The **lineage reader** builds from checkpoints and events as of a table version, refuses a broken lineage (`BARN-VEC-006`: rows of two models, a duplicate version, an unknown parent, an event on an unknown checkpoint, a rollback to a version never promoted), and answers: `ancestors`, `descendants`, `common_ancestor`, `promotions`, `current` (replaying events in time order: promote and rollback set the serving version, reject does not), `current_at(ts)` and `metric(version, name)`. A lineage is read whole, with a depth limit of 10,000.

## Harness time series: `ts/<series>`

A series is one harness or dimension, for example `steps.<harness>`; rollups are per series.

| Key | Row |
| --- | --- |
| `ts/<series>/blk/<hour>/<shard>` | in-order points of one UTC hour |
| `ts/<series>/late/<hour>/<seq>` | late points of that hour |
| `ts/<series>/r1m/<hour>` | 1-minute rollup of that hour |
| `ts/<series>/r1h/<day>` | 1-hour rollup of that UTC day |
| `ts/<series>/blk/…` with flavour retired | the retention marker of an hour |

A **point** is a timestamp in microseconds, a sequence number unique per series, a finite `f64` value and a tag set of at most 8 tags such as `model=m1`. Blocks store points sorted by time with delta encoding, up to 3,600,000 points per block.

**Rollups.** Per bucket: count, sum, min, max, first and last (time, value). Buckets merge associatively, so a 1-hour rollup is built from 1-minute rollups. Rollups are built by a deterministic job and stamped with `built_from_ver`, the newest raw block version folded in. Percentiles are not in version 1.

**Readers.** `query_raw(blocks, from, to, as_of, tag)` returns points in order; at most 31 days and 5,000,000 points scanned. `query_buckets(…, bucket_secs, as_of)` returns buckets aligned to the epoch (`from` and `to` must be multiples of the bucket; at most 10,000 buckets). It uses a rollup for an hour only when that rollup is **current**, meaning no visible raw block of that hour has a version above its `built_from_ver`; otherwise it computes from raw. The answer reports `hours_from_rollup`, `hours_from_raw` and `retired_hours`, so you can see which path was taken.

**Late data.** A point is late when its time is before the newest committed timestamp minus the late window (default 300 seconds). Late points go to a late block of their own hour (info event `late_points_routed`, `BARN-VEC-009`), and a late block newer than a rollup makes that rollup stale for its span until the job rebuilds it.

**Retention.** A retention marker at version R hides every raw block of that hour at or below R; vacuum then removes them. Rollups outlive raw: bucket queries over a retired hour are still answered from a current rollup, and raw queries return nothing for it and report `retired_hours`. Reading as of a version before R still returns the raw points until vacuum passes it.

## Limits

| Limit | Value | Code |
| --- | --- | --- |
| dimension | 1 to 4,096 | `003` |
| `k` | 1 to 1,000 | `003` |
| id | 1 to 128 bytes | `008` |
| tags per row, tag length, dictionary size | 16, 64 bytes, 4,096 | `003` |
| rows per segment | 4,194,304 | `003` |
| sealed segment size when decoding | 1 GiB | `003` |
| segments per manifest | 4,096 | `003` |
| rows scanned per search | 16,000,000 (a caller may lower it) | `003` |
| filter tags per query | 32 | `003` |

(`rust/crates/barn-vec/src/limits.rs`.)

## Errors and observability

| Code | Meaning |
| --- | --- |
| `BARN-VEC-001` | malformed or corrupt object |
| `BARN-VEC-002` | dimension mismatch |
| `BARN-VEC-003` | limit exceeded |
| `BARN-VEC-004` | embedding model differs from the manifest's |
| `BARN-VEC-005` | version not found or vacuumed |
| `BARN-VEC-006` | lineage broken |
| `BARN-VEC-007` | invalid time range, bucket or alignment |
| `BARN-VEC-008` | invalid value: non-finite float, bad or duplicate id, over-long tag |
| `BARN-VEC-009` | a late point was routed (information) |
| `BARN-VEC-099` | internal error |

Events are JSON lines on stderr: `vec_search` (debug), `search_refused`, `ts_query` (debug), `ts_query_refused`, `lineage_refused`, `late_points_routed`. Counters: `barn_vec_search_total{outcome}`, `barn_vec_search_duration_seconds{metric}`, `barn_vec_ts_queries_total{kind}`, `barn_vec_late_points_total`, `barn_vec_errors_total{code}`. No ids, tags, values or vector contents are logged.

## Measuring it yourself

The crate ships a benchmark: `cargo run --release --example bench -p barn-vec`. It runs on synthetic data already decoded in memory, so it times the search and the readers, not a cold object store, and it makes no comparison with approximate indexes.
