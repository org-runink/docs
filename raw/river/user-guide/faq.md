---
type: Guide
title: "Runink River frequently asked questions"
description: "Short answers about what Runink River is, whether you can download it yet, which hardware it needs, how its disk encryption and s6 init behave, and what to do after an install."
tags: [river, user, faq]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Help"
x-runink-order: 10
resource: "https://docs.runink.org/river/user-guide/faq/"
---

# Runink River frequently asked questions

Runink River is a Linux workstation operating system: you start it from a USB stick, try the desktop, and install it onto your disk. It uses its own kernel and its own signed package repositories, starts services with s6 (a small init and service supervisor) instead of systemd, and keeps the disk encrypted with ZFS (a file system with built-in encryption). The answers below are short; each links to the page with the detail.

## About Runink River

### Is there a release I can download?

Not a signed one yet. The release-signing key exists and its fingerprint is published, but the first signed release has not been cut. Until then, unsigned development builds are sometimes posted for people who want to try the system and report what they find. [Download and verify](download-and-verify.md) says how to check what you downloaded, and [Releases and versions](releases-and-versions.md) explains how releases will be named and signed.

### Which desktop do I get?

The desktop is DEsk, a light desktop on Wayland (the modern Linux display protocol), in Runink River's colours. River tried KDE Plasma for a short while in December 2026 and went back to DEsk on 2026-12-20; no image built since then has been booted and checked by us. Several KDE applications, such as Konsole and Dolphin, are on the image and run on DEsk. There is no X11 server and no X session, so programs that can only draw through X will not run. The login screen is greetd, a minimal login manager, running a greeter in a kiosk compositor. [The desktop](desktop.md) lists what is included.

### Is there an assistant?

Yes, on the live medium and on the installed machine, and it works offline. On the live medium it answers questions about the install from the guide, with citations ([The offline install guide assistant](install-guide-assistant.md)). On the desktop, the chat window can also take dictation, read its answers aloud and read the text in a screenshot ([Voice, dictation and reading screenshots](voice-and-dictation.md)); voice has not yet been shown to work end to end. Every model runs on your own computer, comes with the image and was fetched at build time from Runink's own weights store. If an inference server is already running on your network, the installer can point the machine at it instead. How fast the assistant answers on a computer with no GPU has not been measured on real hardware.

### Why always the full name, "Runink River"?

A bare "River" is already the name of an unrelated Wayland compositor. Package and command names such as `runink-*` and `river-*` are identifiers and keep their spelling.

### Why s6, and why not systemd?

s6 is small enough to read and review: a service is a directory with a short `run` or `up` script and its dependencies. Runink River keeps one init design on purpose, so there are no systemd unit files and no `systemctl`. Software that ships only systemd units needs an s6 service definition instead; [Services (s6)](../admin-guide/services-s6.md) shows how.

### Is Runink River an official Arch Linux distribution?

No. Arch Linux does not make, review or endorse Runink River. At build time the project takes Arch Linux packages from one pinned archive snapshot, checks them, and republishes them in its own signed repositories alongside its own packages. Packages use the pacman format. [The runink package repositories](../admin-guide/package-repository.md) describes them.

### Is there telemetry?

Runink River does not include telemetry components, and the Firefox policy shipped on the image turns Firefox telemetry off.

### What is the licence?

The sources the ISO is built from, and the open-source parts of Barn and Runi, are Apache-2.0, copyright Daniel Paes. The source tree of River's native components is private, and only the ISO is downloadable. [Licensing](../developer-guide/licensing.md) lists which licence covers which part.

## Installing

### Will it run on my computer?

The installer measures the machine and refuses below these minimums for the workstation: UEFI firmware, a 64-bit x86 CPU with the x86-64-v3 instruction level (AVX2, FMA, F16C, BMI2: Intel Haswell or AMD Excavator and newer), 2 physical cores, 8 GB of installed RAM, and one internal disk of 64 GiB or more. [Hardware support](hardware-support.md) has the full list. The on-device assistant needs 16 GB of RAM installed (the kernel reports about 14 GiB); on such a machine it uses the image's fast model. A large general model, in a package of its own, is used only from about 48 GB of RAM. Below that the model service does not start, and the install guide falls back to quoting the matching guide sections.

### The installer says my computer is not supported.

The message names the minimum that was missed. On a virtual machine or test rig, the graphical installer's **Try anyway (lab)** option waives the minimums for test machines only; things may not work.

### Can I dual boot?

Not on the same disk. Runink River uses whole disks and erases every disk you confirm. A disk you do not confirm is left alone, so another system on its own disk stays put. You choose which to start from your firmware's boot menu.

### My USB stick does not boot.

Pick the stick's UEFI entry in the boot menu, write the image to the whole device (`/dev/sdX`, not a partition such as `/dev/sdX1`), and check the image against its checksum first. If it still does not start, try turning Secure Boot off in the firmware. [Troubleshooting](troubleshooting.md) covers the stick in detail.

## After the install

### I forgot my disk passphrase.

There is no back door. The data is encrypted and nobody can reset the passphrase for you. You chose it in the installer (at least 12 characters), and it is the only way to unlock the disk. There is no recovery key and no escrow: lose it and the data is gone. Details: [ZFS and disk encryption](../admin-guide/zfs-encryption.md#the-key).

### Why does it ask for a passphrase at every boot?

The key is never stored on the machine, so the system asks for it each time it starts. To change the passphrase later, run `sudo zfs change-key zriver`; it replaces the old one. [ZFS and encryption](../admin-guide/zfs-encryption.md) explains the setup.

### An update broke something.

Roll back to the boot environment (a bootable snapshot of the system) you saved before the update. [Boot environments and rollback](../admin-guide/boot-environments.md) shows how. If the old kernel still boots after an update, see [Troubleshooting](troubleshooting.md#after-an-update).

### Where is `curl`?

The installer removes the `curl` and `wget` programs from the installed system but leaves their libraries, which NetworkManager needs. `git`, `pacman` and Firefox work as usual.

### Where are the logs? There is no `journalctl`.

There is no systemd journal. s6 sends service output to its catch-all logger, the kernel log is read with `sudo dmesg` (the firewall logs dropped packets there), and Runink River's own tools name their log files, for example `/var/log/river-perms.log`. [Services (s6)](../admin-guide/services-s6.md) covers logs.

### How do I let SSH in?

`sshd` runs, but the firewall keeps port 22 closed until you add the line `tcp 22` to `/etc/runink/fw-open` and run `sudo runink-fw apply`. See [Firewall](../admin-guide/firewall.md).

### Where do I report a bug?

See [Reporting bugs and requesting features](../developer-guide/reporting-issues.md). Security problems go through the private process in [Reporting a vulnerability](../admin-guide/reporting-vulnerabilities.md), never a public issue.
