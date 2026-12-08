---
type: Security
title: "Secure Boot"
description: "Secure Boot makes your computer check, every time it starts, that what it starts was signed by a key it trusts. Runink River can set it up with your computer's own keys: made on yo."
tags: [river, admin, security-signing]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Security & Signing"
x-runink-order: 30
resource: "https://docs.runink.org/river/docs/security/secure-boot/"
---

# Secure Boot

Secure Boot makes your computer check, every time it starts, that what it starts was signed by
a key it trusts. Runink River can set it up **with your computer's own keys**: made on your
machine, for your machine, and kept on its encrypted disk. Nobody else has them, and no
outside company signs anything for you.

## Turning it on

1. **Put the firmware in Setup Mode.** Restart and open the firmware settings (often F2, Del or Esc right after you power on). On the Secure Boot page choose **Reset to Setup Mode**, **Clear all Secure Boot keys** or **Delete all keys** (each maker words it a little differently). Save, and start the USB stick.
2. **Tick the box.** On the installer's *Name and administrator* page, open **Secure Boot** and choose **Turn on Secure Boot with this computer's own keys**. If the firmware is not in Setup Mode yet, the page says so and you can simply carry on without it.
3. **Restart into your new system.** If the firmware did not switch Secure Boot on by itself, enable it in the firmware settings once.

Already installed? Put the firmware in Setup Mode and run `sudo river-secureboot install`.
`sudo river-secureboot status` shows where things stand.

## What you get

- Three keys for this machine (platform key, key exchange key, signature key), readable by root only.
- Microsoft's keys kept alongside yours, so graphics and network cards that need them (and Windows, if you dual boot) still start. An **Advanced** switch leaves them out.
- A signed GRUB that only opens files signed by this machine: its menu, the kernel and the initramfs. The menu has the normal start, a verbose one that shows the whole boot log, the previous kernel, and the firmware settings.
- Kernel modules checked too: the kernel refuses any module that is not signed by the kernel build or by this machine. ZFS is signed again with this machine's key. Everything Runink River ships, ZFS included, is signed when it is built.
- Updates that sign themselves: a kernel or initramfs update is signed again automatically, and the image you had before stays in the menu as **previous**.

## If something goes wrong

- **"Security Violation", "Access Denied" or a GRUB signature error at start:** something on the boot disk is not signed with this machine's key. Turn Secure Boot off in the firmware, start Runink River and run `sudo river-secureboot resign`, then turn it back on.
- **Firmware reset, keys gone from it:** put it in Setup Mode and run `sudo river-secureboot enroll`. Your keys are still on the encrypted disk.
- **Prefer the firmware's own key menu:** `sudo river-secureboot export <folder>` writes the signed key files (`PK.auth`, `KEK.auth`, `db.auth`) and the certificates. No private key.
- **Want it off:** switch Secure Boot off in the firmware (keys stay, switch it back on any time), or run `sudo river-secureboot setup-mode` to remove this machine's platform key. **Restore factory keys** in the firmware works too; then turn Secure Boot off or enroll again.

## Good to know

- The **USB stick** still starts with Secure Boot **off** (or in Setup Mode): its boot loader is not signed by a key your firmware knows.
- Secure Boot protects the boot chain up to the kernel, and the kernel then refuses unsigned modules. A module you build yourself loads once you sign it with this machine's key (`sudo river-secureboot resign` signs everything under the kernel's `updates/`). A firmware password is what keeps someone from switching Secure Boot off.
- It has been tested in a virtual machine with Secure Boot firmware, not yet on real hardware.

Secure Boot keys are separate from the key that signs releases. The full design:
[`docs/SECURE-BOOT.md`](https://github.com/org-runink/river/blob/main/docs/SECURE-BOOT.md).
