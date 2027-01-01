---
type: Guide
title: "Updating the system with pacman"
description: "Update Runink River with pacman -Syu from its own signed repositories: snapshot first, install software, and handle kernel and ZFS updates together."
tags: [river, admin, updates]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 5
resource: "https://docs.runink.org/river/admin-guide/updates/"
---

# Updating the system with pacman

Runink River is a workstation, so it keeps **pacman** (Arch Linux's package manager) for installing and updating software. Updates come from Runink River's own signed repositories, described in [The runink-* package repositories](package-repository.md), with the usual command `pacman -Syu`. This page covers a safe update routine, installing software, and the special care kernel updates need.

> **Repositories and releases.** The image's pacman configuration points at the project's repositories. If they are not published yet, `pacman -Syu` stops with `error: failed to synchronize all databases`. A tool that installs each release into a new boot environment is not built; use the snapshot routine below.

## Update the system

> **Status, 2026-12-12.** The image has a package-manager hook that takes a boot environment (a bootable copy with its own kernel) before every package transaction, and stops the transaction if it cannot (see [Boot environments and rollback](boot-environments.md)). It is tested by automated tests and in a test virtual machine, not yet on a real machine. The manual snapshot below is still a good habit and works without it.

Snapshot the boot environment first, then update:

```bash
findmnt /boot                                                      # the EFI partition must be mounted
sudo zfs snapshot "$(findmnt -no SOURCE /)@pre-update-$(date +%Y%m%d)"
sudo pacman -Syu
```

If the update breaks something, [roll back](boot-environments.md) to the snapshot. Your files in `/home` are not part of the rollback.

## Install software

```bash
pacman -Ss <word>              # search the repositories
sudo pacman -S <package>       # install
sudo pacman -Rns <package>     # remove, with dependencies nothing else needs
```

A package that ships only a systemd unit needs an s6 service definition before it runs as a service ([Services and s6](services-s6.md)). The image carries no container runtime, Flatpak or app store. Run code you do not trust under [river-sandbox](sandbox.md).

## Kernel and ZFS updates

The kernel and its ZFS modules are one unit: the module must match the kernel release exactly. When they change:

1. Snapshot the boot environment, or better, upgrade a [clone](boot-environments.md).
2. Keep the previous packages (`linux-runink`, `linux-runink-headers`, `runink-zfs`, `runink-zfs-utils`) so you can go back with `pacman -U`, offline.
3. Upgrade kernel and ZFS in one transaction, so `mkinitcpio -P` sees both.

The kernel and initramfs are written to `/boot`, the EFI partition. It must be mounted during the update, or the new kernel lands inside the encrypted boot environment, where GRUB cannot see it, and the machine keeps booting the old one. `findmnt /boot` shows it. See also [The linux-runink kernel](kernel.md).
