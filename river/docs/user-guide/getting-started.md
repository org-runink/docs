---
type: Guide
title: "Getting started with Runink River"
description: "The five steps from download to a working desktop, plus the minimum computer you need: UEFI firmware, an x86-64-v3 CPU, 2 cores, 8 GB of RAM and a 64 GiB disk."
tags: [river, user, getting-started]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 2
resource: "https://docs.runink.org/river/user-guide/getting-started/"
---

# Getting started with Runink River

Runink River is a Linux desktop operating system that fits on a USB stick. You boot the stick, look around the live desktop, and install it when you like it. The install needs no network, because it copies the live system from the stick to your disk.

> For the shortest path see the [Quickstart](quickstart.md). The first signed release has not been cut, so there is no signed image yet. Use an unsigned development build or build the image yourself ([Releases and versions](releases-and-versions.md)).

## The steps

1. **Download and verify.** Get the image file, `runink-river-<date>-x86_64.iso`, and check it is the real one. See [Download and verify](download-and-verify.md).
2. **Write a USB stick.** Put the image on a stick of 16 GB or more; everything on the stick is erased. See [Write a USB stick](write-a-usb-stick.md).
3. **Try or install.** Start the stick in UEFI mode, look around, then run the installer. See [Install](install.md).
4. **First boot.** Unlock the disk with your passphrase and sign in. See [First boot](first-boot.md).
5. **Use the desktop.** See [The desktop](desktop.md).

After the install the system updates with `pacman -Syu`, including Runink River's own packages: see [Updates](../admin-guide/updates.md) and [The runink-* package repository](../admin-guide/package-repository.md).

## System requirements

The installer measures the machine first. Below these minimums it refuses and names the one it missed.

| What | Minimum |
|---|---|
| Firmware | UEFI. Legacy BIOS boot is not supported. Secure Boot must be off (or the firmware in Setup Mode) to start the stick; the installer can then turn it on with your computer's own keys, see [Secure Boot](../admin-guide/secure-boot.md). |
| CPU | x86-64-v3 (a CPU level that includes AVX2, FMA, F16C, BMI1/2 and MOVBE): Intel Haswell, AMD Excavator or newer. |
| Physical cores | 2 |
| RAM | 8 GB installed (the kernel reports at least 7168 MiB); this is the minimum for the operating system only |
| Disk | One internal disk of 64 GiB or more. USB, removable and read-only disks, disks in use and the boot stick itself are never offered as targets. |

With several eligible disks the installer combines them into one pool with redundancy. [Hardware support](hardware-support.md) has the details, including which disks are used and the graphics and firmware on the image. The on-device assistant needs 16 GB of RAM installed (the kernel reports about 14 GiB); with less, the operating system runs but the on-device model service does not start. An image that carries the large general model needs a 64 GB stick and uses that model from about 48 GB of RAM.
