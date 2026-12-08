---
type: Guide
title: "The runink-* package repositories"
description: "The signed runink-base, runink-core, runink-desktop and runink-cluster pacman repositories: what they carry, the pacman.conf stanzas and mirror lists the image installs, the releas."
tags: [river, admin, configuration]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Configuration"
x-runink-order: 10
resource: "https://docs.runink.org/river/docs/configuration/package-repository/"
---

# The runink-* package repositories

*The signed runink-base, runink-core, runink-desktop and runink-cluster pacman repositories: what they carry, the pacman.conf stanzas and mirror lists the image installs, the release key, where they are served, adding them by hand, verifying a package, updating and rolling back.*

Runink River has its own pacman repositories, and a Runink River system uses no others. They
let an installed system update everything it runs, the packages Runink River builds (the
kernel, OpenZFS, the installer) and the rest, with `pacman -Syu`, instead of only with a new
release image. There are four, so that each fits the free hosting it lives on:

| Repository | What it carries | Listed by |
| --- | --- | --- |
| `[runink-base]` | the kernel and OpenZFS, the s6 layer, the installer, Runink River's own tools and what they need | every image, first |
| `[runink-core]` | the rest of the base system (Firefox, media, fonts, tools) | every image, second |
| `[runink-desktop]` | KDE Plasma and the desktop applications | desktop images, like the Runink River image |
| `[runink-cluster]` | k0s and what only a cluster node needs | cluster images built downstream, instead of desktop |

> **Warning:** **The repositories go live with the first signed Runink River release.** The configuration
> below is in the image today, and nothing has been published yet: every mirror answers 404 for
> the databases. On a system that already has the stanzas, `pacman -Syu` stops with
> `error: failed to synchronize all databases` until then.

## What they carry

