---
type: Guide
title: "Roadmap"
description: "Where Runink River is headed, and what it will never do. Milestones are in the order they depend on each other, not by date: with one maintainer, dates would only be guesses. The f."
tags: [river, user, overview-reference]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Overview & Reference"
x-runink-order: 30
resource: "https://docs.runink.org/river/docs/roadmap/"
---

# Roadmap

Where Runink River is headed, and what it will never do. Milestones are in the order they
depend on each other, not by date: with one maintainer, dates would only be guesses. The full
list is [`ROADMAP.md`](https://github.com/org-runink/river/blob/main/ROADMAP.md).

**Status** is one of **done**, **in review** (code on a branch, not on `main`),
**in progress** or **planned** (no code yet).

## Milestones

| Milestone | Status |
| --- | --- |
| **Try or Install from a USB stick**: the live desktop with the graphical installer beside it | done (on `main`, not yet in a release) |
| **This documentation website** | done, and still growing |
| **Graphical, zero-knowledge installer** (`river-installer`) | on `main`, not yet in a release |
| **Its own kernel and its own signed `[runink]` repository** | in progress; ships with the first release |
| **First signed public release**: cut `runink-os-YYYY.MM` with signed checksums | in progress: the signing key is published (fingerprint in `KEYS`); no release cut yet |
| **KDE Plasma with the Runink River theme** on the new base | in progress |
| **"Ask Runink River"**: an assistant with voice that runs on your own machine | in progress |
| **Public repository and community basics**: private vulnerability reporting, branch protection, the OpenSSF Best Practices badge at *passing* | in progress (the repository side is done; owner steps remain) |
| **Kernel on the AUR**: publish `linux-runink` and `zfs-linux-runink` | packaging ready, publication pending |
| **Kernel benchmarks**: published, reproducible results from the `bench/analytics` harness | harness on `main`, smoke run only; no results yet |
| **LF AI & Data Sandbox application** | planned: the proposal is a draft, not submitted |
| **Tier 2 CI**: an unattended install to a virtual encrypted ZFS disk, checked in CI | in progress (workflow scaffold, no runner) |
| **Own from-source base**: a reproducible toolchain, then the base built from recipes, then `river-update` (one boot environment per release) | in progress (phase 0 scaffold done) |
| **TPM 2.0 unattended disk unlock** | planned, with the own base |
| **Reproducible ISO**: two independent builds of one commit produce identical images | planned (depends on the own base) |
| **Secure Boot with your own keys**: an installer choice; a signed GRUB, kernel and initramfs; unsigned kernel modules refused; updates signed automatically | ready: tested in a VM, not yet on hardware |
| **Modules signed with each machine's own key**: the kernel keeps a slot for that key | ready with the next kernel build; kernel lockdown planned |
| **RIVER runtime**: a pipeline runtime | planned; no code yet |
| **SLSA Build L3 release provenance** | planned (depends on Tier 2 CI and the reproducible ISO) |
| **Incubation prerequisites**: more maintainers from more organisations, an elected TSC | planned |

## Not planned

Some things stay out on purpose. Changing any of these takes a vote of the technical steering
committee (**Governance**).

- systemd, or a second init system.
- More than one kernel, or ZFS built into the kernel.
- Telemetry, phone-home behaviour or third-party hosted services in the image.
- Application logic or a specific downstream product in this repository.
