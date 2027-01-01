---
type: Guide
title: "What runi is"
description: "Runi is a library of small Go packages with no dependencies, for the data and AI work inside a running service. It is Apache-2.0 licensed."
tags: [runi, user, overview]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/runi/user-guide/overview/"
---

# What runi is

Runi is a library of twenty small Go packages for the data and AI work that shows up inside a running service. Every package uses only the Go standard library, and each one stands on its own. The code is licensed under Apache-2.0 and lives at [github.com/org-runink/runi](https://github.com/org-runink/runi).

The jobs it covers include describing a column of numbers, ranking documents, getting JSON out of a language model's reply, forecasting a series, versioning a table and deciding whether a signal has really changed. [Choosing a package](choosing.md) lists every job and the package that does it.

## The three promises

- **Zero dependencies.** Every package uses the standard library only. The module's `go.mod` file has no `require` block, so there is no transitive tree to audit and nothing to pin.
- **Coverage, enforced.** Each package has a test-coverage floor that continuous integration (CI) checks on every commit. A commit that drops a package below its floor fails.
- **Measured, not asserted.** A performance claim comes with the benchmark that produced it and the hardware it ran on.

## What it is built for

- **Nothing to vet.** No transitive tree, no native binary interface to pin, no supply chain to review beyond one repository.
- **Long-lived services.** The packages are designed to run inside Go services, Kubernetes pods and local agent harnesses, where a process lives a long time and allocation matters. [Where it runs](where-it-runs.md) explains what that changes.
- **Next to offline tools.** Explore and fit offline in pandas or PySpark, then serve, rank and orchestrate online in Go. Where a definition could differ between the two, runi matches the common one.

## Take one package or all

Take one package, take all of them, or copy a single file out: the licence permits it, nothing needs more than the standard library, and only `barn` uses another package of the set (`avro`). [Installing](install.md) shows how, and [Compatibility](compatibility.md) states what a version number promises.

## Where to go next

- [Quickstart](quickstart.md): install runi and run two short examples.
- [Choosing a package](choosing.md): find the package for the job you are doing.
- [Runi for Rust on crates.io](rust-crates.md): the twenty-one published Rust crates and how to add one.
- [API reference](../developer-guide/api-reference.md): every package and what it does.
- [Developer guide](../developer-guide/developer-guide.md): build, test and the rules a change keeps.
