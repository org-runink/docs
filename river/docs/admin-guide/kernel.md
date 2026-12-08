---
type: Reference
title: "The linux-runink kernel"
description: "Runink River runs one kernel, linux-runink: the zen kernel on a stable series built from signature-verified sources, with OpenZFS as a separate module package. This page shows its boot parameters."
tags: [river, admin, kernel]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Platform"
x-runink-order: 10
resource: "https://docs.runink.org/river/docs/admin-guide/kernel/"
---

# The linux-runink kernel

Runink River has exactly one kernel, `linux-runink`. It is the **zen** kernel (a Linux kernel variant with extra patches, the same base Arch Linux uses for `linux-zen`) on a current stable series, not a long-term-support one. It is built from sources whose signatures are checked before the build, and OpenZFS is built for it as a **separate module package**, never merged into the kernel. This page lists what it is built from and the boot parameters of an installed machine.

## What it is built from

The package pins one exact upstream release and its zen patch (the current pin is the 7.2.7 stable release with zen revision 1). The kernel tarball is verified against its kernel.org signature and the zen patch against its maintainer's signature. The kernel and the OpenZFS modules are released together, because the module must match the kernel release exactly. The kernel package is built for x86_64 images.

## On your machine

```bash
uname -r            # for example 7.2.7-zen1-1-runink
cat /proc/cmdline   # the parameters below
```

The kernel command line of an installed workstation is assembled from two GRUB drop-in files in `/etc/default/grub.d/`:

| Parameter | From | Why |
|---|---|---|
| `root=ZFS=zriver/ROOT/<be> rw` | `10-runink-zfs.cfg` (written by the installer) | the boot environment to mount at `/` |
| `slab_nomerge init_on_alloc=1 init_on_free=1 randomize_kstack_offset=1` | `10-runink-zfs.cfg` | memory hardening that works with out-of-tree modules |
| `zfs_force=1` | `10-runink-zfs.cfg` | import the pool even after an unclean shutdown left it marked in use |
| `quiet splash` | `10-runink-zfs.cfg`, when the boot splash theme is present | the boot splash |
| `preempt=full` | `20-runink-preempt.cfg` (the image) | full kernel preemption, for a responsive desktop |

To change the command line, edit a drop-in in `/etc/default/grub.d/` and regenerate the menu with the EFI partition mounted at `/boot`:

```bash
sudo grub-mkconfig -o /boot/grub/grub.cfg
```

The workstation also sets `vm.swappiness=150`, `vm.page-cluster=0` and `vm.watermark_boost_factor=0` (in `/etc/sysctl.d/99-runink-workstation.conf`) for its compressed in-RAM swap; see [ZFS root and disk encryption](zfs-encryption.md).

## Kernel and ZFS move together

A kernel update must bring its matching `runink-zfs` modules in the same transaction, and the kernel and initramfs live on the EFI partition, so it must be mounted during the update. [Updating the system with pacman](updates.md) gives the steps, and [Secure Boot with your own keys](secure-boot.md) covers signed kernels. To change what boots, see [Boot environments and rollback](boot-environments.md).
