---
type: Guide
title: "Runi"
description: "BSD-3-Clause · zero dependencies"
tags: [runi, user, overview]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/runi/"
---

# Runi

BSD-3-Clause · zero dependencies

**Eighteen small Go packages for data and AI work**

Standard library only, in every package. Measured, not asserted: every package holds a 100% coverage floor that CI enforces on each commit.

**Read the User Guide**

- **Nothing to vet**: No transitive tree, no ABI to pin, no supply chain to review. `go.mod` has no `require` block at all.
- **Built for services**: Designed to run inside Go services, Kubernetes pods and local agentic harnesses, where a process is long-lived and allocation matters.
- **Complements Python**: Explore and fit offline in pandas or PySpark; serve, rank and orchestrate online in Go. The definitions match where it matters.

---

## Documentation

`runi` is a set of eighteen small Go packages for the data and AI work that shows up
inside a running service: describing a column, ranking documents, getting JSON out of a
language model, forecasting a series, versioning a table, deciding whether a signal has
genuinely changed.

Each package stands on its own. Take one, take all eighteen, or copy a file out — the
licence permits it, nothing needs more than the standard library, and only `barn` uses
another package of the set (`avro`).

- [User Guide](/runi/user-guide/quickstart): Install it, choose a package, and understand where it is meant to run.
- [Running it in production](/runi/user-guide/where-it-runs): Services, pods and inference harnesses; versioning and upgrades in Compatibility.
- [API Reference](/runi/developer-guide/api-reference): Every exported symbol and its configuration, generated from the source.
- [Developer Guide](/runi/developer-guide/developer-guide): Build and test, the rules a change keeps, adding a package.

## The three promises

**Zero dependencies.** Standard library only, in every package. `go.mod` has no `require`
block, so there is no transitive tree to audit and nothing to pin.

**100% coverage, enforced.** Every package carries a coverage floor in CI. The floors are
floors, not targets: a commit that drops a package below its floor fails, and no strong
package's coverage can pay for a weak one's.

**Measured, not asserted.** Performance claims in the repository come with the benchmark
that produced them and the hardware it ran on.
