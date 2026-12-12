---
type: Guide
title: "Install Runink River from the live USB stick"
description: "Boot the stick, try the live desktop, then install with the graphical or text installer: how the installer measures your machine, confirms disks by serial, asks for your disk passphrase and what it sets up."
tags: [river, user, install]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Getting Started"
x-runink-order: 5
resource: "https://docs.runink.org/river/user-guide/install/"
---

# Install Runink River from the live USB stick

Runink River installs from the USB stick you wrote ([Write a USB stick](write-a-usb-stick.md)). The stick starts a live desktop with an installer beside it. The installer is written for someone who has never installed an operating system: you answer a few plain questions and confirm once which disks get erased. It needs no network, because it copies the live system from the stick onto your disk.

> **Status, 2026-12-12.** The graphical installer has run start to finish onto a blank virtual disk in a test machine: the install reached 100%, and the installed system came up with its home folder, firewall, machine identity and on-device assistant model. Not shown yet: installing with Secure Boot enrolment, installing onto a real disk, and one check that the installed system carries no live-session-only programs, which failed and is being looked into. The installer has not been used on real hardware by us.

There are two installers that run the same steps with the same safety checks: a graphical one, and a text one (`sudo runink-install`) for when there is no screen to click on.

Runink River is a whole operating system and replaces what is on the disks you confirm. You cannot install it "into" Linux, macOS, WSL or a container.

## Before you start

