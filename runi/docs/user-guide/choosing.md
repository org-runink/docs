---
type: Guide
title: "Choosing a package"
description: "Find the runi package for the job you are doing: statistics, forecasting, change detection, language-model output, storage, configuration and caching."
tags: [runi, user, user-guide]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 3
resource: "https://docs.runink.org/runi/user-guide/choosing/"
---

# Choosing a package

Runi is a library of small, dependency-free Go packages for data and AI work. This page lists them by the job you are doing rather than by name, and each name links to its API page.

## Understanding a column of numbers

| You want to | Package |
| --- | --- |
| Describe it — mean, median, quantiles, IQR | [`stats`](../developer-guide/pkg-stats.md) |
| Split and scale it for a model, the same way twice | [`stats`](../developer-guide/pkg-stats.md) |
| Ask whether a relationship is real, not noise | [`stats`](../developer-guide/pkg-stats.md) |

Start with `stats`. It is the package most services need and the one most likely to be the
only one you take.

## A series that moves over time

| You want to | Package |
| --- | --- |
| Forecast it using the things that drive it | [`arimax`](../developer-guide/pkg-arimax.md) |
| Find what repeats, and where the trend broke | [`season`](../developer-guide/pkg-season.md) |
| Notice when it changes regime, as it happens | [`drift`](../developer-guide/pkg-drift.md) |
| Turn a cumulative counter into a rate, across wraps and resets | [`rate`](../developer-guide/pkg-rate.md) |
| Attribute a change to the part of a hierarchy responsible | [`tree`](../developer-guide/pkg-tree.md) |

## Deciding whether to act

| You want to | Package |
| --- | --- |
| Hold a decision until it stops flapping | [`sustain`](../developer-guide/pkg-sustain.md) |
| Act less often than you are asked to — rate limit, back off, trip a breaker | [`throttle`](../developer-guide/pkg-throttle.md) |
| Give a whole request one deadline, split honestly across its phases | [`budget`](../developer-guide/pkg-budget.md) |

## Working with a language model

| You want to | Package |
| --- | --- |
| Get JSON out of a reply, without guessing | [`salvage`](../developer-guide/pkg-salvage.md) |
| Send and receive a table that costs fewer tokens than JSON | [`toon`](../developer-guide/pkg-toon.md) |
| Rank documents by the words they share, with no model at all | [`bm25`](../developer-guide/pkg-bm25.md) |

## Storing and moving records

| You want to | Package |
| --- | --- |
| Read and write Avro and Avro OCF | [`avro`](../developer-guide/pkg-avro.md) |
| Keep append-only versioned tables with time travel, no database | [`barn`](../developer-guide/pkg-barn.md) |
| Make records nobody can quietly rewrite | [`chain`](../developer-guide/pkg-chain.md) |
| Record who connected, behind a TLS-terminating proxy, defensibly | [`ingress`](../developer-guide/pkg-ingress.md) |
| Send logs and metrics to an OpenTelemetry collector, with no dependencies | [`otlp`](../developer-guide/pkg-otlp.md) |

## Reading configuration

| You want to | Package |
| --- | --- |
| Read a TOML file into structs, and refuse keys nobody reads | [`toml`](../developer-guide/pkg-toml.md) |

## Making a call cheaper

| You want to | Package |
| --- | --- |
| Memoise it, with single-flight so a miss happens once | [`memo`](../developer-guide/pkg-memo.md) |
| Defer it until first use, and start it early if you can | [`lazy`](../developer-guide/pkg-lazy.md) |
