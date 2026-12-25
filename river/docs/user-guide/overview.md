---
type: Guide
title: "Runink River overview"
description: "Runink River is a Linux desktop operating system that boots from a USB stick, installs onto an encrypted disk, and uses its own kernel, package repository and s6 service manager."
tags: [river, user, overview]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 1
resource: "https://docs.runink.org/river/user-guide/overview/"
---

# Runink River overview

Runink River is a Linux operating system for desktop and workstation computers, made by Runink. You write it to a USB stick, start your computer from the stick, and try the desktop without installing anything. If you like it, you install it onto your disks from the same stick.

> **Not released yet.** The first signed release has not been cut. Until it is, the only images are unsigned development builds and images you build yourself. [Releases and versions](releases-and-versions.md) explains what that means, and [Download and verify](download-and-verify.md) shows how to check an image.

## What it is made of

- **Its own kernel and package repository.** The kernel is called `linux-runink`. Software comes from a signed repository named `[runink]`, used with `pacman`, the Arch Linux package manager. See [Kernel](../admin-guide/kernel.md) and [The runink-* package repository](../admin-guide/package-repository.md).
- **s6 instead of systemd.** s6 is a small set of programs that start the machine and supervise its services. There are no systemd units. See [Services with s6](../admin-guide/services-s6.md).
- **An encrypted disk.** The installer puts the system on ZFS (a file system with built-in snapshots and redundancy) with native encryption, and the disk is unlocked by a passphrase you choose in the installer. Boot environments, which are bootable snapshots, let you roll back a bad update. See [ZFS and disk encryption](../admin-guide/zfs-encryption.md) and [Boot environments and rollback](../admin-guide/boot-environments.md).
- **A firewall that starts closed**, and `river-sandbox`, a tool that runs code you do not trust in a box. See [Firewall](../admin-guide/firewall.md) and [river-sandbox](../admin-guide/sandbox.md).
- **An installer that checks first.** It measures the machine, refuses hardware below the minimums, asks before it erases any disk, and asks you to choose the disk passphrase. See [Install](install.md).
- **DEsk, the desktop.** A light desktop on Wayland only, in Runink River's colours, with the Runink puppy on the boot menu. See [The desktop](desktop.md).
- **An on-device assistant that works offline.** The image carries small language, speech and vision models that run on your own computer with the ggml engines `llama-server` and `whisper-server`. Every model is fetched at build time from Runink's own weights store and checked against a pinned lock; nothing is downloaded on your computer. See [The offline install guide assistant](install-guide-assistant.md) and [Voice, dictation and reading screenshots](voice-and-dictation.md).

The name is always "Runink River" in full: a bare "River" is the name of an unrelated Wayland compositor. Package and command names such as `runink-*` and `river-*` keep their spelling.

## Status, 2026-12-25

**The desktop.** The desktop is DEsk on Wayland only ([The desktop](desktop.md)). River tried KDE Plasma for a short while in December 2026 and went back to DEsk on 2026-12-20; no image built since then has been booted and checked by us. The build of 2026-12-11, which had DEsk, started a live desktop in a virtual machine with as little as 4 GiB of memory, reaching the sign-in screen in 28 to 91 seconds. The spread comes mostly from whether the host machine had the image cached already, not from the memory size, so treat these as rough.

**The on-device models.** Every installer image (ISO) carries the same small models: a fast assistant model, a safety guard, embedding and reranking models, a screenshot reader, speech to text and text to speech. A large general model comes in a package of its own and is used only on machines with enough memory (about 48 GB). River with the assistant runs on a 16 GB machine. A machine can also use an inference server that is already running on its network instead of its own models; the installer asks.

### What is in place today

Everything below was run in a virtual machine or by automated tests unless it says otherwise. Nothing has been run on real hardware by us yet.

