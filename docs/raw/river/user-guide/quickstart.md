---
type: Quickstart
title: "First boot"
description: "The stick is out, the machine restarts, and the puppy greets you on the boot screen. Here is what happens next."
tags: [river, user, getting-started]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 2
resource: "https://docs.runink.org/river/docs/getting-started/first-boot/"
---

# First boot

The stick is out, the machine restarts, and the puppy greets you on the boot screen. Here is
what happens next.

## What you see

1. **The boot menu** The Runink River boot menu waits five seconds, then starts the default entry. The kernel, the initramfs and the menu live on the small unencrypted EFI partition; everything else is on the encrypted pool.
2. **Unlock the disk** The splash appears and asks for the passphrase of the pool (`zriver`, unless you named it differently in the text installer). Type the **recovery key** the installer showed you, all 64 characters **without the spaces**, or your own passphrase if you chose one in the text installer. A wrong entry just asks again. It asks on every boot, because the key is never stored on the machine. Unlocking with a TPM is **planned**, not built.
3. **Sign in** The Runink River login screen (greetd) appears. Sign in with the account you created in the installer; the same password unlocks your KDE wallet. You get KDE Plasma on Wayland, in the Runink River theme: the panel at the bottom with the application launcher, the system tray and the clock. The network the installer set up is already connected. The programs and everyday tasks are on **Using the desktop**.

Open a terminal and bash says hello with the Runink River mark and a summary of the machine
(fastfetch). `export RUNINK_GREETING=static` in `~/.bash_profile` keeps the summary without the
animation; `RUNINK_GREETING=off` turns the greeting off.

## Ready for development

The C and C++ toolchain (`gcc`, `make`, `binutils`, autotools, `pkgconf` and the rest of Arch's `base-devel` except `debugedit`), `go`, `git`, `openssh`, `rsync`, `vim` and
`zstd` come with the image, and `pacman` installs more from `[runink]`, which carries the pinned Arch packages
(**Updates**). There is no container runtime,
Flatpak or app store in the base image, by design. There is no Python either: `base-devel` itself is not installed, because its `debugedit` needs `gdb`, which needs Python, so `makepkg` builds without debug packages and `gdb` is not available ([ARCH-BASE.md §3a](https://github.com/org-runink/river/blob/main/docs/ARCH-BASE.md#3a-no-python-on-the-image)). The installer removes the `curl` and
`wget` programs from the installed system; `git` works as usual.

Got code you do not trust? Run it in **`river-sandbox`**.

## Check the system

A few commands to confirm everything came up as designed:

```bash
cat /etc/runink-os-version                            # the installed version, runink-os-YYYY.MM
uname -r                                              # the kernel, 7.2.7-zen1-1-runink
findmnt -no SOURCE /                                  # the boot environment, zriver/ROOT/runink
zfs get -r -o name,value encryption zriver            # aes-256-gcm on every dataset
zpool status zriver                                   # pool health and layout
findmnt /boot                                         # the EFI partition (vfat) at /boot
s6-rc -a list                                         # the services s6 is running
sudo runink-fw list                                   # the firewall table, inet runink_fw
swapon --show                                         # the zram swap device
cat /sys/module/zfs/parameters/zfs_arc_max            # the ZFS cache limit from the plan
sudo river-perms --check                              # secret file modes; exit 0 = no drift
```

`/etc/runink/install-plan.json` (root only) records what the installer measured and decided,
including the ZFS cache limit (`zfs.arc_max_bytes`, one sixteenth of RAM, between 1 GiB and
16 GiB) and the zram size.

## Next steps

- **Keep the recovery key safe.** It is the only way into your data if you forget your passphrase.
- **Pick your own passphrase**, if you like, with `sudo zfs change-key zriver`. ZFS keeps exactly one passphrase per encryption root, so the new one **replaces** the recovery key: from then on, your passphrase is the only key. Keep it just as safe.
- **Snapshot before big changes**: **Boot environments & rollback**.
- **Open SSH** if you need it: add `tcp 22` to `/etc/runink/fw-open` and run `sudo runink-fw apply` (**Firewall**).
- **Stay current**: **Updates**.

Something did not come up as described? **Troubleshooting**.
