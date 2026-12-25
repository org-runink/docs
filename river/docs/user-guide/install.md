---
type: Guide
title: "Install Runink River from the live USB stick"
description: "Boot the stick, try the live desktop, then install with the graphical or text installer: how the installer measures your machine, confirms disks by serial, asks for your disk passphrase and what it sets up."
tags: [river, user, install]
okf_version: "0.3"
updated: "2026-12-25"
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
- Have **pen and paper** ready, or a password manager, for the disk passphrase you will choose during the install (see [the disk passphrase](#the-disk-passphrase)). Nobody can recover it for you.
- On a laptop, plug in the power cable.
- Start the machine in **UEFI** mode; a BIOS-only machine is not supported. Turn **Secure Boot off** in the firmware settings first: the live stick does not start with it on. To have Secure Boot on the installed system, choose **Reset to Setup Mode** in the firmware and tick the Secure Boot box in the installer ([Secure Boot](../admin-guide/secure-boot.md)).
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

The graphical entries show the Runink River splash with a progress bar while the system starts; press **Esc** to see the boot messages behind it.

3. **Try it.** The default entry signs in by itself as a live user and starts the desktop ([The desktop](desktop.md)). Nothing on your disks is touched until you confirm the install. If the desktop cannot start on your computer, the installer opens full screen instead.
4. **Install it.** Use the installer window, or open it again from the desktop. A text console is on Ctrl+Alt+F2.

> The live session signs in automatically as the user `runink` (password `runink`) with passwordless `sudo`. Do not boot it on a network you do not trust. None of this is carried to the installed system.

## The graphical installer, screen by screen

1. **Welcome.** Pick the language (English, Spanish, French, Italian or Portuguese; the Italian text is machine-translated) and keyboard layout. The layout carries over to the installed system, including the console where you type the disk passphrase at boot.
2. **What to install.** Pick the image to install; the one this USB stick started is already selected. If the stick carries more than one, a choice may also ask what the computer will be.
3. **Network.** A wired network connects by itself; for Wi-Fi, pick a network and type its password. Every outcome continues, including "Continue without internet", because the install needs nothing from the internet.
4. **Your computer.** The installer has already measured the machine and made a plan: the processor, the memory, which disks it will use and how. Each disk to be erased is shown with its model, size and **serial number**; disks it will not use are listed with the reason. A machine below the [minimums](hardware-support.md#minimums) stops here with "This computer is not supported" and the reason. On a test machine or virtual machine, **Details**, then **Try anyway (lab)** waives the minimums.
   **Erase and install.** On the same screen, the one safety question. A confirmation says what will be deleted and asks you to type `ERASE` (the word in the screen's language). It confirms exactly the disks shown, by serial. The stick you started from is never offered.
5. **Name and administrator.** Choose a computer name (lowercase letters, numbers and dashes; default `runink`), an administrator user name and a password typed twice, and optionally paste an SSH public key to sign in over the network later. SSH also needs port 22 opened in the [firewall](../admin-guide/firewall.md). Two more optional sections are here: [Tailscale remote access](#tailscale-remote-access-developer-add-on), off unless you tick it, and a [shared inference server](#using-a-shared-inference-server), empty unless you fill it in. Your account uses `sudo` with its own password; the root account stays locked. On this screen you can also tick the optional Secure Boot box (offered only when the firmware is in Setup Mode) and, on a machine with a TPM 2.0, the optional TPM unlock box ([TPM unlock](../admin-guide/zfs-encryption.md#tpm-unlock-opt-in)).
6. **Your disk passphrase.** The disk is encrypted. Choose a passphrase of at least 12 characters and type it twice. Nothing is generated: the installer makes no key for you. The install starts when you confirm it. The details are in [the disk passphrase](#the-disk-passphrase).
7. **Installing.** A progress bar and one plain-words line per step. If a step fails the screen names it, with the log and **Retry**.
8. **Finished.** Take out the stick and restart. Continue with [First boot](first-boot.md).

The password is hashed inside the installer and the passphrase goes to the disk step without being written to a file or a log. It lives only in the installer's memory, so if the installer itself restarts before the install starts, the screen asks you to choose it again. The installer's screens are a local web page served only on the IPv6 loopback address, and if its window reloads the install picks up on the same screen.

## The text installer

In the live session, open a terminal (or the console on Ctrl+Alt+F2) and run:

```bash
sudo runink-install
```

It runs the same sequence as a text dialog: network set-up first; then the hardware probe and plan, shown in full (a refused plan stops here, and `sudo runink-install --lab` waives the minimums on a test machine); then every disk the plan erases, which you confirm by typing its serial number (a mistyped serial asks again, and three misses abort with nothing written); then a few questions (pool name, host name, boot-environment name, and whether the encryption key is generated or your own passphrase). Unlike the graphical installer, the text installer offers to generate the key by default; answer `own` to choose a passphrase instead. What a generated key means is explained once, in [ZFS and disk encryption](../admin-guide/zfs-encryption.md#the-key).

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

## The disk passphrase

The installed disk is encrypted with ZFS native encryption ([ZFS and disk encryption](../admin-guide/zfs-encryption.md) is the one place that explains how). What you do:

- **You choose the passphrase** on the graphical installer's passphrase screen: at least 12 characters, typed twice. The installer generates no recovery key and shows no QR code or groups to copy.
- **Type it at every start.** Nothing stores it on the computer.
- **If you lose it, the data is lost.** No escrow exists and nobody, including Runink, can reset it.

To change it later, see [First boot](first-boot.md#next-steps).

## Tailscale remote access (developer add-on)

Tailscale lets you reach the machine from your own devices through your tailnet. It belongs to the workstation's developer add-on and is **off unless you choose it**: a base install has no Tailscale package, service or boot script. Because it connects to Tailscale's coordination service once chosen, it is opt-in.

- **Graphical installer:** on **Name and administrator**, open **Tailscale remote access (developer add-on)** and tick **Install Tailscale remote access**. A **One-time auth key** is optional.
- **Text installer:** answer `yes` to *Install Tailscale remote access (developer add-on)?*, then give the path of an auth key file or leave it blank.

With an auth key from your Tailscale admin console, the first boot logs the machine in and then deletes the key; the key is kept root-only until then and is never printed. Without a key, the first boot shows a login link on the text console (**Ctrl+Alt+F2**) and in the message after every login; open it on any device to add the machine. `sudo tailscale status` shows the state. To remove it later:

```bash
sudo s6 set disable tailscaled river-tailscale-up
sudo s6 set commit
sudo pacman -Rns tailscale
```

## Using a shared inference server

By default an installed machine runs the on-device models that come with the image. If an inference server is already running on your network, the machine can ask it instead and start no models of its own. On **Name and administrator**, fill in **Shared inference server (optional)**: the server's address (starting with `https://` and ending in `/v1`), the caller key its administrator gave you, and, only if the server's certificate is signed by your own authority, that authority's certificate. The text installer asks the same questions.

The settings and the key are stored on the installed machine readable by the system only. The connection is HTTPS with the certificate checked, and only to that one server. Leave the section empty and nothing is written.

## Installing over the local network (LAN pairing)

One machine can install another on the same network. Both start the live stick and run `sudo runink-install`, then choose a role:

| Role | Menu entry | What it does |
|---|---|---|
| The machine to be installed (target) | **Let another machine install this one** | Shows a name, a one-time pairing code valid for 15 minutes, and the fingerprint of a fresh key made for this session. |
| The machine you work at (operator) | **Install other machines on this network** | Lists the targets that announce themselves, asks you to type the target's code and shows the target's key fingerprint. |

Compare the fingerprint with the target's screen before you go on. The target's owner then answers `y` on the target to allow this one operator. The operator sees the plan, types the serial of every disk to be erased, and the install output streams to the operator's screen. The disk passphrase is asked for on the machine that is being installed. Pairing uses IPv6 link-local addresses only, so it works inside one network segment and never across routers. The live stick's firewall opens the pairing ports for this and an installed machine keeps them closed ([Firewall](../admin-guide/firewall.md#on-the-live-medium)).

## What the installer does not do yet

- **No boot on real hardware has been proven.** The installer and the installed system have been exercised in virtual machines, not shown to work on a range of real machines.
- **Secure Boot must be off to start the stick.** There is no signed boot shim, so the stick does not start with Secure Boot on. An installed system can use Secure Boot with its own keys ([Secure Boot](../admin-guide/secure-boot.md)), but that is also not proven on real hardware.
- **TPM unlock is opt-in and not proven on hardware.** It is an install step that seals the disk key to the TPM after the first boot and keeps the passphrase working as the fallback. It has not been shown to work on a real machine ([Secure Boot](../admin-guide/secure-boot.md#firmware-and-tpm-notes)).
- **UEFI only.** BIOS-only machines are not supported.
- **No signed release exists yet**, so there is nothing signed to download ([Releases and versions](releases-and-versions.md)).
- **No image built since the return to DEsk has been booted and checked by us** ([The desktop](desktop.md)).
