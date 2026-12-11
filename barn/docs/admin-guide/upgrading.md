---
type: Guide
title: "Upgrading and verifying a release"
description: "How to check a BARN release is ours before installing it, and how to move an existing node to a new version."
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Running BARN"
x-runink-order: 30
resource: "https://docs.runink.org/barn/admin-guide/upgrading/"
---

# Upgrading and verifying a release

*How to check a BARN release is ours before installing it, and how to move an existing node to a new version.*

## Verify before you install

The installer checks the signature itself and refuses a release whose signature
does not match the key fingerprint pinned inside `install.sh`. A successful run
says so:

```
==> signature on SHA256SUMS verified
BARN-INST-022  bundle verified against SHA256SUMS
```

To check by hand before running anything:

```sh
curl -fsSLO https://runink.org/barn/releases/latest/SHA256SUMS
curl -fsSLO https://runink.org/barn/releases/latest/SHA256SUMS.asc
curl -fsSL  https://runink.org/barn/runink-release.asc | gpg --import
gpg --verify SHA256SUMS.asc SHA256SUMS
```

A `Good signature` line carrying fingerprint
`95C0 A7B9 7D54 7413 E426 60DD B06F E756 26F1 5BF3` means the archive is ours.

**If the installer says no signature is published for a release, treat that
release as unverified.** The checksum on its own only catches a damaged
download; it cannot tell you who published the file.

## Upgrading a node

```sh
runink-barn-install version          # what you have now
curl -fsSL https://runink.org/barn/install.sh | sh
runink-barn-install verify
```

Re-running the installer over an existing home keeps `data/`, `secrets/`,
`tls/` and `config.json`, and replaces the binaries. Back up first anyway: see
[Backup and restore](../backup-and-restore/). The whole point of a backup is the
upgrade that does not go as described.

`verify` after the upgrade is the step worth not skipping. It proves the
gateway answers over TLS, still refuses writes, and still refuses a wrong
credential, which is more than "the service started".

## Pinning a version

`install.sh` takes `--version`:

```sh
curl -fsSL https://runink.org/barn/install.sh | sh -s -- --version 0.1.1
```

Released versions stay published at `releases/<version>/` and are not replaced,
so a pinned install keeps working after `latest` moves on.

## Before 1.0

No API or on-disk format is stable before a release says so. Read the release
notes before upgrading a node that holds data you care about, and keep the
backup until the new version has run `verify` on your own machine.
