---
type: Guide
title: "runi Rust crates: versions, Rust version and stability"
description: "What a consumer of the runi Rust crates can rely on: semantic versions, the supported Rust version, the dependency rule and what may change before 1.0. Apache-2.0 licensed."
tags: [runi, developer, rust, versioning]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: runi
x-runink-guide: developer-guide
x-runink-group: "Rust Crates"
x-runink-order: 40
resource: "https://docs.runink.org/runi/developer-guide/rust-crates-versioning/"
---

# runi Rust crates: versions, Rust version and stability

The runi libraries also exist as Rust crates, named `runi-<package>` (for example `runi-bm25`, `runi-toon`, `runi-seal`). They are developed in the `river-rs` repository and are Apache-2.0 licensed. This page says what you can rely on when you depend on one. It is a draft policy: the promises on it take effect when the owner merges it.

## Versions

- Every crate carries a semantic version, `MAJOR.MINOR.PATCH`. Today every crate is `0.1.0`.
- Before `1.0`, a **minor** bump (`0.1` to `0.2`) may change the public API. A **patch** bump (`0.1.0` to `0.1.1`) does not: it fixes bugs and adds nothing that breaks code written against the same minor version.
- From `1.0`, a breaking change needs a major bump.

## Supported Rust version

- Each crate declares its floor in `rust-version` (currently **1.88**). A build with that Rust version or newer compiles the crate.
- The floor was checked by compiling every crate with Rust 1.88.0. Raising it is a minor-version change for the crate and is listed in its release notes.

## The public API

- Every public item is documented. The crates are built with `#![deny(missing_docs)]`, so an undocumented public item does not compile.
- Items documented as mirroring a Go package behave as the Go package does. The crates are checked against recorded Go output (fixtures), and a change that alters recorded behaviour needs a regenerated fixture and a stated reason.
- Each crate declares `#![forbid(unsafe_code)]` or `#![deny(unsafe_code)]`.

## Dependencies

- Most crates depend on nothing outside the standard library and the other runi crates.
- Where a crate does use an outside crate, it is on a reviewed list kept in the repository (`ci/runi-deps.allow`): today `sha2`, `serde`, `serde_json`, `zeroize`, `aes`, `aes-gcm`, `libc` and `regex`. A change that adds a dependency edits that list, so a reviewer sees it.

## What this page does not promise

- Binary or ABI compatibility.
- Performance: a release may be slower on a workload if it fixes a bug or matches Go more closely.
- Anything about the crates' internals, tests or the fixtures.
