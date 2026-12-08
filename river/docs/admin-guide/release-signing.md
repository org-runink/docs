---
type: Security
title: "How Runink River releases are signed"
description: "The release-signing key (fingerprint, algorithm, where it is published), what it signs, who holds it, and the current provenance level of a Runink River release."
tags: [river, admin, security]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Security and Trust"
x-runink-order: 12
resource: "https://docs.runink.org/river/docs/admin-guide/release-signing/"
---

# How Runink River releases are signed

Runink River releases carry an OpenPGP signature made with one dedicated release-signing key. This page gives the key's identity, says what the key signs and how a release is made, and states how far the build provenance goes today. To check a download yourself, use [Verify a release](verify-a-release.md).

> **No release signed with this key has been published yet.** The key exists and its fingerprint is pinned in the download script; development builds are unsigned.

| | |
|---|---|
| Fingerprint | `95C0A7B97D547413E42660DDB06FE75626F15BF3` |
| Algorithm | NIST P-384 (`nistp384`) |
| Public key | `https://runink.org/.well-known/gpg-key.txt` |
| Private key | offline with the release maintainers; never in continuous integration (CI) and never a repository secret |

Identify the key by its fingerprint, never by a user ID: the user IDs on it may change.

## What is signed

- **Release tags.** Each release is a signed git tag named `runink-os-YYYY.MM` (`runink-os-YYYY.MM.N` for a second release in the same month).
- **Checksums.** A release publishes `SHA256SUMS`, listing the ISO and every part of it, and a detached signature over it, `SHA256SUMS.asc`.
- **Packages.** The `runink-*` packages carry detached signatures made with the same key. See [The runink package repositories](package-repository.md).
- **Supply-chain evidence.** SBOMs (lists of what is in the image) and build provenance are attached as extra evidence. They never replace the OpenPGP signature.

## How a release is made

1. CI and the builders produce only unsigned artifacts and `SHA256SUMS`. CI never holds a signing key.
2. A release maintainer compares the artifacts with a local build and signs offline.
3. The maintainer pushes the signed tag and uploads `SHA256SUMS.asc`. A release stays a draft until an automated release gate has verified the signature and checksums, scanned the image and published it with its evidence.

## Provenance level

The release workflow attests the digests of what a maintainer built, which is build provenance at SLSA Build Level 1. The ISO is not yet reproducible bit for bit, so provenance proves which files were published, not how they were built.

Secure Boot uses a separate, per-machine chain of keys: see [Secure Boot](secure-boot.md).