- **Back up** anything on the disks you will install to. Disks you confirm are erased completely; other disks are left alone.
- Have **pen and paper** ready, or a password manager, for the disk passphrase you will choose.
- On a laptop, plug in the power cable.
- Turn **Secure Boot off** in the firmware settings to start the stick. To have Secure Boot on the installed system, choose **Reset to Setup Mode** in the firmware and tick the Secure Boot box in the installer ([Secure Boot](../admin-guide/secure-boot.md)).
- Check the machine against the [system requirements](getting-started.md#system-requirements).

## Start the live system

1. Plug in the stick and open the firmware's boot menu (often F12, F11, F8 or Esc). Pick the stick's **UEFI** entry.
2. The stick's boot menu offers:

   | Entry | What it does |
   |---|---|
   | **Runink River — Try or Install** (default) | The live desktop from the stick, with the installer in a window beside it. |
   | **Runink River — Install only (installer full screen)** | Just the installer, full screen. |
   | **Runink River — Try or Install (safe graphics)** | Like the default, but uses the firmware's framebuffer instead of the graphics driver (`nomodeset`). Pick it if the screen stays blank. |
   | **Runink River — Try or Install (show boot messages)** | No splash screen: every kernel and service line scrolls by. |
   | **Runink River — Text installer (no graphics)** | No desktop: the text installer on the console. |

3. **Try it.** The default entry signs in by itself as a live user and starts the desktop ([The desktop](desktop.md)). Nothing on your disks is touched until you confirm the install. If the desktop cannot start on your computer, the installer opens full screen instead.
4. **Install it.** Use the installer window, or open it again from the desktop. A text console is on Ctrl+Alt+F2.

> The live session signs in automatically as the user `runink` (password `runink`) with passwordless `sudo`. Do not boot it on a network you do not trust. None of this is carried to the installed system.

## The graphical installer, screen by screen

1. **Welcome.** Pick the language (English, Spanish, French or Portuguese) and keyboard layout. The layout carries over to the installed system, including the console where you type the disk passphrase at boot.
2. **Network.** A wired network connects by itself; for Wi-Fi, pick a network and type its password. Every outcome continues, including "Continue without internet", because the install needs nothing from the internet.
3. **Your computer.** The installer has already measured the machine and made a plan: the processor, the memory, which disks it will use and how. Each disk to be erased is shown with its model, size and **serial number**; disks it will not use are listed with the reason. A machine below the [minimums](hardware-support.md#minimums) stops here with "This computer is not supported" and the reason. On a test machine or virtual machine, **Details**, then **Try anyway (lab)** waives the minimums.
4. **Erase and install.** The one safety question. A confirmation says what will be deleted and asks you to type `ERASE` (the word in the screen's language). It confirms exactly the disks shown, by serial. The stick you started from is never offered.
5. **Name and administrator.** Choose a computer name (lowercase letters, numbers and dashes; default `runink`), an administrator user name and a password typed twice, and optionally paste an SSH public key to sign in over the network later. SSH also needs port 22 opened in the [firewall](../admin-guide/firewall.md). Your account uses `sudo` with its own password; the root account stays locked.
6. **Disk passphrase.** The disk is encrypted. Choose the passphrase that unlocks it: at least 12 characters, typed twice (an empty, too short or mismatched entry is refused, and there is no attempt limit). **The computer asks for this passphrase every time it starts.** It is never stored on the computer and never written to a file or log, and without it nothing on the disk can be read. Write it down and keep it safe: nobody can reset it for you.
7. **Installing.** A progress bar and one plain-words line per step. If a step fails the screen names it, with the log and **Retry**.
8. **Finished.** Take out the stick and restart. Continue with [First boot](first-boot.md).

The password is hashed inside the installer and the key goes to the disk step without being written to a file or a log. The installer's screens are a local web page served only on the IPv6 loopback address, and if its window reloads the install picks up on the same screen.

## The text installer

In the live session, open a terminal (or the console on Ctrl+Alt+F2) and run:

```bash
sudo runink-install
```

It runs the same sequence as a text dialog: network set-up first; then the hardware probe and plan, shown in full (a refused plan stops here, and `sudo runink-install --lab` waives the minimums on a test machine); then every disk the plan erases, which you confirm by typing its serial number (a mistyped serial asks again, and three misses abort with nothing written); then a few questions (pool name, host name, boot-environment name, and whether the encryption key is generated or your own passphrase). A generated key is the recovery key: it is shown once, in eight groups of eight characters, and you type it at boot without the spaces.

## What the install does

The installer runs a fixed list of steps and stops at the first failure. In plain words it:

- re-measures the machine just before writing and refuses if a target disk changed since you confirmed it;
- partitions every disk of the plan (a 1 GiB EFI partition plus ZFS) and creates the encrypted ZFS pool and the first boot environment;
- copies the live system onto the pool and removes live-only state (the live login, the live `sudo` rule, the installer, the machine ID and SSH host keys);
- sets the host name, the version file `/etc/runink-os-version`, language and keyboard, a memory cache limit and compressed-RAM swap sized from the plan, and removes the `curl` and `wget` programs from the installed system (their libraries stay);
- sets up the package keyring so `pacman` can verify packages, including Runink River's release key;
- installs the boot loader (GRUB) with the kernel on the EFI partition, creates your administrator account, builds the s6 boot database ([Services with s6](../admin-guide/services-s6.md)), and finally unmounts everything and exports the pool.

The plan is saved on the installed system as `/etc/runink/install-plan.json`, readable only by root.

## Installing on several disks

With two or more eligible internal disks, the plan combines them into one pool with redundancy: a mirror for two, RAID-Z (parity-based redundancy) for more. The rules are on [Hardware support](hardware-support.md#more-than-one-disk). This is the least-tested path.

## Logs and the hardware report

| What | Where |
|---|---|
| The installer | **Show installer log** under every installer screen, and `/run/river-installer/installer.log` |
| The install itself | `/var/log/runink-install.log`, copied onto the new system once it exists |
| The kernel | `sudo dmesg`, or boot **Try or Install (show boot messages)** |

For a bug report, the hardware report describes the computer: graphics chip, network devices, devices with no driver and the kernel messages that matter. Print it in a live terminal with `river-live-fallback --report`. Serial numbers, network addresses, host and user names and e-mail addresses are removed before a copy can be saved to the stick, because that part of the stick is not encrypted. You can attach the report to an issue ([Reporting issues](../developer-guide/reporting-issues.md)).
