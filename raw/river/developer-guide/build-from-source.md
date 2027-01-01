---
type: Guide
title: "Build the Runink River ISO from source"
description: "Prerequisites, the local build with one root step, the make targets, VM tests and what is reproducible when building the Runink River installer ISO."
tags: [river, developer, build-from-source]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Contributing"
x-runink-order: 3
resource: "https://docs.runink.org/river/developer-guide/build-from-source/"
---

# Build the Runink River ISO from source

Runink River is a Linux workstation operating system delivered as an installer ISO named `runink-river-<date>-x86_64.iso`. This page is the short path to building that ISO yourself on a Linux machine and testing it in a virtual machine. The build compiles the kernel and ZFS from source, installs the image from a local signed `[runink]` package repository, and runs in a pinned Arch Linux container.

> The source tree of River's native components is private; only the ISO is downloadable ([Licensing](licensing.md)). This page is for maintainers and people given access to the tree.

## What you need

- A Linux host with rootless podman. The build environment, an Arch Linux container pinned by digest and archive snapshot, runs inside it.
- Tens of gigabytes free under `~/.cache`; everything large goes to `~/.cache/river-build`, never `/tmp`.
- Time: the kernel and ZFS are compiled on every build.
- Root once, for the last step, which needs mounts and loop devices.
- For VM tests: QEMU with KVM and OVMF firmware.
- The native components' source tree, which the build packages before it assembles the image.
- Access to Runink's weights store: every model file is fetched from it by the pinned lock, and the build stops when a model cannot be fetched. There is no fallback download site.

## Build

The build script runs every stage that does not need root as your user, then prints the one command that does:

```bash
df -h ~/.cache
build/local-iso.sh
sudo sh build/iso-root-stage.sh ~/.cache/river-build/local-iso/root-stage-river.env
```

Run these from the root of the Runink River source tree. In short, the stages build the builder container, compile `linux-runink` and the ZFS modules and check them, build the component packages, assemble the local `[runink]` repository (Runink River's packages plus the Arch packages resolved from the pinned snapshot and checked against Arch's keyring), run the pre-flight lints and tests, and finally run the ISO builder as root.

## Make targets

```bash
make help        # every target
make components  # build the component packages
make localrepo   # add built packages to a local pacman repository
make builder     # build the pinned build-environment container
make iso         # the build script above, ending with the sudo line
make vmtest      # boot the ISO in QEMU, install to a virtual ZFS disk, run asserts
make lint        # shell checks, closure lint, manifest and installer sync, pin checks
make lock        # record the resolved package set against the pinned repositories
```

The ISO step needs an overlay upper directory that is not on ZFS. A nested or sandboxed podman that cannot allocate loop devices cannot build the ISO.

## Test the ISO in a VM

Two scripts under `build/` boot the ISO in QEMU with OVMF firmware: `qemu-gui-test.sh` installs with no human by driving the graphical installer's calls, reboots into the installed system, unlocks the pool and checks the desktop and network; `qemu-test.sh` checks the live medium without installing. Both overlay the source tree's installer onto an older image, so passing the installer test does not prove the unaided live medium boots to the installer.

## Package pins and the build

The Rust components are packaged by a release workflow that builds every package in the pinned Arch root and publishes the packages and a `rust-bin.lock` as a draft release. A maintainer publishes that draft, then pins the lock into `build/rust-bin.lock` by pull request. The local ISO build today builds the components from source and rewrites `build/rust-bin.lock` in your checkout, so a build leaves that tracked file modified: do not commit it by accident.

The last step of the build needs root and is run by the release owner, not by CI. No workflow builds or uploads the ISO yet: signing and publishing an image are manual steps ([How releases are signed](../admin-guide/release-signing.md)).

The installer's own checks are unit tests with a fake system, plus the two guest harnesses above, which are run by hand and are not a release gate. A real-hardware run and a TPM test in a guest have not been done.

## Pins and reproducibility

- A pinned mirror list fixes the one Arch Linux Archive snapshot all Arch packages come from at build time.
- The kernel, its patch and OpenZFS are pinned by checksum and checked against upstream signatures.
- The ISO is not reproducible: bit-for-bit identical rebuilds have not been achieved or compared. A release maintainer therefore checks published artifacts against their own build before signing. See [How releases are signed](../admin-guide/release-signing.md).

## Licence headers

New files carry an SPDX header; see [Licensing](licensing.md#new-files). To contribute, see [Contributing](contributing.md).

## Implementation languages

Native components and the build tools are written in Rust (see [Architecture](architecture.md)); the rest of the build is shell. No Go remains in the tree.