The packages this repository builds from its own
[build/pkgbuilds/](https://github.com/org-runink/river/blob/main/build/pkgbuilds/), from source that is public. The
publishing tool accepts a package only if its name is on an explicit allow-list, which a test
holds equal to what those PKGBUILDs produce:

| Package | What it is |
| --- | --- |
| `linux-runink`, `linux-runink-headers` | the kernel, the zen 7.2.x stable series (**Kernel**). The PKGBUILD also builds for aarch64; the repositories carry x86_64 only |
| `runink-zfs`, `runink-zfs-utils` | the OpenZFS kernel modules built for exactly that kernel, and the matching userland |
| `runink-installer` | the hardware probe, the planner, the network set-up and the graphical installer |
| `river-guide` | the on-device guide |
| the s6 layer and the rebuilds | s6 and its tools, the boot glue and services (`runink-s6-base`, `runink-s6-services`), udev, elogind, and Arch packages rebuilt without their systemd dependency (`mkinitcpio`, `pacman`, `polkit`, `cups`, ...) under their Arch names |
| `runink-k0s`, `runink-k0s-airgap`, `runink-tayga` | packaging that images built downstream from Runink River use, in `[runink-cluster]`; not on the workstation image |
| `runink-core`, `runink-runtime` | placeholders filled only by a downstream build; the published ones hold a marker file and a models manifest at most |

Beside those, they carry every Arch Linux package the image needs (Firefox, the desktop,
libraries, tools), copied unchanged from one pinned Arch Linux Archive snapshot after its Arch
signature was checked, and signed again with the release key (**Updates**).

The on-device models (the assistant's model and its guard) are **not** in a repository: they
ship on the image, and a model update comes from upstream by its pinned checksum, not through
pacman. Nothing a downstream distribution adds to its own images is published.

## How the image configures them

The Runink River image's `/etc/pacman.conf` lists three repositories and nothing else:

```ini
[runink-base]
SigLevel = Required DatabaseRequired
Include = /etc/pacman.d/mirrorlist-runink-base

[runink-core]
SigLevel = Required DatabaseRequired
Include = /etc/pacman.d/mirrorlist-runink-core

[runink-desktop]
SigLevel = Required DatabaseRequired
Include = /etc/pacman.d/mirrorlist-runink-desktop
```

The image ships these files for them, and the installer's `35-pacman-keyring` step uses them
to set up the installed system:

| File | What it is |
| --- | --- |
| `/usr/share/pacman/keyrings/runink.gpg` | the release public key, the same bytes as `https://runink.org/.well-known/gpg-key.txt` |
| `/usr/share/pacman/keyrings/runink-trusted` | tells `pacman-key --populate runink` to trust that key: `95C0A7B97D547413E42660DDB06FE75626F15BF3:4:` |
| `/etc/pacman.d/mirrorlist-runink-base`, `-core`, `-desktop` | where each repository is served (below) |

The step runs `pacman-key --populate runink` and checks that the key is valid in the new
system's keyring. It fails the install, rather than leaving a half-configured system, if the
image ships only some of the files, or if the target's `pacman.conf` names any repository but
`runink-base`, `runink-core`, `runink-desktop` and `runink-cluster`, does not list
`runink-base` and then `runink-core` first, lacks a repository's mirror list, or names a `file://` repository. Its source is
[`installer/lib/35-pacman-keyring.sh`](https://github.com/org-runink/river/blob/main/installer/lib/35-pacman-keyring.sh).

### The signature policy

`SigLevel = Required DatabaseRequired` means pacman refuses a package **and** a database that
does not carry a valid signature by a trusted key: every package has its `.sig` beside it on
every mirror, and every database too. The only key trusted for them is the release
key, fingerprint `95C0A7B97D547413E42660DDB06FE75626F15BF3`, the same key that signs the ISO's
`SHA256SUMS` ([`KEYS`](https://github.com/org-runink/river/blob/main/KEYS), **Release signing**).
A tampered or unsigned file fails the update; nothing falls back to trusting it.

To see the key in pacman's keyring:

```bash
pacman-key --list-keys 95C0A7B97D547413E42660DDB06FE75626F15BF3
```

## Where they are served

Each repository has its own mirror list. `/etc/pacman.d/mirrorlist-runink-core`, as the image
installs it ([`iso-profiles/river/root-overlay/etc/pacman.d/mirrorlist-runink-core`](https://github.com/org-runink/river/blob/main/iso-profiles/river/root-overlay/etc/pacman.d/mirrorlist-runink-core)):

```ini
Server = https://storage.googleapis.com/runink-river-repo/runink-core/x86_64
Server = https://github.com/org-runink/river/releases/download/runink-core-x86_64
```

and the same with `runink-base` or `runink-desktop` in both places for the others.

1. **Google Cloud Storage** is the primary copy: every repository as it is now, nothing older.
2. **The GitHub release `runink-core-x86_64`** (and `runink-base-x86_64`, `runink-desktop-x86_64`, `runink-cluster-x86_64`) is a second, complete copy. Each is a prerelease that is never marked "latest", so `install.sh`, which downloads the ISO from the latest release, never picks it up.

pacman tries the `Server` lines in order and moves to the next on any failure, a 404 included,
so a system keeps updating while either host is unreachable.

## Add them to a system installed before they existed

A system installed from an older image has a single `[runink]` repository, or none. The
installed system has no `curl` (the installer removes it), so take the files from a clone of
the repository, where they are the same files the image ships. As your administrator user:

1. **Get the files**
  ```
git clone --depth 1 https://github.com/org-runink/river.git ~/river-src
cd ~/river-src/iso-profiles/river/root-overlay
```
2. **Check the key's fingerprint** It must show `95C0 A7B9 7D54 7413 E426 60DD B06F E756 26F1 5BF3`, the fingerprint on this page and in [`KEYS`](https://github.com/org-runink/river/blob/main/KEYS). Anything else: stop.
  ```
gpg --show-keys --with-fingerprint usr/share/pacman/keyrings/runink.gpg
```
3. **Install the key and the mirror lists** This is what the installer does. The equivalent by hand, with the key file you checked, is `sudo pacman-key --add usr/share/pacman/keyrings/runink.gpg` followed by `sudo pacman-key --lsign-key 95C0A7B97D547413E42660DDB06FE75626F15BF3`.
  ```
sudo install -m 0644 usr/share/pacman/keyrings/runink.gpg usr/share/pacman/keyrings/runink-trusted /usr/share/pacman/keyrings/
sudo install -m 0644 etc/pacman.d/mirrorlist-runink-base etc/pacman.d/mirrorlist-runink-core etc/pacman.d/mirrorlist-runink-desktop /etc/pacman.d/
sudo rm -f /etc/pacman.d/mirrorlist-runink
sudo pacman-key --populate runink
pacman-key --list-keys 95C0A7B97D547413E42660DDB06FE75626F15BF3   # must be listed
```
4. **Add the stanzas** Edit `/etc/pacman.conf` as root (`sudoedit /etc/pacman.conf`), remove a `[runink]` stanza if there is one, and add the three stanzas above, in that order, directly **above** the first repository line.
5. **Sync** `runink-base`, `runink-core` and `runink-desktop` must be listed among the databases it synchronizes. Then remove `~/river-src` if you like.
  ```
sudo pacman -Syy
```

## Verify a package by hand

pacman checks every signature by itself. To check one yourself, download the package and its
`.sig` from the
[`runink-base-x86_64` release](https://github.com/org-runink/river/releases/tag/runink-base-x86_64)
(or the same names from the bucket) and verify the signature against the key in pacman's
keyring (no root needed):

```bash
pacman-key --verify runink-zfs-utils-<version>-x86_64.pkg.tar.zst.sig runink-zfs-utils-<version>-x86_64.pkg.tar.zst
```

A package pacman has already installed is in `/var/cache/pacman/pkg/`, with the `.sig` it
downloaded next to it. The database is checked the same way (`runink-base.db.sig` over
`runink-base.db`).

On a machine without pacman, with the release key imported into gpg
(**Download & verify**),
use `gpg --verify` in place of `pacman-key --verify`. It must say **Good signature**, with the
primary key fingerprint above. Each repository also carries a `SHA256SUMS` over every package
and both archives, with its own `SHA256SUMS.sig`: verify that signature first, then
`sha256sum -c --ignore-missing SHA256SUMS` checks every file you have.

## Update, and roll back

The repositories change nothing about how you update: snapshot the boot environment, then run
`pacman -Syu`.

```bash
findmnt /boot                                                      # the EFI partition must be mounted
sudo zfs snapshot "$(findmnt -no SOURCE /)@pre-update-$(date +%Y%m%d)"
sudo pacman -Syu
```

An update arrives only when a package's version grows, so what you already have is never
replaced by the same version rebuilt. The kernel and its ZFS modules are one unit: upgrade them
together, in one transaction, and keep the previous packages so you can go back offline
(**Kernel and ZFS updates**).

If an update breaks the system, **roll back** to
the snapshot from the live USB stick, or, for a bigger change such as a kernel series, upgrade
a **clone of the boot environment**
and keep the old one bootable. Your files in `/home` are not part of a rollback.

## For mirror operators

A mirror is any HTTPS server that serves the files of a repository under one directory: every
`*.pkg.tar.zst`, `<repo>.db` and `<repo>.files` with their signatures (and the
`<repo>.db.tar.zst` and `<repo>.files.tar.zst` archives they point at, with theirs), and
`SHA256SUMS` with `SHA256SUMS.sig`. Copy the files as they are, and refresh the database last,
so it never names a package the mirror does not have yet. A mirror that holds only some
packages is valid too: pacman moves to the next server for what it lacks.

Every package and database is signed with the release key, so a mirror is trusted for
availability only, never for content: a mirror that serves a wrong or altered file fails
pacman's signature or checksum check, and nothing is installed from it. A user adds a mirror
with one more `Server` line in the repository's mirror list, for example
`Server = https://mirror.example.org/runink-river/runink-core/x86_64` in
`/etc/pacman.d/mirrorlist-runink-core`. How releases are assembled, signed and published is in
[`docs/REPOSITORY.md`](https://github.com/org-runink/river/blob/main/docs/REPOSITORY.md).
