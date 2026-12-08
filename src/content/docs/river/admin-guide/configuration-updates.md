---
type: Guide
title: "Updates"
description: "Updates come from one signed place, runink, with one familiar command, pacman -Syu."
tags: [river, admin, configuration]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Configuration"
x-runink-order: 10
resource: "https://docs.runink.org/river/docs/configuration/updates/"
---

# Updates

Updates come from one signed place, `[runink]`, with one familiar command, `pacman -Syu`.

A workstation needs to install and update software, so Runink River keeps **pacman** on the
workstation (unlike a locked-down appliance, which would be updated only as a whole image).

Runink River's own signed repositories feed `pacman -Syu`: **`[runink-base]`**,
**`[runink-core]`** and **`[runink-desktop]`** (a cluster image built downstream has
`[runink-cluster]` instead of desktop). They
carry the packages Runink River builds (`linux-runink`, `runink-zfs`, `runink-installer`, the
s6 layer, ...) and, unchanged, every Arch Linux package the image needs (Firefox, the desktop,
libraries, tools), taken from one pinned Arch Linux Archive snapshot at build time. The image's
`/etc/pacman.conf` lists them alone and trusts only the release key for them. A newer Arch
snapshot, or a security fix, reaches your machine when Runink River republishes the
repositories: **The runink-* package repositories**.

> **Warning:** **The repositories go live with the first signed Runink River release.** Until then nothing
> is published to them, and on a system whose `/etc/pacman.conf` has their stanzas,
> `pacman -Syu` stops with `error: failed to synchronize all databases`. Comment out the
> `[runink-*]` stanzas until the first release
> (**details**). `river-update`, which installs each
> release into a new boot environment, is **planned** (**Roadmap**).

## Update the system

Snapshot the boot environment first, then update:

```bash
findmnt /boot                                                      # the EFI partition must be mounted
sudo zfs snapshot "$(findmnt -no SOURCE /)@pre-update-$(date +%Y%m%d)"
sudo pacman -Syu
```

## Install software

```bash
pacman -Ss <word>              # search the repositories
sudo pacman -S <package>       # install
sudo pacman -Rns <package>     # remove, with the dependencies nothing else needs
```

A package that ships only a systemd unit for its daemon needs an s6 service definition
before it can run as a service (**Services (s6)**). The image carries
no container runtime, Flatpak or app store; installing one is your choice, outside what
Runink River supports and tests. Run code you do not trust under
**`river-sandbox`**.

If the update breaks something, **roll back** to
the snapshot. Your files in `/home` are not part of the rollback.

## Kernel and ZFS updates

The kernel and its ZFS modules are **one unit**: the ZFS module must match the kernel
release exactly, and a kernel is only released when the pinned OpenZFS release supports its
series. When they change:

1. **Snapshot the boot environment** (above), or better, upgrade a **clone**.
2. **Keep the previous packages** (`linux-runink`, `linux-runink-headers`, `runink-zfs`, `runink-zfs-utils`) so you can go back with `pacman -U`, offline.
3. **Upgrade kernel and ZFS in one transaction**, so `mkinitcpio -P` sees both.

The kernel and initramfs are written to `/boot`, the EFI partition. It must be mounted when
you update, or the new kernel lands inside the encrypted boot environment, where GRUB cannot
see it, and the machine keeps booting the old one. `findmnt /boot` shows it.

## Release notes

Changes that users notice are listed in [`CHANGELOG.md`](https://github.com/org-runink/river/blob/main/CHANGELOG.md). Security fixes are
listed under **Security**, with their advisory or CVE ID once public.
