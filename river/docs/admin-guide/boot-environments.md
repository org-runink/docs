---
type: Guide
title: "Boot environments and rollback"
description: "Snapshot the system's ZFS boot environment before a risky change, roll back from the live USB stick, or boot a clone, using zfs and GRUB directly."
tags: [river, admin, boot-environments]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 1
resource: "https://docs.runink.org/river/admin-guide/boot-environments/"
---

# Boot environments and rollback

A **boot environment** (BE) is the ZFS dataset that holds the whole operating system on a Runink River machine, everything except `/home`. A ZFS snapshot of it is instant and costs no space until files change, so taking one before a risky change is cheap insurance. This page shows how to snapshot, roll back, and run a changed copy beside the old system.

> **Status, 2026-12-12.** The image now has a boot-environment command, `river-be`, with `list`, `status`, `create`, `activate`, `rollback`, `destroy` and `prune`, and a package-manager hook that takes a boot environment before every package transaction. If it cannot take one, the transaction is stopped, so an update that cannot be undone does not start. `river-be` is tested by automated tests and, with real ZFS, in a test virtual machine; we have not run it on a real machine. A separate tool, `river-upgrade`, stages a whole release into a new environment and returns to the old one if it fails; a failed upgrade cleaning up is shown in the test machine, a finished upgrade and the restart into it are not yet, and the installer does not use it. The steps below use `zfs` and GRUB directly, and they remain correct.

The installer creates the BE as `<pool>/ROOT/<name>` with `canmount=noauto mountpoint=/`. The pool is named `zriver` (see [ZFS and encryption](zfs-encryption.md)). Your files in `/home` are a separate dataset, `zriver/home`, and are not affected by anything on this page.

## Find your boot environment

```bash
zfs list -o name,used,mountpoint -r zriver/ROOT
findmnt -no SOURCE /          # the BE you are running
grep -o 'root=ZFS=[^ ]*' /proc/cmdline
```

The examples use `zriver/ROOT/runink`; replace it with the name your commands print.

## Snapshot before a change

```bash
sudo zfs snapshot zriver/ROOT/runink@pre-update
zfs list -t snapshot -o name,used,creation -r zriver
```

A snapshot's `used` grows as the files it still references change or are deleted. Remove snapshots you no longer need:

```bash
sudo zfs destroy zriver/ROOT/runink@pre-update
zfs list -o space -r zriver
```

To look inside a snapshot without rolling back, read the hidden `.zfs` directory: `/.zfs/snapshot/pre-update/` for the BE, `/home/.zfs/snapshot/<name>/` for your files.

## Roll back

A rollback returns the BE to the snapshot and discards every change since. Do it from the live USB stick so the system you roll back is not the one running:

```bash
# in the live session (a terminal)
sudo zpool import -N zriver
sudo zfs load-key zriver                            # your passphrase or recovery key
sudo zfs rollback -r zriver/ROOT/runink@pre-update
sudo zpool export zriver                            # always export before rebooting
```

`-r` also destroys snapshots taken after `pre-update`; without it `zfs rollback` refuses when newer snapshots exist. Always export the pool before rebooting, or the next boot may refuse to import it ([Troubleshooting](../user-guide/troubleshooting.md)).

## Keep the old system bootable instead

For a bigger change, keep the current BE untouched and change a **clone** (a writable copy that shares unchanged blocks with its snapshot):

```bash
sudo zfs snapshot zriver/ROOT/runink@base
sudo zfs clone -o canmount=noauto -o mountpoint=/ \
    zriver/ROOT/runink@base zriver/ROOT/runink-next
```

The installer writes the BE name into the kernel command line as `root=ZFS=zriver/ROOT/<be>`, in `/etc/default/grub.d/10-runink-zfs.cfg`.

- **Boot the clone once.** At the GRUB menu press `e`, change the dataset name in `root=ZFS=...`, and boot with Ctrl+X. Nothing is saved.
- **Make it the default.** Boot into the clone, edit the name in `10-runink-zfs.cfg`, and regenerate the menu with the EFI partition mounted at `/boot`:

```bash
sudoedit /etc/default/grub.d/10-runink-zfs.cfg
sudo grub-mkconfig -o /boot/grub/grub.cfg
```

- **Retire the old BE** once the clone has proved itself. `zfs promote` reverses the clone's dependency on its snapshot so the old BE can be destroyed:

```bash
sudo zfs promote zriver/ROOT/runink-next
sudo zfs destroy -r zriver/ROOT/runink
```

> **The kernel is shared.** The kernel and initramfs live on the unencrypted EFI partition, not in the BE, so a clone that upgrades the kernel also changes what the old BE boots with. Keep the previous kernel packages for a downgrade, as described in [Updates](updates.md).
