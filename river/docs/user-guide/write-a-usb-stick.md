---
type: Guide
title: "Write the Runink River image to a USB stick"
description: "Write the checked ISO to a whole USB device with install.sh or dd on Linux, or any raw-image tool on Windows and macOS, then verify the stick and boot it in UEFI mode."
tags: [river, user, usb]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 4
resource: "https://docs.runink.org/river/user-guide/write-a-usb-stick/"
---

# Write the Runink River image to a USB stick

The Runink River installer runs from a USB stick, so the image file must be written to a stick byte for byte. Write it to the whole device, not to a partition. A stick of 16 GB or more is enough. **Everything on the stick is erased.** Write only an image you have checked ([Download and verify](download-and-verify.md)).

## Check the image before you write it

Check the image first, because the stick will be booted and will erase disks. You need the ISO (or all its parts), `SHA256SUMS` and `SHA256SUMS.asc`, the detached signature over `SHA256SUMS`. On Linux or macOS, with `gpg` installed:

```bash
curl -fsSLO https://runink.org/.well-known/gpg-key.txt
gpg --show-keys --with-fingerprint gpg-key.txt   # must show 95C0 A7B9 7D54 7413 E426  60DD B06F E756 26F1 5BF3
gpg --import gpg-key.txt
gpg --verify SHA256SUMS.asc SHA256SUMS           # must say: Good signature
sha256sum -c --ignore-missing SHA256SUMS         # macOS: shasum -a 256 -c --ignore-missing SHA256SUMS
```

Compare the whole fingerprint, never a short key ID. The signature must be good and the ISO must say `OK`. If either fails, do not write the image. The steps, with an explanation of each, are in [Download and verify](download-and-verify.md#verify-by-hand). On Windows, Gpg4win provides `gpg`, or compare `Get-FileHash .\<iso> -Algorithm SHA256` with the line in `SHA256SUMS` (this proves the download is intact, not who made it).

## With install.sh (Linux)

`install.sh` is the project's download-and-check script. It fetches the latest signed release, so until one exists it has nothing to fetch ([Releases and versions](releases-and-versions.md)). With a development build or an image you built, use the by-hand method below.

```bash
curl -fsSL https://runink.org/river/install.sh | sh -s -- --write /dev/sdX
```

It refuses anything that is not a whole disk, is neither USB nor removable, is mounted, or has no serial number. Before writing it shows the stick's model, size and serial and asks you to type the serial, so a typo in `/dev/sdX` cannot erase the wrong disk. For a scripted run, pass `--yes-i-have-checked-serial=SERIAL`. The script never runs `sudo`: as a normal user it checks everything, then prints the one command that needs root. The other flags are in [Download and verify](download-and-verify.md#the-one-line-install).

## By hand (Linux)

`dd` erases the device you name without asking, and the device name changes from one session to the next: `/dev/sdb` may be your stick today and your system disk after the next reboot. Run `lsblk` every time, with the stick plugged in, and match the size, model and serial to the stick in your hand. If you are not sure, unplug the stick, run `lsblk` again and see which device disappeared. Then unmount it and write the image:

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

`install.sh` does not write sticks on macOS. Check the image first (above). Find the stick with `diskutil list`, unmount it (do not eject), write to the raw device, then eject:

```bash
diskutil list                      # match the stick's SIZE, for example /dev/disk4
diskutil unmountDisk /dev/disk4
sudo dd if=runink-river-<date>-x86_64.iso of=/dev/rdisk4 bs=4m
diskutil eject /dev/disk4
```

Write to `/dev/rdiskN` (the raw device), not `/dev/diskN`, which is much slower. Disk numbers follow plug-in order, so check the number again each time.

## On Windows

Use a Windows tool, not WSL: WSL2 cannot see raw USB devices by default. Two tools that can write a raw image (neither has been tested by the project yet):

1. **Rufus.** Pick the ISO and the stick (check the stick's size in the Device list). When Rufus asks how to write it, choose **DD Image mode**, not "ISO Image mode". Click Start and accept the erase warning.
2. **balenaEtcher.** Choose **Flash from file**, pick the ISO, choose the stick under **Select target**, then **Flash**. Etcher always writes the image as it is.

In any other tool that offers modes, choose "DD image" (write as-is). The stick must be written as a raw image: a stick made in ISO mode, or by copying the files onto it, may not boot. Everything on the stick is erased, so check the target drive letter and size before you click.

## No stick? Use a virtual machine

A virtual machine is enough to see the live desktop and click through the installer, but it does not show whether Runink River runs on your hardware. UEFI firmware is required; the image does not boot in legacy BIOS mode. For example with QEMU:

```bash
qemu-system-x86_64 -enable-kvm -m 8G -smp 4 \
  -bios /usr/share/OVMF/OVMF_CODE.fd \
  -drive file=disk.qcow2,if=virtio -cdrom runink-river-<date>-x86_64.iso
```

## Boot the stick

Plug the stick in, open your firmware's boot menu (often F12, F11, F8 or Esc at power-on) and pick the stick's UEFI entry. Boot in UEFI mode only: a BIOS-only machine (or the firmware's legacy or CSM mode) is not supported. Turn Secure Boot **off** first, or put the firmware in Setup Mode: the live stick does not start with Secure Boot on, because it is not signed with a key your firmware knows. The installed system can have Secure Boot on with its own keys ([Secure Boot](../admin-guide/secure-boot.md)). The menu then offers **Runink River — Try or Install** ([Install](install.md)). If the stick does not start, see [Troubleshooting](troubleshooting.md).

## Reuse the stick afterwards

The installer never installs onto the stick and never saves anything of yours to it. To use the stick for files again, give it a new partition table and file system with `parted`, `gdisk` or any partitioning tool.
