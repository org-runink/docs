---
type: Guide
title: "Write the Runink River image to a USB stick"
description: "Write the checked ISO to a whole USB device with install.sh or dd on Linux, or any raw-image tool on Windows and macOS, then verify the stick and boot it in UEFI mode."
tags: [river, user, usb]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 4
resource: "https://docs.runink.org/river/docs/user-guide/write-a-usb-stick/"
---

# Write the Runink River image to a USB stick

The Runink River installer runs from a USB stick, so the image file must be written to a stick byte for byte. Write it to the whole device, not to a partition. A stick of 16 GB or more is enough. **Everything on the stick is erased.** Write only an image you have checked ([Download and verify](download-and-verify.md)).

## With install.sh (Linux)

`install.sh` is the project's download-and-check script. It fetches the latest signed release, so until one exists it has nothing to fetch ([Releases and versions](releases-and-versions.md)). With a development build or an image you built, use the by-hand method below.

```bash
curl -fsSL https://runink.org/river/install.sh | sh -s -- --write /dev/sdX
```

It refuses anything that is not a whole disk, is neither USB nor removable, is mounted, or has no serial number. Before writing it shows the stick's model, size and serial and asks you to type the serial, so a typo in `/dev/sdX` cannot erase the wrong disk. For a scripted run, pass `--yes-i-have-checked-serial=SERIAL`. The script never runs `sudo`: as a normal user it checks everything, then prints the one command that needs root. The other flags are in [Download and verify](download-and-verify.md#the-one-line-install).

## By hand (Linux)

`dd` erases the device you name without asking. Find the stick, check its size, model and serial, unmount it, then write the image:

```bash
lsblk -o NAME,SIZE,MODEL,SERIAL,TRAN,MOUNTPOINTS   # the stick shows TRAN=usb
sudo umount /dev/sdX1                              # for each mounted partition of the stick
sudo dd if=runink-river-<YYYYMMDD>-x86_64.iso of=/dev/sdX bs=4M conv=fsync oflag=direct status=progress
sync
```

`/dev/sdX` is the whole device (such as `/dev/sdb`), never a partition (`/dev/sdb1`).

### Check the stick afterwards

A failing or fake stick can accept every write and return different bytes later, and `dd` cannot tell. Read it back and compare:

```bash
sudo cmp -n $(stat -c %s runink-river-<YYYYMMDD>-x86_64.iso) \
     runink-river-<YYYYMMDD>-x86_64.iso /dev/sdX && echo "the stick matches the image"
```

`cmp` is silent and exits 0 when every byte matches, and names the first different byte otherwise. `-n` stops at the image's length, since the stick is bigger.

## On macOS

`install.sh` does not write sticks on macOS. Find the stick with `diskutil list`, unmount it (do not eject), write to the raw device, then eject:

```bash
diskutil list                      # match the stick's SIZE, for example /dev/disk4
diskutil unmountDisk /dev/disk4
sudo dd if=runink-river-<date>-x86_64.iso of=/dev/rdisk4 bs=4m
diskutil eject /dev/disk4
```

Write to `/dev/rdiskN` (the raw device), not `/dev/diskN`, which is much slower. Disk numbers follow plug-in order, so check the number again each time.

## On Windows

Use a Windows tool, not WSL: WSL2 cannot see raw USB devices by default. Any tool that writes a raw disk image works; if it offers modes, choose "DD image" (write as-is), not "ISO mode". Check the download first by comparing `Get-FileHash .\<iso> -Algorithm SHA256` in PowerShell with the line in `SHA256SUMS`.

## No stick? Use a virtual machine

A virtual machine is enough to see the live desktop and click through the installer, but it does not show whether Runink River runs on your hardware. UEFI firmware is required; the image does not boot in legacy BIOS mode. For example with QEMU:

```bash
qemu-system-x86_64 -enable-kvm -m 8G -smp 4 \
  -bios /usr/share/OVMF/OVMF_CODE.fd \
  -drive file=disk.qcow2,if=virtio -cdrom runink-river-<date>-x86_64.iso
```

## Boot the stick

Plug the stick in, open your firmware's boot menu (often F12, F11, F8 or Esc at power-on) and pick the stick's UEFI entry. Turn Secure Boot off first, or put the firmware in Setup Mode: the stick is not signed with a key your firmware knows. The installed system can have Secure Boot on with its own keys ([Secure Boot](../admin-guide/secure-boot.md)). The menu then offers **Runink River — Try or Install** ([Install](install.md)). If the stick does not start, see [Troubleshooting](troubleshooting.md).

## Reuse the stick afterwards

The installer never installs onto the stick and never saves the recovery key to it. To use the stick for files again, give it a new partition table and file system with `parted`, `gdisk` or any partitioning tool.
