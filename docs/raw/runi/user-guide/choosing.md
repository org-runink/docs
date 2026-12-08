---
type: Guide
title: "Choosing a package"
description: "Eighteen packages, indexed by the job rather than the name."
tags: [runi, user, user-guide]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 10
resource: "https://docs.runink.org/runi/docs/guide/choosing/"
---

# Choosing a package

Eighteen packages, indexed by the job rather than the name.

## Understanding a column of numbers

| You want to | Package |
| --- | --- |
| Describe it — mean, median, quantiles, IQR | **`stats`** |
| Split and scale it for a model, the same way twice | **`stats`** |
| Ask whether a relationship is real, not noise | **`stats`** |

Start here. `stats` is the package most services need and the one most likely to be the
only one you take.

## A series that moves over time

| You want to | Package |
| --- | --- |
| Forecast it using the things that drive it | **`arimax`** |
| Find what repeats, and where the trend broke | **`season`** |
| Notice when it changes regime, as it happens | **`drift`** |
| Turn a cumulative counter into a rate, across wraps and resets | **`rate`** |
| Attribute a change to the part of a hierarchy responsible | **`tree`** |

## Deciding whether to act

| You want to | Package |
| --- | --- |
| Hold a decision until it stops flapping | **`sustain`** |
| Act less often than you are asked to — rate limit, back off, trip a breaker | **`throttle`** |
| Give a whole request one deadline, split honestly across its phases | **`budget`** |

## Working with a language model

| You want to | Package |
| --- | --- |
| Get JSON out of a reply, without guessing | **`salvage`** |
| Send and receive a table that costs fewer tokens than JSON | **`toon`** |
| Rank documents by the words they share, with no model at all | **`bm25`** |

## Storing and moving records

| You want to | Package |
| --- | --- |
| Read and write Avro and Avro OCF | **`avro`** |
| Keep append-only versioned tables with time travel, no database | **`barn`** |
| Make records nobody can quietly rewrite | **`chain`** |

## Reading configuration

| You want to | Package |
| --- | --- |
| Read a TOML file into structs, and refuse keys nobody reads | **`toml`** |

## Making a call cheaper

| You want to | Package |
| --- | --- |
| Memoise it, with single-flight so a miss happens once | **`memo`** |
| Defer it until first use, and start it early if you can | **`lazy`** |
