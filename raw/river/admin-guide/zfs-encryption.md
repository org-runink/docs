---
type: Security
title: "ZFS root and disk encryption"
description: "How Runink River encrypts the whole disk with ZFS native encryption: the layout, the disk passphrase and the text installer's recovery key, changing the passphrase, memory limits, encrypted backups and file permissions."
tags: [river, admin, zfs-encryption]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Platform"
x-runink-order: 9
resource: "https://docs.runink.org/river/admin-guide/zfs-encryption/"
---

# ZFS root and disk encryption

Runink River installs onto a **ZFS root** (ZFS is a file system with built-in volume management and snapshots) with **native encryption**: every file on the data disks is encrypted, and every secret file is treated like `/etc/shadow`. This page describes the disk layout, the key the installer creates and how to keep it safe, and the related memory and backup settings.

## The layout

```text
EFI partition (FAT32)  -> /boot   unencrypted: kernel, initramfs, GRUB
ZFS partition: pool "zriver"  encryption=aes-256-gcm  keyformat=passphrase  keylocation=prompt
   ├─ zriver/ROOT             (no mountpoint)   holds the boot environments
   │  └─ zriver/ROOT/<be>     /                 the system (canmount=noauto)
   └─ zriver/home             /home             your files
```

The pool is created with these properties, which every dataset inherits:

| Property | Value | Why |
|---|---|---|
| `encryption` | `aes-256-gcm` | set on the pool root, which becomes the **encryption root** |
| `keyformat`, `keylocation` | `passphrase`, `prompt` | the key is typed at the console at boot |
| `compression` | `zstd` | |
| `atime` | `off` | no write for every read |
| `xattr`, `acltype` | `sa`, `posixacl` | extended attributes and POSIX ACLs stored efficiently |
| `ashift` | `12` | 4 KiB sectors |
| `autotrim` | `on` | TRIM for SSDs |

Because the pool root is the encryption root, every dataset created later inherits `aes-256-gcm`, and nothing below it can opt out. The installer checks right after creating the pool that it is encrypted and aborts if not. With more than one disk the pool becomes a mirror or RAID-Z. Swap is a compressed in-RAM device (zram), so there is no unencrypted swap.

The EFI partition at `/boot` is the **only unencrypted filesystem**. It holds code and public configuration, never your data or a key. It exists because GRUB cannot read a pool that uses ZFS encryption.

### Check it

```bash
zfs get -r -o name,property,value encryption,encryptionroot,keystatus zriver
zpool get ashift,autotrim,bootfs zriver
```

Every dataset should show `aes-256-gcm`, encryption root `zriver`, and key status `available` while the system runs.

## The key

- **Chosen by you in the graphical installer** (a passphrase of at least 12 characters, typed twice), or **generated in memory by the text installer** by default (32 random bytes as 64 hexadecimal characters). Either way it is passed to `zpool create` on standard input and never written to any file.
- **A generated key is shown once**, as the recovery key, in groups of eight characters. Type it without the spaces.
- **The same secret as the boot passphrase.** ZFS keeps exactly one wrapping key per encryption root, so the secret you set at install (your passphrase or the generated recovery key) is what the machine asks for at every boot.
- **Asked for at every boot** by the initramfs. An unlock tool for a hardware security chip (TPM) exists and passes its test in a virtual machine with a software TPM, but it has not been tried on a real TPM and the installer does not set it up, so every boot is attended.

### Change it

```bash
sudo zfs change-key zriver       # prompts for the new passphrase, twice
```

This re-wraps the master key without rewriting data. Because there is one wrapping key, **the new passphrase replaces the old secret**: the old one stops working at once. Record the new one before you reboot.

> **Lose the passphrase and the recovery key, and the data is gone.** There is no back door.

## Memory: the ZFS cache and zram

By default ZFS lets its cache (the ARC) take most of the RAM, which suits a file server, not a desktop. The installer limits it to one sixteenth of the RAM, at least 1 GiB and at most 16 GiB, in `/etc/modprobe.d/zfs.conf` (`options zfs zfs_arc_max=<bytes>`). After editing that file, run `sudo mkinitcpio -P`. The running value is in `/sys/module/zfs/parameters/zfs_arc_max`.

Swap is a zstd-compressed zram device sized by the install plan (recorded in `/etc/runink/zram.conf`), with `vm.swappiness=150` and `vm.page-cluster=0` from `/etc/sysctl.d/99-runink-workstation.conf`.

## Boot environments

The system lives in a boot environment separate from `/home`; snapshot it before an update to return to it later. See [Boot environments and rollback](boot-environments.md).

## Back up, still encrypted

A **raw** send (`zfs send -w`) copies blocks exactly as stored, still encrypted, so the receiving disk never holds the key:

```bash
sudo zfs snapshot -r zriver/home@backup-1
sudo zfs send -w -R zriver/home@backup-1 | sudo zfs receive -u backup/home   # a pool on another disk
```

A raw-received dataset is its own encryption root, keyed with the passphrase current when it was sent; load it with `zfs load-key -L prompt <dataset>`.

## Secret files

Every secret or machine-state file is owned by the one account that reads it, mode 0600 in a 0700 directory. The `river-perms` service re-asserts these modes on every boot and logs drift to `/var/log/river-perms.log`; `sudo river-perms --check` reports without changing anything and exits 1 on drift. This covers `/etc/runink/`, `/var/lib/runink/`, the ZFS key directories, the administrator's `~/.ssh` and the system password and SSH host-key files.
