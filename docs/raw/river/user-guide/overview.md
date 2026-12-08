---
type: Guide
title: "Runink River"
description: "Runink River is a fun desktop and home to the Runink puppy. Try it straight from a USB stick, then install it if you like it. It runs on its own kernel and its own signed package r."
tags: [river, user, overview]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/river/"
---

# Runink River

*Runink River is a fun desktop and home to the Runink puppy. Try it straight from a USB stick, then install it if you like it. It runs on its own kernel and its own signed package repository.*

description only.

---

## Documentation

**Runink River is a fun desktop, and the Runink puppy lives here.** Put it on a USB
stick, start your computer from it and pick **Try or Install**. You get a full desktop
straight away: KDE Plasma, dressed in River's colours, with the puppy herding its flock across
the pasture wallpaper. Nothing is installed until you say so. Like it? Click **Install Runink River** and it
moves in for good.

Under the friendly face it is a careful system:

- **Its own kernel**, `linux-runink`, and **its own signed package repository**, `[runink]`.
- **s6** starts and looks after every service. Never systemd.
- **Your disk is encrypted** (ZFS), and **boot environments** let you roll back a bad update.
- **The firewall starts closed**, and **`river-sandbox`** keeps code you do not trust in a box.
- **The installer checks your machine first**, asks before it erases anything, and gives you
a recovery key once.

The desktop is KDE Plasma in the Runink River theme. Coming soon: **Ask Runink River**, an
assistant and voice that run on your own machine.

The name is always "Runink River" in full (a bare "River" is an unrelated Wayland
compositor). Package and command names such as `runink-*`, `river-*` and `/etc/runink`
keep their spelling.

> **Not released yet.** The first signed release is on its way. It comes out once an install,
> a reboot, a disk unlock and a desktop login all pass on real hardware. See
> [the roadmap](/river/user-guide/roadmap).

## By role

| You want to | Read |
| --- | --- |
| **Use** it: install, the desktop, everyday tasks | [Getting started](/river/user-guide/getting-started), [Using the desktop](/river/user-guide/getting-started-desktop), [Features](/river/user-guide/features), [Troubleshooting](/river/admin-guide/troubleshooting), [FAQ](/river/user-guide/faq) |
| **Administer** it: configure and operate a machine | [Configuration](/river/admin-guide/configuration) (boot environments, s6 services, updates, the package repository, keyboard and language, networking), [Firewall](/river/user-guide/features-firewall), [Hardware support](/river/user-guide/hardware), [Verify a release](/river/admin-guide/security-verify), [Kernel on Arch](/river/developer-guide/kernel-on-arch) |
| **Develop** it: build, contribute, extend | [Architecture](/river/developer-guide/architecture), [Design principles](/river/user-guide/concepts), [Build from source](/river/developer-guide/build) (including your own distribution on Runink River), [Contributing](/river/developer-guide/contributing), [Releases](/river/user-guide/releases), [Licensing](/river/developer-guide/governance), [Roadmap](/river/user-guide/roadmap) |

## Where to start

- [Getting started](/river/user-guide/getting-started): Get the image, make a USB stick, try it, install it, first boot.
- [Using the desktop](/river/user-guide/getting-started-desktop): Your programs, Wi-Fi, memory sticks, Bluetooth, printers and the battery.
- [Features](/river/user-guide/features): s6, the kernel, ZFS and encryption, the firewall, the sandbox, the installer.
- [Download & verify](/river/user-guide/getting-started-download): Get the image, check it is the real one, and the one-line install.sh.
- [Configuration](/river/admin-guide/configuration): Boot environments and rollback, s6 services, updates, keyboard and language, networking.
- [Package repository](/river/admin-guide/configuration-package-repository): The signed runink-* pacman repositories: key, mirrors, adding them to an older install.
- [Troubleshooting](/river/admin-guide/troubleshooting): Error messages, what they mean, and a rescue from the live medium.
- [Hardware support](/river/user-guide/hardware): Minimums, which disks are used, graphics and firmware.
- [Architecture](/river/developer-guide/architecture): The image's layers, the boot chain and the s6 service graph.
- [Build from source](/river/developer-guide/build): Build and test the ISO yourself.
- [Kernel on Arch (AUR)](/river/developer-guide/kernel-on-arch): Run linux-runink on an existing Arch Linux system.
- [Security](/river/admin-guide/security): Report a vulnerability, verify a release, Secure Boot with your own keys.
- [Contributing](/river/developer-guide/contributing): DCO sign-off, the invariants, your first change.
- [Governance & community](/river/developer-guide/contributing-governance): How decisions are made, becoming a maintainer, where to talk.
- [FAQ](/river/user-guide/faq): Why s6, why not systemd, is it Arch, and more.
- [Roadmap](/river/user-guide/roadmap): What is done, what is planned, what is out of scope.

## Scope of the project

Runink River ships the operating system, its packaging and its installer. Applications and
platforms are not part of it: a downstream distribution can build on Runink River, and does
so outside this repository. The source, including every document these pages summarise, is
at [github.com/org-runink/river](https://github.com/org-runink/river).
