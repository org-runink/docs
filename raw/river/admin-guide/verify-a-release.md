---
type: Security
title: "Verify a Runink River download"
description: "Check a Runink River ISO before writing it: the install script, the OpenPGP signature on SHA256SUMS, the checksum, and the evidence a release carries."
tags: [river, admin, security]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Security and Trust"
x-runink-order: 13
resource: "https://docs.runink.org/river/docs/admin-guide/verify-a-release/"
---

# Verify a Runink River download

Runink River is an operating system distributed as one installer ISO file. This page shows how to prove that a download is the file the project signed, either with the project's `install.sh` script or by hand with `gpg` and `sha256sum`. The signature is the check that matters; everything else is extra evidence.

> **No signed release exists yet.** The signing key is published and pinned, but until a release is signed with it, `install.sh` stops with a download error and fetches nothing. Development builds are unsigned and `install.sh` never fetches them. The commands below are what you will run on the first signed release.

## The key

The release-signing key has fingerprint `95C0A7B97D547413E42660DDB06FE75626F15BF3` (NIST P-384) and is published at `https://runink.org/.well-known/gpg-key.txt`. It signs each release's `SHA256SUMS` file as the detached signature `SHA256SUMS.asc`. Compare the full fingerprint, never a short key ID or a name. Background: [How Runink River releases are signed](release-signing.md).

## The quick way: install.sh

```bash
curl -fsSL https://runink.org/river/install.sh | sh -s -- --dry-run
```

The script downloads the public key, refuses unless the key is the pinned fingerprint, verifies `SHA256SUMS.asc` over `SHA256SUMS`, and checks the ISO's sha256. It fails closed: no image is left behind after a wrong fingerprint, signature or checksum. It never runs `sudo` itself.

| Option | Effect |
|---|---|
| `--dry-run` | verify the release metadata, print what it would do, change nothing |
| `--out DIR` | put the ISO in `DIR` (default: the current directory) |
| `--write DEV` | after verifying, write the ISO to the USB stick `DEV`, once you type the stick's serial |
| `--yes-i-have-checked-serial=SERIAL` | confirm the serial without a prompt, for scripts |

The environment variable `RIVER_KEY_FPR` overrides the pinned fingerprint, which means you choose what to trust; leave it unset.

## By hand

```bash
curl -fsSLO https://runink.org/.well-known/gpg-key.txt
gpg --import gpg-key.txt
gpg --fingerprint 95C0A7B97D547413E42660DDB06FE75626F15BF3   # must be listed
gpg --verify SHA256SUMS.asc SHA256SUMS                     # must say "Good signature"
sha256sum -c --ignore-missing SHA256SUMS                   # the ISO must say "OK"
```

`gpg` also warns that the key is not certified with a trusted signature unless you signed it yourself; that is expected. What matters is "Good signature" and the expected primary-key fingerprint.

An ISO larger than 2 GiB is published as numbered parts (`.part-00`, `.part-01`, ...), each listed in the signed `SHA256SUMS`. `install.sh` joins them; by hand, join them and check again:

```bash
cat runink-river-<date>-x86_64.iso.part-* > runink-river-<date>-x86_64.iso
sha256sum -c --ignore-missing SHA256SUMS
```

## Evidence attached to a release

The automated release gate verifies the signature and checksums before it publishes, and attaches this evidence, listed with checksums in `EVIDENCE.SHA256SUMS`:

| File | What it tells you |
|---|---|
| `<iso>.spdx.json`, `<iso>.cdx.json` | every package and file in the image (SPDX and CycloneDX software bills of materials); `river-source.*` does the same for the source |
| `<iso>.ownfiles.txt` | every file the project added or changed relative to the distribution packages it builds on |
| `<iso>.archaudit.json`, `.txt` | the distribution packages checked against the Arch Linux security tracker; a High or Critical advisory with a fix available blocks the release unless a written, unexpired waiver covers it |
| `<iso>.govulncheck.txt` | any Go programs in the image checked for known vulnerabilities |
| `<iso>.gitleaks.json` | the secret scan of the files the project added or changed (secrets redacted) |
| `*.sigstore.json` | keyless Sigstore signature bundles over the ISO and the evidence, additional to the OpenPGP signature |

GitHub build provenance for the ISO can be checked with `gh attestation verify <iso> --repo <owner>/<repository>`, naming the repository that published the release.

## Limits

The ISO is not reproducible yet, so provenance shows which digests were published, not how they were built. A release maintainer compares the artifacts with their own build before signing.
