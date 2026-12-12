---
type: Guide
title: "Compatibility and support"
description: "What a version number promises, which Rust version BARN is built with, how a release is verified, and what is not promised yet."
tags: [barn, user, compatibility]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Migrating to BARN"
x-runink-order: 90
resource: "https://docs.runink.org/barn/user-guide/compatibility-and-support/"
---

# Compatibility and support

What you can rely on when you depend on BARN, and what is not settled yet. Everything on this page describes what is true today; where something has not been decided, it says so rather than implying a promise.

## Version numbers

The libraries are published to crates.io under [Semantic Versioning](https://semver.org/). Within a major version:

| Change | May happen in |
| --- | --- |
| new function, type or variant added | a minor release |
| bug fix that keeps the existing behaviour | a patch release |
| an existing function removed, renamed, or its behaviour changed | a major release only |

Every crate is below `1.0.0`. Under Cargo's rules a `0.x` minor bump is already a breaking change, so pin the minor you build against (`runi-barn = "0.2"`) and read the release notes before raising it. The crates will not be declared stable by this page; that is a decision for the owner, not for a document.

## Publishing has no git tags

BARN publishes from the branch, not from a tag. A release is identified by the version in its `Cargo.toml` and, for the installer, by the version in its path and its checksum. There is no git tag to fetch and none is planned, so:

- to depend on a library, use the crates.io version, not a git revision;
- to pin an exact build, pin the crate version and commit the `Cargo.lock`;
- a commit hash is not a supported way to name a release.

## The Rust version

The workspace pins one toolchain in `rust-toolchain.toml`, the same pin used by the other Runink repositories. A consumer building the published crates needs at least that toolchain unless their own build proves otherwise. No separate minimum supported Rust version is published, and raising the pin is not currently treated as a breaking change. If your build needs an older compiler, raise it as an issue rather than assuming an older one works.

## The installer

The single-node installer is published at two paths that hold byte-identical files:

- `/barn/releases/<version>/` keeps that version;
- `/barn/releases/latest/` moves.

Each carries `SHA256SUMS` and a detached `SHA256SUMS.asc`. Verify both before installing: the checksum proves the bytes, the signature proves who published them. The public key is served from the same site, and the release key's fingerprint is pinned in the documentation. A published version is never rewritten in place; a correction is a new version.

## Data and on-disk format

Every object is sealed at rest and there is no plaintext mode. The sealing key is yours and is never stored with the data. A release will not require you to re-seal existing data in order to read it; if that ever becomes unavoidable, it is a major version and the migration is documented before the release, not after.

## What is NOT promised yet

These are open decisions, recorded here so nobody infers a commitment that does not exist:

- **No support window.** There is no stated period for which a version receives fixes, and no long-term-support line.
- **No deprecation period.** Nothing yet promises how long a removed item stays available first.
- **No service-level terms.** Availability, response times and similar terms are not defined.
- **Single node.** Replicated deployment and failover have not been exercised. Plan for one node and keep your own backups; see [Backup and restore](/barn/admin-guide/backup-and-restore).

## Moving between versions

Upgrading a node is described in [Upgrading](/barn/admin-guide/upgrading). Moving data in from another system is described in [Migrating to BARN](/barn/user-guide/migrating-to-barn) and the per-system guides beside it.
