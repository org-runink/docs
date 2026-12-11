---
type: Guide
title: "Runink River overview"
description: "Runink River is a Linux desktop operating system that boots from a USB stick, installs onto an encrypted disk, and uses its own kernel, package repository and s6 service manager."
tags: [river, user, overview]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 1
resource: "https://docs.runink.org/river/docs/user-guide/overview/"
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
- **DEsk, the desktop.** A lightweight Wayland desktop in Runink's colours, with the Runink puppy on the boot menu and the wallpaper. See [The desktop](desktop.md).

The name is always "Runink River" in full: a bare "River" is the name of an unrelated Wayland compositor. Package and command names such as `runink-*` and `river-*` keep their spelling.

## Not available

Unlocking the disk with a TPM (a security chip on the motherboard) is not available: the disk key is typed at every boot. Voice with the assistant is not available yet: it has not been shown to work end to end. Installs happen from a USB stick on x86-64 PCs with UEFI firmware.

## Where to go, by role

| You want to | Read |
|---|---|
| Use it: get the image, install, everyday tasks | [Getting started](getting-started.md), [Download and verify](download-and-verify.md), [Write a USB stick](write-a-usb-stick.md), [Install](install.md), [First boot](first-boot.md), [The desktop](desktop.md), [Hardware support](hardware-support.md), [FAQ](faq.md), [Troubleshooting](troubleshooting.md) |
| Administer a machine | [Boot environments](../admin-guide/boot-environments.md), [Keyboard and language](../admin-guide/keyboard-and-language.md), [Networking](../admin-guide/networking.md), [Services with s6](../admin-guide/services-s6.md), [Updates](../admin-guide/updates.md), [Firewall](../admin-guide/firewall.md), [Secure Boot](../admin-guide/secure-boot.md), [Verify a release](../admin-guide/verify-a-release.md) |
| Develop or contribute | [Architecture](../developer-guide/architecture.md), [Design principles](../developer-guide/design-principles.md), [Build from source](../developer-guide/build-from-source.md), [Contributing](../developer-guide/contributing.md), [Governance](../developer-guide/governance.md), [Licensing](../developer-guide/licensing.md) |

## Scope

Runink River is the operating system, its packaging and its installer. Applications and platforms are not part of it: a downstream distribution can build its own images on Runink River, outside this project.
