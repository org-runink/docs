---
type: Guide
title: "Runink River releases and versions"
description: "How Runink River releases are named, what a release contains, the checks a release must pass before it is published, which versions are supported, and why no signed release exists yet."
tags: [river, user, releases]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Help"
x-runink-order: 12
resource: "https://docs.runink.org/river/docs/user-guide/releases-and-versions/"
---

# Runink River releases and versions

A Runink River release is a dated set of files: the installer image (an ISO file you write to a USB stick), the packages built for it, a checksum list, a signature over that list, and build evidence. This page explains how releases are named, what is in one, the checks it must pass, and which versions get fixes.

> **No signed release exists yet.** The release-signing key exists and its fingerprint is published, but the first signed release is waiting for an install, a reboot, a disk unlock and a desktop login to pass together on real hardware. Until then, unsigned development builds are sometimes posted for people who want to try the system. A development build has no signature and no release evidence, and the one-line download script never fetches it. See [Download and verify](download-and-verify.md).

## Version numbers

Runink River uses calendar versions, not semantic versions:

| Form | Example | Used for |
|---|---|---|
| `runink-os-YYYY.MM` | `runink-os-2026.10` | A release, its signed git tag and its version file. |
| `runink-os-YYYY.MM.N` | `runink-os-2026.10.1` | A second release in the same month, such as a security release. |

The version lands on an installed machine in `/etc/runink-os-version`:

```bash
cat /etc/runink-os-version
```

The development branch, `main`, is always the next release. There are no long-lived release branches: an older release is superseded by the next one.

## What a release contains

- The installer ISO. An ISO over GitHub's 2 GiB asset limit is split into numbered parts, and `SHA256SUMS` lists the ISO and every part.
- `SHA256SUMS`, the list of checksums, and `SHA256SUMS.asc`, its detached OpenPGP signature made offline with the release key.
- The release evidence: software bills of materials (SBOMs, the lists of what is inside the image), vulnerability and secret scan reports, build provenance and Sigstore signatures.
- A signed git tag, which you can check with `git verify-tag`.

[Verify a release](../admin-guide/verify-a-release.md) says how to check all of it.

## Cadence

There is no fixed release cadence yet. A release is cut when the development branch has changes users will notice and the checks below pass. Security fixes are released as soon as they are ready; upstream kernel and OpenZFS security releases are handled the same way.

## Release criteria

A release tag is cut only when all of these hold on the commit being tagged:

1. Continuous integration is green, including the licence-header check and the sign-off check on commits.
2. The lint pass succeeds locally, including the package-closure check that continuous integration cannot run.
3. The ISO builds from that commit, and two separate tests pass: the live medium starts the graphical installer on its own with nothing injected, and the installer completes all its screens in a virtual machine. One does not imply the other.
4. Every pinned upstream (the kernel, OpenZFS, the package mirror snapshot, the guide model server) is checked against its security advisories. An exploitable known vulnerability blocks the release until it is fixed or shown not to be exploitable, and the finding is written in the release notes.
5. The changelog has a section for the release, with its Security part filled in or reading "None.".

## The release gate

A release stays a draft until an automated gate has checked the exact files that will be downloaded. The gate is the only path to a public release. It verifies:

| Check | Evidence attached to the release |
|---|---|
| `SHA256SUMS` lists and verifies every file. | `SHA256SUMS` |
| `SHA256SUMS.asc` verifies with the pinned release key. | `SHA256SUMS.asc` |
| SBOMs of the image contents and of the source. | SBOM files |
| Distribution packages against the Arch Linux security tracker, and the image's own programs against known-vulnerability data. | Audit reports |
| No secret is baked into any file the project's authors added or changed. | Scan report |
| Build provenance and Sigstore keyless signatures. | Attestation and signature bundles |

A gate can first be run as a dry run that performs every check and keeps the evidence without publishing anything.

## How a release is made

1. A pull request sets the version, moves the changelog's unreleased section under the new version and date, and opens a fresh unreleased section.
2. The ISO and packages are built from the merged commit on a maintainer's builder.
3. The release criteria are run.
4. The release assets are prepared, splitting the ISO if needed and writing `SHA256SUMS`.
5. A release maintainer verifies the files against the local build and signs `SHA256SUMS` and the packages offline. Continuous integration never holds a signing key. [Release signing](../admin-guide/release-signing.md) describes the key.
6. The signed tag is pushed, a draft release is created, and the release gate publishes it.

## Supported versions

| Version | Supported |
|---|---|
| The latest `runink-os-*` release | Yes. |
| `main` | Yes. Fixes land here first. |
| Any older release | No. Reinstall or upgrade to the latest. |

The installed system's package updates come from signed repositories, apart from the image release: [The runink package repositories](../admin-guide/package-repository.md). The ISO is not yet reproducible bit for bit.
