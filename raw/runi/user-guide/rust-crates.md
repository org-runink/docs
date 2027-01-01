---
type: Guide
title: "Runi for Rust on crates.io"
description: "The Runi libraries published for Rust on crates.io: the twenty-one crates, how to add one to a project, their Apache-2.0 licence, and the three similarly named crates that are not ours."
tags: [runi, user, user-guide, rust]
okf_version: "0.3"
updated: "2026-12-31"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 7
resource: "https://docs.runink.org/runi/user-guide/rust-crates/"
---

# Runi for Rust on crates.io

Runi is Runink's open library of small building blocks for the data and AI work inside a running service: statistics, forecasting, search ranking, model-output repair, deadlines, rate limits, tamper-evident records, sealed storage. Besides the Go packages described in the rest of this guide, the same family is published for Rust on [crates.io](https://crates.io), under the name `runi-<topic>`. Every crate below is licensed Apache-2.0, so you may use, copy and modify it in your own work under that licence.

## Add a crate to your project

Add the crate you need by name. Add only the crates you use; cargo fetches whatever a crate itself depends on.

```bash
cargo add runi-bm25
```

## The crates

| Crate | What it does | Latest version when this page was written |
| --- | --- | --- |
| [`runi-avro`](https://crates.io/crates/runi-avro) | Apache Avro binary encoding and Object Container Files (null and deflate codecs), standard library only. | 0.1.0 |
| [`runi-barn`](https://crates.io/crates/runi-barn) | Append-only versioned key/value tables on an object store: Avro data files, a JSON commit log, time travel, every object sealed at rest. | 0.2.0 |
| [`runi-barn-opensearch`](https://crates.io/crates/runi-barn-opensearch) | Index a Barn table's change feed into OpenSearch through the _bulk API: idempotent replays, partial-failure reports, retry with backoff. | 0.1.1 |
| [`runi-barn-otel`](https://crates.io/crates/runi-barn-otel) | OpenTelemetry traces and metrics for Barn: a Store wrapper counting and timing every object-store call and every lost commit race, plus table-operation spans. | 0.1.1 |
| [`runi-bm25`](https://crates.io/crates/runi-bm25) | BM25 document ranking: Unicode tokeniser, flat postings, explained scores. | 0.1.0 |
| [`runi-budget`](https://crates.io/crates/runi-budget) | One deadline split between the phases of a piece of work, with an honest ledger of how each spent its share. | 0.1.0 |
| [`runi-chain`](https://crates.io/crates/runi-chain) | Tamper-evident hash chains: seal records, verify where and how a chain broke. | 0.1.0 |
| [`runi-context`](https://crates.io/crates/runi-context) | Cancellation and deadlines for blocking waits, the standard-library analogue of Go's `context.Context`. | 0.1.0 |
| [`runi-delta`](https://crates.io/crates/runi-delta) | Embedded Delta Lake tables (Parquet data plus a JSON `_delta_log`), every file sealed at rest. | 0.1.0 |
| [`runi-drift`](https://crates.io/crates/runi-drift) | Streaming regime-change detection: Welford, EWMA, EWMA chart, CUSUM, Page-Hinkley and decayed counter rates. | 0.1.0 |
| [`runi-forecast`](https://crates.io/crates/runi-forecast) | ARIMAX fitting and forecasting, and seasonal decomposition (period detection, Fourier seasonality, trend changepoints). | 0.1.0 |
| [`runi-lazy`](https://crates.io/crates/runi-lazy) | Deferred values computed at most once, that can be started early and composed. | 0.1.0 |
| [`runi-rate`](https://crates.io/crates/runi-rate) | Per-interval rates from cumulative counters (wraps and resets), windowed min/max, peak and polling-interval summaries. | 0.1.0 |
| [`runi-salvage`](https://crates.io/crates/runi-salvage) | JSON out of a language model's reply: scan prose for balanced values and decode the first that fits a typed destination. | 0.1.0 |
| [`runi-seal`](https://crates.io/crates/runi-seal) | AES-256-GCM envelope encryption for data at rest: a random data key per object, wrapped by a rotating key-encryption key. | 0.1.0 |
| [`runi-stats`](https://crates.io/crates/runi-stats) | Describe, split, scale and test a column: the first ten minutes of a data problem. | 0.1.0 |
| [`runi-sustain`](https://crates.io/crates/runi-sustain) | Anti-flap decisions on noisy series: hysteresis, debounce, N-of-M, banded levels with deadbands, slew limiting. | 0.1.0 |
| [`runi-throttle`](https://crates.io/crates/runi-throttle) | Caps on how often something acts: GCRA bucket, fixed-window quota, per-key cooldown, jittered backoff, circuit breaker. | 0.1.0 |
| [`runi-toml`](https://crates.io/crates/runi-toml) | A strict TOML v1.0.0 reader: the document as values, with the line and column of every problem, standard library only. | 0.1.0 |
| [`runi-toon`](https://crates.io/crates/runi-toon) | TOON, the token-frugal table format models write: reader, writer, typed encode and decode. | 0.1.0 |
| [`runi-tree`](https://crates.io/crates/runi-tree) | Subtree sums, maxima and top-k over a hierarchy, kept current as single nodes change, standard library only. | 0.1.0 |

The descriptions are the ones shown on each crate's crates.io page. Versions move; crates.io is the source of truth for the current one.

## Crates with similar names that are not Runi

Three crates on crates.io have names that look like ours but belong to other, unrelated projects, with different owners and licences: `runi`, `runi-core` and `runi-cli-macros`. The Runink libraries are only the twenty-one `runi-<topic>` crates in the table above. If you type `cargo add runi` you get someone else's crate, so always use the full crate name from the table.

## Where to go next

- To use the Go packages instead, see [Installing](install.md).
- To pick a package for a job, see [Choosing a package](choosing.md).
- For what Runi is and how it is built, see [What runi is](overview.md).
