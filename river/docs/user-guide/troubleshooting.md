---
type: Troubleshooting
title: "Troubleshooting Runink River"
description: "Error messages from the USB stick, installer, passphrase prompt, desktop login, kernel updates, firewall and sandbox, what each means and how to fix it, plus a rescue procedure from the live medium."
tags: [river, user, troubleshooting]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Help"
x-runink-order: 11
resource: "https://docs.runink.org/river/docs/user-guide/troubleshooting/"
---

# Troubleshooting Runink River

This page lists the messages Runink River shows when something goes wrong, grouped by where you meet them, with the fix for each. The message texts are taken from the current source tree, so you can search this page for the exact words you see. If your problem is not here, [Reporting bugs and requesting features](../developer-guide/reporting-issues.md) says what to collect before you open an issue.

Runink River starts services with s6, not systemd, so there is no `journalctl` and no `systemctl status`; the commands below use s6 and the kernel log instead.

## The USB stick

**The machine does not start the stick, or starts its old system.**

- Pick the stick's **UEFI** entry in the firmware's boot menu (often F12, F11, F8 or Esc at power-on). Legacy BIOS boot is not supported.
- If it still does not start, turn Secure Boot off in the firmware.
- Write the image to the whole device (`/dev/sdX`), not to a partition (`/dev/sdX1`), and check it first ([Download and verify](download-and-verify.md), [Write a USB stick](write-a-usb-stick.md)).

**`preflight: FAIL — not booted in UEFI mode (EFI required)`.** The stick was started from a legacy (CSM) boot entry. Restart and pick its UEFI entry.

**The installer does not appear and a text screen describes the machine instead.** If no graphical session starts (for example a graphics card the kernel cannot drive), the live medium's fallback program, `river-live-fallback`, shows a one-screen hardware summary and the message "The installer starts in" a number of seconds, "Photograph this screen now if you will report the problem." It then opens the installer without a desktop, or the text installer if that cannot draw either. The full report stays in memory, in `/run/river-report.txt` (`/run/river-report-early.txt` if it was written early). You are asked whether to save a copy on the stick's `RIVER_EFI` partition; the installer's log pane has the same choice, **Save a copy on the stick**. Only a yes writes it, and serial numbers, network addresses, disk identifiers, host and user names and e-mail addresses are removed first, because that partition is not encrypted. You can then attach the copy to a bug report.

## The installer

**"This computer is not supported", or a plan with the verdict `refused`.** The machine is below a minimum and the message names which one, for example a line starting `6144 MiB RAM (MemTotal): the minimum is 7168 MiB`. The minimums and what **Try anyway (lab)** does are on [Hardware support](hardware-support.md).

**`no eligible target disk (need a non-removable, non-USB, unused disk of at least 64 GiB)`.** No internal disk qualifies. The plan lists every disk it did not use with the reason, such as being USB-attached, removable, or mounted. An external USB disk is never a target.

**"The disks changed since you confirmed them. Nothing was written."** (the text installer says `REFUSING — the disks changed since they were confirmed`). Right before writing, the installer probes the machine again and compares every target disk, by serial number, with what you confirmed. A disk was plugged in, removed or renumbered in between. Nothing was erased; go back and confirm the new plan.

**A step failed.** The graphical installer shows which step failed, with **Show details** (the log) and **Retry**. The text installer prints `installer: step <name> FAILED` and stops at the first failure.

**Messages on the account and Wi-Fi screens.**

| Message | Meaning |
|---|---|
| `Use at least 8 characters.` | The administrator password is too short. |
| `That password contains characters that cannot be typed at start-up.` | Pick a password made of characters the console keyboard can type. |
| `Use lowercase letters, numbers, - and _, starting with a letter.` | The user name is invalid. |
| `That name is used by the system. Choose another.` | The user name is reserved. |
| `A Wi-Fi password has 8 to 63 characters.` | A WPA passphrase must be 8 to 63 characters long. |
| `Use at least 12 characters.` | The disk passphrase is too short. |
| `The two passphrases are not the same.` | The two entries of the disk passphrase differ. |

## The first boot

**The console asks for a passphrase and does not accept it.** It asks again after every wrong attempt. Check, in order:

1. You are typing the passphrase you chose in the installer. If you used the text installer's generated recovery key instead, type it exactly as shown, without the spaces: it is 64 characters of lowercase hexadecimal (`0`-`9`, `a`-`f`).
2. The keyboard layout. The prompt uses the console keymap set from your choice on the first installer screen, so on a layout where digits need Shift, they need it here too.
3. Caps Lock.

There is no other way in. Without the passphrase or the recovery key the data cannot be read.

**`ZFS: Unable to import pool zriver.`** The pool (`zriver`, the encrypted ZFS storage the system lives on) could not be imported at all, for example because a disk of a mirror set is missing or failing. Start the live medium and run `sudo zpool import` to see the pool's state and the devices it is missing (see [Rescue from the live medium](#rescue-from-the-live-medium)). The boot entry already passes `zfs_force=1`, so a pool that was not exported cleanly after a crash still imports.

