---
type: API Reference
title: "API reference"
description: "One page for each runi package, listing its exported types and functions with a one-line summary. Pages are generated from the Go doc comments in the source."
tags: [runi, developer, api-overview]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: runi
x-runink-guide: developer-guide
x-runink-group: "API Overview"
x-runink-order: 10
resource: "https://docs.runink.org/runi/docs/developer-guide/api-reference/"
---

# API reference

Runi is a library of small Go packages with no dependencies, for data and AI work. This page lists each package with what it does, and each name links to a page covering every exported symbol of that package. The page text comes from the Go doc comments in the source, so it follows the code.

The `ingress` package is on the main branch and is not in a tagged release yet, so it is not available with `go get` at a released version until the next release.

| Package | What it does |
| --- | --- |
| [`runi/stats`](pkg-stats.md) | Describe, split and scale a column, and test whether a relationship is real |
| [`runi/arimax`](pkg-arimax.md) | Forecast a series using the things that drive it |
| [`runi/season`](pkg-season.md) | Find the season and the trend breaks, then split the series apart |
| [`runi/bm25`](pkg-bm25.md) | Rank documents by the words they share |
| [`runi/salvage`](pkg-salvage.md) | Get JSON out of a language model's reply, without guessing |
| [`runi/avro`](pkg-avro.md) | Read and write Avro and Avro OCF files |
| [`runi/barn`](pkg-barn.md) | Append-only versioned tables with time travel, no database |
| [`runi/memo`](pkg-memo.md) | Memoise an expensive call, one allocation per miss |
| [`runi/lazy`](pkg-lazy.md) | Compute once, on first use, safely under concurrency |
| [`runi/budget`](pkg-budget.md) | One deadline for a whole request, split across its phases |
| [`runi/chain`](pkg-chain.md) | Tamper-evident chaining and verification of records |
| [`runi/ingress`](pkg-ingress.md) | Defensible evidence of who connected, behind a TLS-terminating proxy |
| [`runi/toon`](pkg-toon.md) | A compact object notation that costs fewer tokens than JSON |
| [`runi/toml`](pkg-toml.md) | Read TOML v1.0.0 configuration files into Go values, strictly if asked |
| [`runi/drift`](pkg-drift.md) | Streaming change detection over a moving baseline |
| [`runi/rate`](pkg-rate.md) | Cumulative counters into per-interval rates, across wraps and resets |
| [`runi/tree`](pkg-tree.md) | Subtree sums and maxima of a hierarchy, kept current |
| [`runi/sustain`](pkg-sustain.md) | Threshold decisions that do not flap |
| [`runi/throttle`](pkg-throttle.md) | Cap how often something acts |
