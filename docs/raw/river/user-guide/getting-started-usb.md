---
type: Guide
title: "Create a USB stick"
description: "Runink River lives happily on a USB stick. Write the ISO to the whole stick, not to a partition. 16 GB or more is enough (the image, with its on-device models and voice, is about 7."
tags: [river, user, getting-started]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 5
resource: "https://docs.runink.org/river/docs/getting-started/usb/"
---

# Create a USB stick

Runink River lives happily on a USB stick. Write the ISO to the whole stick, not to a
partition. 16 GB or more is enough (the image, with its on-device models and voice, is about 7.3 GB). **Everything on the stick is erased.** Write only an image
you have checked (**Download & verify**).

## With install.sh (Linux)

> **Warning:** `install.sh` fetches **the latest signed release**. Until there is one, it has nothing to
> fetch: use **By hand** below with a
> **development build** or an image you built.
> See **Releases**.

`install.sh` downloads and checks the image, then writes it:

```bash
curl -fsSL https://raw.githubusercontent.com/org-runink/river/main/install.sh | sh -s -- --write /dev/sdX
```

It refuses anything that is not a whole disk, is neither USB nor removable, is mounted, or has
no serial number. Before writing it shows the stick's model, size and serial and asks you to
type the serial, so a typo in `/dev/sdX` cannot erase the wrong disk. For a scripted run, pass
the serial you checked with `--yes-i-have-checked-serial=SERIAL`.

The script never runs `sudo`. As a normal user it checks the image and the stick, then prints
the one command that needs root:

```text
sudo dd if=./runink-river-<YYYYMMDD>-x86_64.iso of=/dev/sdX bs=4M conv=fsync oflag=direct status=progress
```

`--dry-run` shows what it would write without writing; `--out DIR` points it at another
directory. All the flags: **Download & verify**.

## By hand (Linux)

**`dd` erases the device you name, without asking.** Find the stick, check its size, model and
serial, unmount it, then write the checked image:

```bash
lsblk -o NAME,SIZE,MODEL,SERIAL,TRAN,MOUNTPOINTS   # the stick shows TRAN=usb
sudo umount /dev/sdX1                              # for each mounted partition of the stick
sudo dd if=runink-river-<YYYYMMDD>-x86_64.iso of=/dev/sdX bs=4M conv=fsync oflag=direct status=progress
sync
```

`/dev/sdX` is the whole device (`/dev/sdb`), never a partition (`/dev/sdb1`).

### Check the stick afterwards

`dd` saying "done" does not mean the stick holds the image. A failing or fake stick accepts
every write and gives back different bytes later, and `conv=fsync` cannot tell. Read it back
and compare:

```bash
sudo cmp -n $(stat -c %s runink-river-<YYYYMMDD>-x86_64.iso) \
     runink-river-<YYYYMMDD>-x86_64.iso /dev/sdX && echo "the stick matches the image"
```

`cmp` is silent and exits 0 when every byte matches, and names the first different byte
otherwise. `-n` stops at the image's length, since the stick is bigger and the rest is
expected to differ. A stick that fails this is the one that boots to a GRUB rescue prompt or a
kernel panic much later, when nobody remembers why.

## From Windows or macOS

Any tool that writes a raw disk image byte for byte works. If it asks, pick "write as-is"
(DD mode). Check the image before you write it. Step by step:
**Install**.

## Boot it

Plug the stick in, open your firmware's boot menu (often F12, F11, F8 or Esc at power-on)
and pick the USB stick's **UEFI** entry. Turn Secure Boot off first (or put the firmware in Setup Mode): the stick is not signed with a key
your firmware knows. The installed system can have Secure Boot on, with its own keys
(**Secure Boot**).

Up comes **Runink River — Try or Install**: the live desktop, with the installer in a window
beside it (**Install**). It does not start?
**Troubleshooting**.

## Reuse the stick afterwards

The installer never installs onto the stick and never saves the recovery key to it. To use it
for files again, give it a new partition table and filesystem with `parted`, `gdisk` or any
partitioning tool.
