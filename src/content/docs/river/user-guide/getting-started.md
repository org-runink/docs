---
type: Guide
title: "Getting started"
description: "Runink River fits on a USB stick. Boot it, play with the desktop, and install it when you like it. Four short steps get you there, and a fifth page shows you around. The install ne."
tags: [river, user, overview-reference]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Overview & Reference"
x-runink-order: 30
resource: "https://docs.runink.org/river/docs/getting-started/"
---

# Getting started

Runink River fits on a USB stick. Boot it, play with the desktop, and install it when you
like it. Four short steps get you there, and a fifth page shows you around. The install
needs no network: it copies the live system from the stick onto your disk.

1. **Download and verify** Get `runink-river-<date>-x86_64.iso` and check that it is really ours: one line with `install.sh`, or by hand with `gpg` and `sha256sum`. **Download & verify**
2. **Write a USB stick** Put the image on a USB stick of 16 GB or more. Everything on the stick is erased. **Create a USB stick**
3. **Try or install** Boot the stick in UEFI mode. The live desktop starts, with the installer in a window beside it. Look around, then install. **Install**
4. **First boot** Unlock the disk with your recovery key and sign in. Welcome home. **First boot**
5. **Use the desktop** The programs, memory sticks, Bluetooth, printers and the battery. **Using the desktop**

After the install, the system updates with `pacman -Syu`, including Runink River's own
packages from its signed `runink-*` repositories:
**Updates** and
**The runink-* package repositories**.

## System requirements

The installer measures the machine first. Below these minimums it **refuses**, and tells you
which one it missed.

| What | Minimum |
| --- | --- |
| Firmware | UEFI. Legacy BIOS boot is not supported. Secure Boot **off** (or in Setup Mode) to start the USB stick; the installer can then turn it on with your computer's own keys (**how**). |
| CPU | x86-64-v3 (AVX2, FMA, F16C, BMI1/2, MOVBE): Intel Haswell, AMD Excavator or newer. |
| Physical cores | 2 |
| RAM | 8 GB installed (7168 MiB reported by the kernel) |
| Disk | one internal disk of 64 GiB or more. USB, removable and read-only disks, disks in use and the boot stick itself are never offered as targets. |

Got several eligible disks? They become one pool with redundancy (a mirror for two, RAID-Z
for more): see **the hardware planner**. These are
the workstation minimums of `river-plan --profile workstation`, documented in
[`docs/INSTALLER-HARDWARE.md`](https://github.com/org-runink/river/blob/main/docs/INSTALLER-HARDWARE.md).
