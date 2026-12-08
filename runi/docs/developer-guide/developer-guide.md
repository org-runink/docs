---
type: Guide
title: "Contributing to runi"
description: "Build and test runi, the rules every change keeps (standard library only, coverage floors, independent packages) and how to add or change a package. Apache-2.0 licensed."
tags: [runi, developer, contributing]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: runi
x-runink-guide: developer-guide
x-runink-group: "Contributing"
x-runink-order: 5
resource: "https://docs.runink.org/runi/docs/developer-guide/developer-guide/"
---

# Contributing to runi

Runi is a library of small Go packages with no dependencies, for data and AI work. This page covers how to build and test it, the rules every change keeps and how to add a package. The
source is at [github.com/org-runink/runi](https://github.com/org-runink/runi), under
Apache-2.0.

## Build and test

`runi` is one Go module with no dependencies, so a checkout and a supported Go toolchain
(1.24, 1.25 or 1.26) are all you need:

```bash
git clone https://github.com/org-runink/runi
cd runi
go vet ./...
go test -count=1 ./...
go test -race -count=1 ./...
gofmt -l .                              # must print nothing
go test -run '^$' -bench . -benchtime 1x ./...   # every benchmark still compiles and runs
```

CI runs the same commands on each supported Go version, with `GOTOOLCHAIN=local` so a
newer toolchain is never fetched behind the test's back.

## The rules a change keeps

- **Standard library only.** `go.mod` has no `require` block, and CI fails if one appears, if the module graph holds any other module, or if any imported package lives outside the standard library.
- **Per-package coverage floors.** Each package has its own coverage floor in CI. A change that drops a package below its floor fails; a floor is raised when coverage genuinely rises and never lowered.
- **Independent packages.** A package imports no other `runi` package, so any one of them can be taken alone or copied out. The one exception is `barn`, which stores its data in `avro`'s format and imports it.
- **Measured claims.** A performance claim comes with the benchmark that produced it and the hardware it ran on. The cross-language comparisons live in [`benchmarks/`](https://github.com/org-runink/runi/tree/main/benchmarks).

## Adding or changing a package

1. Put the package in its own top-level directory, with a package doc comment and runnable `Example` functions that show the main use.
2. Bring its coverage to the level the other packages hold, and add its floor to the coverage step of `.github/workflows/ci.yml`.
3. Add a page for it to the [API reference](api-reference.md) (the page text comes from the package's Go doc comments), and add it to [Choosing a package](../user-guide/choosing.md).
4. Record the change in [CHANGELOG.md](https://github.com/org-runink/runi/blob/main/CHANGELOG.md). Exported API follows the [compatibility rules](../user-guide/compatibility.md).

Sign off every commit (`git commit -s`).

## The documentation

The pages you are reading are Markdown sources in the central documentation repository, `org-runink/docs`, under `runi/docs/`. The API pages are produced from the Go doc comments of each package.

## Security

Report a vulnerability privately, as described in
[SECURITY.md](https://github.com/org-runink/runi/blob/main/SECURITY.md), never in a public
issue.
