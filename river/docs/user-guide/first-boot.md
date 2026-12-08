---
type: Guide
title: "First boot of an installed Runink River machine"
description: "What happens when an installed Runink River machine starts for the first time: the boot menu, unlocking the encrypted disk with your passphrase, signing in, and the commands that confirm the system came up."
tags: [river, user, first-boot]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 6
resource: "https://docs.runink.org/river/docs/user-guide/first-boot/"
---

# First boot of an installed Runink River machine

This page covers the first start after the [installer](install.md) finishes: unlocking the encrypted disk, signing in, and checking that everything came up. Runink River stores its disk key nowhere on the machine, so the start-up asks for it.

## What you see

1. **The boot menu.** The Runink River boot menu appears and starts the default entry after a short wait. The kernel, the initial RAM disk and the menu live on the small unencrypted EFI partition; everything else is on the encrypted pool.
2. **Unlock the disk.** A prompt asks for the passphrase of the pool (named `zriver` unless you chose another name in the text installer). Type the passphrase you chose in the graphical installer. If you used the text installer's generated recovery key instead, type that key without the spaces. A wrong entry just asks again. It asks on every boot, because the key is never stored on the machine.
3. **Sign in.** The Runink River login screen appears. Sign in with the account you created in the installer. The network the installer set up is already connected. Programs and everyday tasks are on [The desktop](desktop.md).

Open a terminal and bash greets you with the Runink River mark and a summary of the machine. `export RUNINK_GREETING=static` in `~/.bash_profile` keeps the summary without the animation; `RUNINK_GREETING=off` turns the greeting off.

## Check the system

These commands confirm everything came up as designed:

```bash
cat /etc/runink-os-version        # the installed version
uname -r                          # the kernel
findmnt -no SOURCE /              # the boot environment the system runs from
zfs get -r -o name,value encryption zriver   # the encryption setting of every dataset
zpool status zriver               # pool health and layout
findmnt /boot                     # the EFI partition, mounted at /boot
s6-rc -a list                     # the services s6 is running
sudo runink-fw list               # the firewall rules
swapon --show                     # the compressed-RAM swap device
sudo river-perms --check          # secret file modes; exit 0 means no drift
```

`/etc/runink/install-plan.json` (readable only by root) records what the installer measured and decided.

## Next steps

- **Keep the passphrase (or the recovery key, if you used the text installer's generated one) safe.** It is the only way into your data.
- **Change the passphrase** whenever you like, with `sudo zfs change-key zriver`. ZFS keeps exactly one passphrase per encryption root, so the new one replaces the old secret, including a generated recovery key. See [ZFS and disk encryption](../admin-guide/zfs-encryption.md).
- **Snapshot before big changes** with a boot environment: [Boot environments and rollback](../admin-guide/boot-environments.md).
- **Open SSH** if you need it: add `tcp 22` to `/etc/runink/fw-open` and run `sudo runink-fw apply` ([Firewall](../admin-guide/firewall.md)).
- **Stay current:** [Updates](../admin-guide/updates.md).

Something did not come up as described? See [Troubleshooting](troubleshooting.md).
