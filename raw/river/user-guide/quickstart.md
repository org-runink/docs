---
type: Guide
title: "Quickstart: install Runink River"
description: "The shortest path from download to an installed Runink River machine: verify the image, write a USB stick, boot it in UEFI mode with Secure Boot off, and run the installer."
tags: [river, user, quickstart, install]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 1
resource: "https://docs.runink.org/river/user-guide/quickstart/"
---

# Quickstart: install Runink River

This page is the short path. Each step links to the page that explains it, and that page is the one place the detail is kept. Nothing is signed or published to download yet: downloads appear on the Runink site once a release exists ([Releases and versions](releases-and-versions.md)).

You need a 64-bit x86 PC with UEFI firmware, a USB stick of 16 GB or more (it will be erased) and a disk of 64 GiB or more to install on ([system requirements](getting-started.md#system-requirements)).

1. **Verify the image.** Check `SHA256SUMS` against the ISO and the detached signature `SHA256SUMS.asc` against the published release key, and compare the full key fingerprint. Do this before you write anything. [Download and verify](download-and-verify.md); how releases are signed: [Verify a release](../admin-guide/verify-a-release.md).
2. **Write the stick.** On Linux, find the stick with `lsblk` and write the ISO to the whole device with `dd ... conv=fsync`. On macOS use `diskutil` and `dd`; on Windows use Rufus or balenaEtcher in DD mode. A wrong device name erases the wrong disk. [Write a USB stick](write-a-usb-stick.md).
3. **Boot it.** Open the firmware's boot menu, pick the stick's **UEFI** entry, and turn **Secure Boot off** first: the live stick does not start with it on. BIOS-only machines are not supported. [Install: start the live system](install.md#start-the-live-system).
4. **Install.** Use the installer window beside the live desktop. Confirm the disks it will erase by serial, choose a computer name and administrator, and choose a strong disk passphrase (typed twice) when it asks. There is no recovery key: lose the passphrase and the data is gone. [Install](install.md#the-graphical-installer-screen-by-screen). To install a second machine from the first over the network: [LAN pairing](install.md#installing-over-the-local-network-lan-pairing).
5. **Restart.** Remove the stick, type your disk passphrase when asked, and sign in. [First boot](first-boot.md).

If something fails, see [Troubleshooting](troubleshooting.md). What does not work yet is listed on [Install](install.md#what-the-installer-does-not-do-yet).
