---
type: Reference
title: "Hardware support and the installer's disk plan"
description: "The minimum machine Runink River accepts, how the installer plans disks (single, mirror, RAID-Z), which disks it refuses, and the graphics, firmware and codecs on the image."
tags: [river, user, hardware]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Using Runink River"
x-runink-order: 9
resource: "https://docs.runink.org/river/user-guide/hardware-support/"
---

# Hardware support and the installer's disk plan

Runink River does not ask whether your machine is suitable: the installer measures it with `river-hwprobe`, a read-only hardware probe, then makes a plan with `river-plan --profile workstation`, and **refuses** a machine below a minimum, naming the one it missed. This page lists those minimums, how disks are chosen and laid out, and the graphics and firmware on the image.

## Minimums

| What | Minimum | The refusal you see (example) |
|---|---|---|
| Firmware | UEFI | `firmware booted in legacy BIOS mode: ... requires UEFI` |
| CPU | x86-64-v3: AVX2, FMA, F16C, BMI1/2, MOVBE (Intel Haswell, AMD Excavator or newer) | `CPU is x86-64-v2 (missing ...): ... built for x86-64-v3 (AVX2/FMA/F16C/BMI2)` |
| Physical cores | 2 | `1 physical cores: the minimum is 2` |
| RAM | 7168 MiB as the kernel reports it (`MemTotal`), which is what 8 GB installed shows | `... the minimum is 7168 MiB (8 GB installed)` |
| Disk | One eligible disk of 64 GiB or more | `no eligible target disk (need a non-removable, non-USB, unused disk of at least 64 GiB)` |

The numbers in the example messages are illustrations; the planner prints yours. A workstation has no minimum pool size beyond that one disk, so a single-disk install is fine (the plan warns that it has no redundancy). The on-device assistant needs 16 GB of RAM installed (the kernel reports about 14 GiB); with less, the operating system runs but the on-device model service does not start. An image that carries the large general model needs a 64 GB stick and uses that model from about 48 GB of RAM.

### Trying anyway

On a virtual machine or a test rig, the graphical installer's **Details** link on the "Your computer" screen offers **Try anyway (lab)**; the text installer takes `--lab`. The plan then records every minimum it waived. It is meant for testing: a machine below the minimums may not work.

## Which disks can be used

A disk is ineligible, with the reason shown in the plan, when it is the boot medium of the installer (the stick you booted from, never a target), mounted, active swap or held by another device, attached over USB (including external SSDs), removable media, or read-only. An eligible disk smaller than 64 GiB is listed as unused. Every disk the plan will erase is shown with its serial number, and every disk it leaves alone is shown with the reason. The probe only reads system information and never opens a block device, so it needs no root.

### More than one disk

Several eligible disks become one pool with redundancy. The pool is built from the largest group of disks whose sizes are within 10% of each other; other disks are listed as unused.

| Eligible disks | Layout |
|---|---|
| 1 | single disk (no redundancy) |
| 2 | mirror (two identical copies) |
| 3 | RAID-Z1 (one disk of parity) |
| 4 to 5, all flash (SSD/NVMe) | RAID-Z1 |
| 4 to 5 with hard disks | RAID-Z2 (two disks of parity; hard-disk rebuilds are long) |
| 6 or more | RAID-Z2, in equal-width sets of at most 12 disks |
| Two or more hard disks plus two or more SSDs | data on the hard disks, with the SSDs as a mirrored fast metadata set ("special vdev") |

> **Multi-disk installs are the least tested path.** Only the boot disk's EFI partition is kept up to date; the other disks get one that is formatted but empty. If the boot disk of a mirror dies the pool survives, but the machine needs its EFI partition recreated before it boots again.

## Graphics, media and firmware

| Area | On the image |
|---|---|
| GPU drivers | Mesa for AMD and Intel, with Vulkan: `mesa`, `vulkan-radeon`, `vulkan-intel`, `vulkan-icd-loader` |
| Hardware video | `intel-media-driver` (VA-API video acceleration for recent Intel graphics) |
| Codecs | GStreamer base, good, bad and ugly plugins, `gst-libav` and `ffmpeg` |
| Firmware | GPU: `linux-firmware-amdgpu` and `linux-firmware-intel`. Network: `linux-firmware-realtek`, `-broadcom`, `-atheros`, `-mediatek`, `-qcom` and `-marvell` |
| Audio | PipeWire (`pipewire`, `pipewire-pulse`, `pipewire-alsa`, `pipewire-jack`) |
| Bluetooth, printing | `bluez` with `bluetoothctl`; `cups` with `avahi` for network printers on the local link. There are no graphical panels for either yet ([The desktop](desktop.md)). |

NVIDIA's proprietary driver is not included. Only the firmware packages named above are on the image, so a device that needs firmware from another package may not work.

## Check a machine before you install

In the live session (a terminal) the probe and the planner run without changing anything:

```bash
river-hwprobe                                  # a human-readable summary
river-hwprobe --json > probe.json              # the full inventory
river-plan --probe probe.json --no-models --profile workstation   # the plan the installer would make
```

`river-plan` prints the plan either way and exits 0 when the plan is usable and 3 when it is refused. Next: [Install](install.md).