| Area | What works | What is not shown yet |
|---|---|---|
| Install | The graphical installer ran start to finish onto a blank virtual disk, and the installed system came up with its home folder, firewall, machine identity and on-device assistant model | Secure Boot enrolment during install; one check that the installed system carries no live-session-only programs failed and is being looked into; real disks |
| Secure Boot | Own keys, 9 of 9 virtual-machine checks, including a tampered boot file being refused | Real hardware |
| TPM unlock | Seal, unattended unseal after a restart, and refusal after the boot state changes, 18 of 18 steps with a software TPM | A real TPM; wiring into the installer, so the disk key is still typed at every boot |
| Updates as a new boot environment | A failed upgrade cleans up and leaves the old system untouched, on a real ZFS pool | A completed upgrade followed by a restart; the installer does not use it |
| Self-care programs | The doctor and the janitor are in the image and pass their automated tests | Weeks of use on a real machine |
| Cluster agent | Three nodes with mutual TLS agree on a plan and refuse one that would lose a quorum, in tests on one machine | Separate machines |
| Cloud image | A smaller cloud and headless install that carries no assistant, no agents and no model files, and can use a shared inference server | A published cloud image |
| Build and checks | The installer's package tools, the build lints and the build tools run as Rust programs; the older Go programs have been removed from the source tree | A full image build and boot with every Rust replacement |

**Not in place:** a signed release, a boot on real hardware, a checked boot of an image built since the return to DEsk, spoken dictation working in a test machine, signed build provenance (SLSA), and the benchmark runs.

### Detail

What the current development build has:

- **No systemd anywhere.** The image build checks every package and its dependencies; in the build of 2026-12-11, measured, none of the repository's packages links or loads systemd.
- **Self-care programs in the image.** [The self-healing doctor](../admin-guide/self-healing-doctor.md) repairs problems from a fixed list and records what it did, and [the janitor](../admin-guide/janitor.md) tidies only what it can prove is unused. Both are tested by automated tests; we have not yet watched them on a real machine over weeks.
- **Secure Boot with this machine's own keys** passed its virtual-machine tests on the build of 2026-12-11, including refusing a tampered boot file. It has not been tried on real hardware by us. See [Secure Boot](../admin-guide/secure-boot.md).
- **Reading an answer aloud** works on its own in a test virtual machine.

In progress, not available yet:

- **Unlocking the disk with a TPM** (a security chip on the motherboard). The unlock tool works in a test virtual machine with a software TPM: it seals a test secret, unseals it after a restart with nobody typing, and refuses once the measured boot state changes. The virtual machine's firmware sometimes hangs when a TPM is attached, so those runs are retried. It has not been tried on a real TPM or on an installed system, so the disk key is still typed at every boot.
- **Voice with the assistant.** Spoken answers through the assistant and dictation with a microphone have not been shown to work end to end.
- **Answers that appear word by word** in the chat window. The assistant can now send an answer in pieces behind a setting, tested with stand-in answers only and not yet with the real model. Today an answer appears in one piece.
- **Updates installed as a new boot environment** for each release, with an automatic return to the old one if the new one fails. A tool for it exists and passes its automated tests. In a test virtual machine on a real ZFS pool, an upgrade that fails cleans up after itself and leaves the old system untouched. A successful upgrade, and the return to the old system, have not been shown to work end to end yet, and the tool is not part of the installer; today you [snapshot and roll back by hand](../admin-guide/boot-environments.md).

Installs happen from a USB stick on x86-64 PCs with UEFI firmware.

## Where to go, by role

| You want to | Read |
|---|---|
| Use it: get the image, install, everyday tasks | [Quickstart](quickstart.md), [Getting started](getting-started.md), [Download and verify](download-and-verify.md), [Write a USB stick](write-a-usb-stick.md), [Install](install.md), [First boot](first-boot.md), [The desktop](desktop.md), [Hardware support](hardware-support.md), [FAQ](faq.md), [Troubleshooting](troubleshooting.md) |
| Administer a machine | [Boot environments](../admin-guide/boot-environments.md), [Keyboard and language](../admin-guide/keyboard-and-language.md), [Networking](../admin-guide/networking.md), [Services with s6](../admin-guide/services-s6.md), [Updates](../admin-guide/updates.md), [The janitor](../admin-guide/janitor.md), [The self-healing doctor](../admin-guide/self-healing-doctor.md), [Firewall](../admin-guide/firewall.md), [Secure Boot](../admin-guide/secure-boot.md), [Verify a release](../admin-guide/verify-a-release.md) |
| Develop or contribute | [Architecture](../developer-guide/architecture.md), [Design principles](../developer-guide/design-principles.md), [Build from source](../developer-guide/build-from-source.md), [Contributing](../developer-guide/contributing.md), [Governance](../developer-guide/governance.md), [Licensing](../developer-guide/licensing.md) |

## Scope

Runink River is the operating system, its packaging and its installer. Applications and platforms are not part of it: a downstream distribution can build its own images on Runink River, outside this project.