**The login screen appears but signing in returns to it.** Usually `/home` is not mounted. The `zfs-mount` service then reports `zfs-mount: some ZFS datasets did not mount (zfs mount -a failed)` and lets the boot continue. From a text console (Ctrl+Alt+F2 or F3):

```bash
zfs get -r mounted,mountpoint zriver     # zriver/home should be mounted at /home
sudo zfs mount -a                         # try again, and read the error it prints
s6-rc -a list | grep zfs-mount            # the service ran
```

## After an update

**The machine still starts the old kernel.** The EFI partition (the small unencrypted partition GRUB reads) was not mounted at `/boot` during the update, so the new kernel and initramfs were written into the `/boot` directory of the encrypted boot environment, where GRUB cannot see them.

```bash
findmnt /boot                # must show the vfat EFI partition
grep ' /boot ' /etc/fstab    # the entry the installer wrote (vfat, nofail)
```

The fstab entry carries `nofail` on purpose, so a missing EFI partition never stops the boot; it only means the partition is not there. Mount it with `sudo mount /boot`, then copy the kernel back where GRUB looks and regenerate the boot files:

```bash
ls /usr/lib/modules                                            # the installed kernel releases
rel=<release>                                                  # the one you want to boot
sudo cp /usr/lib/modules/"$rel"/vmlinuz /boot/vmlinuz-"$(cat /usr/lib/modules/"$rel"/pkgbase)"
sudo mkinitcpio -P
sudo grub-mkconfig -o /boot/grub/grub.cfg
```

**An update broke something else.** Roll the boot environment back to the snapshot you took before it: [Boot environments and rollback](../admin-guide/boot-environments.md).

## Networking and the firewall

**A service on this machine cannot be reached from another one.** Inbound connections are dropped unless you opened the port. Dropped packets are logged to the kernel log:

```bash
sudo dmesg | grep 'runink-fw drop'      # IN=, SRC=, DPT= show what was refused
sudo runink-fw open tcp 8080            # open it until the next apply
echo 'tcp 8080' | sudo tee -a /etc/runink/fw-open && sudo runink-fw apply   # keep it open
```

**SSH is refused.** `sshd` runs, but the firewall keeps port 22 closed until `/etc/runink/fw-open` has a `tcp 22` line. Your account also needs a public key in `~/.ssh/authorized_keys`.

**A virtual machine or container on this machine has no network.** Forwarding is dropped unless the bridge's interface name is listed in `/etc/runink/fw-forward`. List only bridges you control. See [Firewall](../admin-guide/firewall.md) and [Networking](../admin-guide/networking.md).

## river-sandbox

`river-sandbox` is the command that runs code you do not trust in a restricted box. Its messages:

| Message | Meaning |
|---|---|
| `bwrap not found (package bubblewrap)` | bubblewrap, the isolation tool it uses, is missing. It is part of the image, so the system was changed. |
| `--rw DIR: not a directory` | `--rw` takes an existing directory. |
| `--rw /: refusing to bind the whole filesystem` | Binding `/` read-write is never allowed. |
| `--rw DIR: would expose FILE` | `DIR` contains a protected file such as a secret. Bind a narrower directory. |
| `--rw DIR: overlaps protected TREE` | `DIR` is inside, equal to or above a protected tree such as `/etc/runink`. |

The deny-list of protected files cannot be switched off. See [river-sandbox](../admin-guide/sandbox.md).

## File modes changed at boot

`river-perms` corrects the owner and mode of every secret file at every boot and logs each correction. A line in `/var/log/river-perms.log` means something wrote a secret with the wrong mode, and the line says which file. To check without changing anything:

```bash
sudo river-perms --check     # exit status 1 if anything has drifted
```

## Rescue from the live medium

When the installed system does not start, start the Runink River USB stick and open a terminal in the live session. The commands below import the pool, mount the system and open a repair shell:

```bash
sudo zpool import                                  # list the pools the live system can see
sudo zpool import -N -f -R /mnt zriver             # import without mounting, rooted at /mnt
sudo zfs load-key zriver                           # your passphrase or recovery key
zfs list -r zriver/ROOT                            # find the boot environment's name
sudo zfs mount zriver/ROOT/<be>                    # the system, at /mnt
sudo zfs mount -a                                  # /home and the rest, under /mnt
lsblk -o NAME,PARTTYPE,FSTYPE,MOUNTPOINT          # find the EFI partition
sudo mount /dev/<efi-partition> /mnt/boot
for fs in dev proc sys; do sudo mount --rbind /$fs /mnt/$fs; done
sudo chroot /mnt /bin/sh                           # repair: mkinitcpio -P, grub-mkconfig, pacman ...
```

When you are done, leave the chroot and always export the pool before you reboot:

```bash
exit
for fs in sys proc dev; do sudo umount -R /mnt/$fs; done
sudo umount /mnt/boot
sudo zfs umount -a
sudo zpool export zriver
```

> **Do not skip `zpool export`.** A pool left imported keeps the `/mnt` root it was imported with. The next boot then mounts the system in the wrong place and the kernel panics ("Attempted to kill init"). Exporting clears it, and also unloads the key.
