---
type: Guide
title: "Download and verify the Runink River image"
description: "How to get the Runink River ISO and check it: the one-line install.sh script and its flags, unsigned development builds, and the gpg and sha256sum checks by hand."
tags: [river, user, download]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 3
resource: "https://docs.runink.org/river/docs/user-guide/download-and-verify/"
---

# Download and verify the Runink River image

Runink River comes as one ISO file (a disk image) that holds the whole system and the installer, so nothing is downloaded during the install. Because you will boot it and let it erase disks, check that it is the real image before you write it to a stick. The check takes a minute.

> **No signed release yet.** A release-signing key exists and its fingerprint is pinned in the `install.sh` script, but no release has been signed with it. Until one is, `install.sh` stops with a `download failed` error for the `SHA256SUMS` file and downloads nothing. That is on purpose: it never hands you an image it cannot check. Meanwhile use a [development build](#development-builds) or [build the ISO yourself](../developer-guide/build-from-source.md).

## Development builds

Now and then a maintainer publishes an unsigned development build for anyone who wants to try Runink River and report what they find. It is not a release: it is unsigned, and `install.sh` never fetches it. A large ISO may come in numbered parts (`.part-00`, `.part-01`, and so on) with a `SHA256SUMS` file. Download them all into one directory, then join and check:

```bash
cat runink-river-<YYYYMMDD>-x86_64.iso.part-* > runink-river-<YYYYMMDD>-x86_64.iso
sha256sum -c --ignore-missing SHA256SUMS
```

The second command must print `OK` for the ISO. Without a signature this only shows the download is not damaged, because the checksum comes from the same place as the image. On macOS use `shasum -a 256 -c` instead. On Windows compare `Get-FileHash .\<iso> -Algorithm SHA256` with the line in `SHA256SUMS`. Then [write the stick](write-a-usb-stick.md).

## What a release contains

A release is a dated image set for 64-bit x86 PCs: the ISO `runink-river-<YYYYMMDD>-x86_64.iso`, a `SHA256SUMS` file listing the checksum of the ISO (and of its parts), `SHA256SUMS.asc`, an OpenPGP signature over that list made with the release key, and the release's evidence files (software bills of materials, scan reports and build provenance). [Verify a release](../admin-guide/verify-a-release.md) explains the evidence.

## The one-line install

On a Linux machine with `curl`, `gpg` and `sha256sum`:

```bash
curl -fsSL https://runink.org/river/install.sh | sh
```

It downloads the latest release's ISO into the current directory and checks it. To pass flags through the pipe, put them after `sh -s --`:

```bash
curl -fsSL https://runink.org/river/install.sh | sh -s -- --dry-run
```

What the script does:

1. Fetches `SHA256SUMS`, `SHA256SUMS.asc` and the release key from `https://runink.org/.well-known/gpg-key.txt`, over HTTPS (TLS 1.2 or newer).
2. Imports the key into a temporary, empty GnuPG home (your own keyring is left alone) and refuses unless the fingerprint is exactly `95C0A7B97D547413E42660DDB06FE75626F15BF3`.
3. Checks that `SHA256SUMS.asc` is a valid signature over `SHA256SUMS` by that key.
4. Downloads the ISO named in the signed list, checks each part and the joined file against their checksums, and keeps the file only if the checksum matches.
5. Writes a USB stick, only if you ask with `--write`.

It fails closed: a missing file, a wrong fingerprint, a bad signature or a wrong checksum stops it with no image. It never runs `sudo`; a step that needs root prints the exact command for you.

| Flag | What it does |
|---|---|
| `--dry-run` | Checks the key and the signature, prints what it would download and run, and changes nothing. |
| `--out DIR` | Puts the ISO in `DIR`. |
| `--write /dev/sdX` | After checking, writes the ISO to the USB stick `/dev/sdX`, erasing it. See [Write a USB stick](write-a-usb-stick.md). |
| `--yes-i-have-checked-serial=SERIAL` | Confirms the stick's serial number without a prompt, for scripted use. |
| `--lab` | Only inside the Runink River live session: plans the install below the minimums, for virtual machines and test rigs. |

The environment variables `RIVER_RELEASE_URL` (where to fetch the release files), `RIVER_TAG`, `RIVER_KEY_URL` and `RIVER_KEY_FPR` exist for mirrors and testing. Setting `RIVER_KEY_FPR` overrides the pinned fingerprint, so you then choose what to trust; leave it unset.

To read the script before you run it:

```bash
curl -fsSLO https://runink.org/river/install.sh
less install.sh
sh install.sh --dry-run
```

## Verify by hand

1. Download the ISO (or all its parts), `SHA256SUMS` and `SHA256SUMS.asc` into one directory.
2. Get the key and check its fingerprint:

   ```bash
   curl -fsSLO https://runink.org/.well-known/gpg-key.txt
   gpg --show-keys --with-fingerprint gpg-key.txt
   ```

   The output must show the full fingerprint `95C0 A7B9 7D54 7413 E426  60DD B06F E756 26F1 5BF3`. Compare all of it, never a short key ID or a name. Then import the key with `gpg --import gpg-key.txt`.
3. Check the signature, then the checksum:

   ```bash
   gpg --verify SHA256SUMS.asc SHA256SUMS
   sha256sum -c --ignore-missing SHA256SUMS
   ```

   `gpg` must say `Good signature` for that fingerprint (a warning that the key is not certified is normal unless you have signed it yourself), and the ISO must say `OK`.

## Before you download

You need a USB stick of 16 GB or more (it will be erased) and a safe place for the disk passphrase you will choose during the install. Check the [system requirements](getting-started.md#system-requirements) first.

Next: [write the stick](write-a-usb-stick.md).
