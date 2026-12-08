---
type: Guide
title: "Download & verify"
description: "Download the Runink River ISO and check it: the one-line install.sh and its flags, development builds, and the gpg and sha256sum checks by hand."
tags: [river, user, getting-started]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 5
resource: "https://docs.runink.org/river/docs/getting-started/download/"
---

# Download & verify

*Download the Runink River ISO and check it: the one-line install.sh and its flags, development builds, and the gpg and sha256sum checks by hand.*

Runink River comes as one ISO file. It holds the whole system and the installer, so nothing is
downloaded during the install. Before you write it to a stick, check that it is really ours.
It takes a minute.

> **Warning:** **No signed release yet.** The release key is published and pinned in [`KEYS`](https://github.com/org-runink/river/blob/main/KEYS) and
> in `install.sh`, but no release has been signed with it. Until one is, `install.sh` stops with
> `install.sh: download failed: .../SHA256SUMS` and downloads nothing. That is on purpose: it
> never hands you an image it cannot check. Meanwhile, try a
> **development build** or **build the ISO yourself**.

## Development builds

Now and then a maintainer publishes an unsigned development build on the
[GitHub releases page](https://github.com/org-runink/river/releases), for anyone who wants to
try Runink River and tell us what they find. **It is not a release**: it is unsigned and has no
SBOMs or provenance, and `install.sh` never fetches it.

A large ISO comes in numbered parts (`.part-00`, `.part-01`, ...; GitHub takes at most 2 GiB per
file) with a `SHA256SUMS`. Download them all into one directory, then join and check:

```bash
cat runink-river-<YYYYMMDD>-x86_64.iso.part-* > runink-river-<YYYYMMDD>-x86_64.iso
sha256sum -c --ignore-missing SHA256SUMS     # must print "runink-river-<YYYYMMDD>-x86_64.iso: OK"
```

Without a signature, `SHA256SUMS` only shows the download is not damaged, because it comes
from the same page as the image. On macOS use `shasum -a 256 -c`; on Windows, join the parts
with `cmd /c copy /b <iso>.part-00 + <iso>.part-01 <iso>` and compare
`Get-FileHash .\<iso> -Algorithm SHA256` with the line in `SHA256SUMS`.

Then **write the stick** and
**boot it**. Something odd? Open an
[issue](https://github.com/org-runink/river/issues) with the
**hardware report**.

## The image

Each release is one installer image for 64-bit x86 PCs:

```text
runink-river-<YYYYMMDD>-x86_64.iso        volume label RIVER
```

A release is a GitHub release tagged `runink-os-YYYY.MM` on
[github.com/org-runink/river/releases](https://github.com/org-runink/river/releases). Next to
the ISO it carries:

| File | What it is |
| --- | --- |
| `SHA256SUMS` | the sha256 of the ISO (and of its parts, if any) |
| `SHA256SUMS.asc` | the OpenPGP signature over `SHA256SUMS`, made with the release key |
| `<iso>.part-00`, `-01`, ... | the ISO in numbered parts, when it is larger than 2 GiB |
| SBOMs, scans, provenance | the release's evidence (**Verify a release**) |

## Before you download

Check the machine first. The installer refuses anything below these minimums:

| What | Minimum |
| --- | --- |
| Firmware | UEFI; legacy BIOS boot is refused |
| CPU | x86-64-v3 (AVX2, FMA, F16C, BMI1/2, MOVBE) |
| Physical cores | 2 |
| Disk | one internal, non-USB, non-removable, unused disk of 64 GiB or more |

The on-device assistant (its models are on the image) needs the same 8 GB of RAM, 5 GiB of
it free when it starts, and AVX2; below that it turns itself off and Runink River works
without it.

You also need a **USB stick of 16 GB or more** (it gets erased) and a safe place for the
**recovery key** the installer shows you once: pen and paper, or a second USB stick. More on
**System requirements**.

## The one-line install

On any Linux machine with `curl`, `gpg` and `sha256sum`:

```bash
curl -fsSL https://raw.githubusercontent.com/org-runink/river/main/install.sh | sh
```

It downloads the latest release's ISO into the current directory and checks it. To pass flags
through the pipe, put them after `sh -s --`:

```bash
curl -fsSL https://raw.githubusercontent.com/org-runink/river/main/install.sh | sh -s -- --dry-run
```

### What it does

1. **Fetches three small files**: `SHA256SUMS` and `SHA256SUMS.asc` from the latest release, and the release key from `https://runink.org/.well-known/gpg-key.txt`. HTTPS only, TLS 1.2 or newer.
2. **Checks the key.** It imports it into a temporary, empty GnuPG home (your keyring is left alone) and refuses unless the fingerprint is exactly `95C0A7B97D547413E42660DDB06FE75626F15BF3`.
3. **Checks the signature.** `SHA256SUMS.asc` must be a valid signature over `SHA256SUMS` by that primary key.
4. **Picks the image** named `runink-river-<YYYYMMDD>-x86_64.iso` in the signed `SHA256SUMS`.
5. **Downloads and checks the image.** Each part is checked against its signed sha256 before it is joined, and the joined file against the ISO's sha256. The download lands in `<iso>.part` and is renamed only when its sha256 matches; a mismatch deletes it. An ISO already there with the right sha256 is not downloaded again.
6. **Writes a USB stick**, if you ask (`--write`, below).

It **fails closed**: a missing file, a wrong fingerprint, a bad signature or a wrong checksum
stops it with an error and no image. It **never runs `sudo`**: a step that needs root prints
the exact command for you. It **sends nothing anywhere** but those requests.

### Flags

| Flag | Does |
| --- | --- |
| `--dry-run` | Checks the key, `SHA256SUMS` and its signature, prints what it would download and run, and changes nothing. |
| `--out DIR` | Puts the ISO in `DIR` (created if missing). |
| `--write /dev/sdX` | After checking, writes the ISO to the USB stick `/dev/sdX`, erasing it. See below. |
| `--yes-i-have-checked-serial=SERIAL` | Confirms the stick's serial without a prompt, for a scripted `--write`. |
| `--lab` | Only inside the Runink River live session: plans the install below the minimums, for VMs and test rigs. No effect on a download. |

`--write` only takes a whole USB or removable disk that is not mounted and reports a serial
number. It shows the stick's model, size and serial and asks you to **type the serial**; a
mismatch writes nothing. Run as a normal user, it stops there and prints the command to run
as root:

```text
sudo dd if=./runink-river-<YYYYMMDD>-x86_64.iso of=/dev/sdX bs=4M conv=fsync oflag=direct status=progress
```

Inside the Runink River live session, `install.sh` downloads nothing: it probes the hardware,
prints the install plan and hands over to the text installer (`sudo runink-install`), which is
where `--lab` applies. The live session opens the graphical installer by itself anyway
(**Install**).

Three environment variables help with mirrors and testing: `RIVER_RELEASE_URL` (where to fetch
the release files, default the latest GitHub release), `RIVER_KEY_URL` (where to fetch the
key) and `RIVER_KEY_FPR` (overrides the pinned fingerprint). Setting `RIVER_KEY_FPR` means you
choose what to trust; leave it unset.

### Read it before you run it

```bash
curl -fsSLO https://raw.githubusercontent.com/org-runink/river/main/install.sh
less install.sh
sh install.sh --dry-run
```

It is [`install.sh`](https://github.com/org-runink/river/blob/main/install.sh) in the repository.

## Download and verify by hand

### 1. Download

From the release on [GitHub Releases](https://github.com/org-runink/river/releases), download
the ISO (or all its parts), `SHA256SUMS` and `SHA256SUMS.asc` into one directory. With `curl`,
for the tag `runink-os-YYYY.MM`:

```bash
base=https://github.com/org-runink/river/releases/download/runink-os-YYYY.MM
curl -fL -O "$base/SHA256SUMS" -O "$base/SHA256SUMS.asc" -O "$base/runink-river-<YYYYMMDD>-x86_64.iso"
```

### 2. Get the key and check its fingerprint

```bash
curl -fsSLO https://runink.org/.well-known/gpg-key.txt
gpg --show-keys --with-fingerprint gpg-key.txt
```

The output must show this fingerprint, the same as in [`KEYS`](https://github.com/org-runink/river/blob/main/KEYS):

```text
pub   nistp384 2026-09-26 [SC]
      95C0 A7B9 7D54 7413 E426  60DD B06F E756 26F1 5BF3
```

Compare the **full fingerprint**, never a short key ID or a name: user IDs can change, the
fingerprint cannot. Then import it:

```bash
gpg --import gpg-key.txt
gpg --fingerprint 95C0A7B97D547413E42660DDB06FE75626F15BF3   # must be listed
```

### 3. Check the signature, then the checksum

```bash
gpg --verify SHA256SUMS.asc SHA256SUMS                     # must say "Good signature"
sha256sum -c --ignore-missing SHA256SUMS                   # the ISO must say "OK"
```

`gpg --verify` must print **Good signature** and the primary key fingerprint
`95C0 A7B9 7D54 7413 E426 60DD B06F E756 26F1 5BF3`. A warning that the key is not certified
with a trusted signature is normal, unless you have signed it yourself.

Downloaded parts? Join them first, then check again:

```bash
cat runink-river-<YYYYMMDD>-x86_64.iso.part-* > runink-river-<YYYYMMDD>-x86_64.iso
sha256sum -c --ignore-missing SHA256SUMS
```

Build provenance, the Sigstore signature, the signed tag and what each evidence file tells you:
**Verify a release**.

## Next: write the stick

**Create a USB stick**, with `install.sh --write` or by hand with `dd`.
