---
type: Guide
title: "Installing"
description: "Install runi with one go get command, import only the packages you use, and learn what it adds to your build: one module, no dependencies."
tags: [runi, user, user-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: runi
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 4
resource: "https://docs.runink.org/runi/user-guide/install/"
---

# Installing

Runi is a library of twenty small Go packages with no dependencies. You install it as one Go module and then import only the packages you need. It requires Go 1.24 or newer.

```bash
go get github.com/org-runink/runi
```

Then import only the packages you use:

```go
import (
    "github.com/org-runink/runi/stats"
    "github.com/org-runink/runi/bm25"
)
```

## What you are not taking on

`runi`'s `go.mod` has no `require` block. Not a short one — none. Every package is
standard library only, so adding `runi` adds exactly one module to your build graph and
nothing underneath it.

That has a practical consequence worth stating plainly: there is no transitive tree to
audit, no native ABI to pin, and no supply chain to review beyond this one repository.

## Supported Go versions

The module declares `go 1.24` and is tested against Go 1.24, 1.25 and 1.26.

Go's forward compatibility means a `go 1.24` module builds with any newer toolchain, so
declaring 1.24 is a floor rather than a preference. It is raised only when a package
genuinely needs something newer, never to keep current.

## Taking a file instead

The packages are close to independent, and are written to be read. If you want one
function rather than a dependency, the Apache-2.0 licence permits copying the file.

There is exactly one cross-package import in the whole module: `barn` imports `avro`,
because a barn table's data and log files *are* Avro files. Everywhere else, a package
referring to another — `drift` discussing `season` residuals, `sustain` discussing
`rate` — does so in its documentation only, not in an import block. So taking `stats`
or `bm25` or `toon` on its own takes nothing with it; taking `barn` takes `avro` too.

The reference for the whole module is on [pkg.go.dev](https://pkg.go.dev/github.com/org-runink/runi), and each package page in the developer guide links to its own entry there.

## Using Runi from Rust

The same libraries are published for Rust on crates.io as `runi-<topic>` crates (for example `cargo add runi-bm25`), under Apache-2.0. See [Runi for Rust on crates.io](rust-crates.md) for the list, and for the three similarly named crates that are not ours.
