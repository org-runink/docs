---
type: Security
title: "Secure Boot with this machine's own keys"
description: "Turn on Secure Boot on a Runink River machine using keys generated on that machine: setup steps, what is signed, recovery commands and current limits."
tags: [river, admin, security]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Security and Trust"
x-runink-order: 11
resource: "https://docs.runink.org/river/admin-guide/secure-boot/"
---

# Secure Boot with this machine's own keys

Secure Boot is a firmware feature that checks, at every start, that the boot loader and kernel were signed by a key the firmware trusts. Runink River, a Linux workstation operating system, can set it up with keys made on your computer, for your computer. The private keys stay on the machine's encrypted disk and nobody else holds them. The tool that does the work is `river-secureboot`.

## Turn it on

1. **Put the firmware in Setup Mode.** Setup Mode is the firmware state in which it accepts new Secure Boot keys. Restart and open the firmware settings (often F2, Del or Esc right after power-on). On the Secure Boot page choose Reset to Setup Mode, Clear all Secure Boot keys or Delete all keys; the wording differs between makers. Save, then start the USB stick.
2. **Tick the box in the installer.** In the installer's Secure Boot option choose to turn it on with this computer's own keys. If the firmware is not in Setup Mode, the installer tells you and you can continue without it.
3. **Restart into the new system.** If the firmware did not switch Secure Boot on by itself, enable it once in the firmware settings.

Already installed? Put the firmware in Setup Mode and run `sudo river-secureboot install`. `sudo river-secureboot status` shows where things stand.

## What you get

- Three keys for this machine (the platform key, the key exchange key and the signature key), readable by root only.
- Microsoft's keys kept beside yours, so hardware whose firmware needs them still starts. An advanced option leaves them out.
- A signed GRUB (the boot loader) that only opens files signed by this machine: its menu, the kernel and the initramfs (the early-boot filesystem image). The menu offers the normal start, a verbose start that shows the whole boot log, the previous kernel, and the firmware settings.
- Kernel modules checked as well: the kernel is started with `module.sig_enforce=1`, so it refuses a module that is not signed by the kernel build or by this machine's key.
- Updates that sign themselves: after a kernel or initramfs update the new files are signed again and the set you had before stays in the menu as the previous entry.

## If something goes wrong

| Symptom or goal | What to do |
|---|---|
| "Security Violation", "Access Denied" or a GRUB signature error at start | Something on the boot disk is not signed with this machine's key. Turn Secure Boot off in the firmware, start Runink River, run `sudo river-secureboot resign`, then turn it back on. |
| Firmware reset and its keys are gone | Put it in Setup Mode and run `sudo river-secureboot enroll`. Your keys are still on the encrypted disk. |
| You prefer the firmware's own key menu | `sudo river-secureboot export <folder>` writes the signed key files and certificates, never a private key. |
| You want it off | Switch Secure Boot off in the firmware, or run `sudo river-secureboot setup-mode` to remove this machine's platform key. |

## Limits

- The USB stick starts only with Secure Boot off or in Setup Mode, because its boot loader is not signed by a key your firmware knows.
- Secure Boot protects the boot chain up to the kernel; the kernel then refuses unsigned modules. A module you build yourself loads once you sign it with `sudo river-secureboot resign`. A firmware password is what stops someone from switching Secure Boot off.
- Secure Boot keys are separate from the key that signs releases: see [Release signing](release-signing.md).

## Firmware and TPM notes

- **UEFI only.** The image starts in UEFI mode on 64-bit x86. A BIOS-only machine, or the firmware's legacy (CSM) mode, is not supported.
- **No signed shim.** There is no boot shim signed by a key that stock firmware trusts, so the live stick cannot start with Secure Boot on. Turn it off (or use Setup Mode), install, then enrol this machine's own keys as above.
- **TPM unlock** is an opt-in install step. If you tick it, the disk passphrase is sealed to the TPM after the first boot, tied to the Secure Boot state, and the passphrase stays valid as the fallback ([how it works](zfs-encryption.md#tpm-unlock-opt-in)). It is not on by default and has not been shown to work on real hardware: keep the passphrase whatever you choose ([ZFS and disk encryption](zfs-encryption.md)).
- Hardware coverage and what the image ships for graphics, firmware and drivers: [Hardware support](../user-guide/hardware-support.md).
