---
type: Architecture
title: "Runink River image architecture and boot chain"
description: "How a Runink River machine is put together: the two image layers, how an installed machine boots from GRUB to the login screen, and the s6 services involved."
tags: [river, developer, architecture]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 1
resource: "https://docs.runink.org/river/developer-guide/architecture/"
---

# Runink River image architecture and boot chain

Runink River is a Linux workstation operating system. It is delivered as one installer ISO that holds the whole system, so an install needs no network. This page describes the image's layers, how an installed machine starts, and the services that make up its init system. It describes the workstation image only.

## Building blocks

| Part | What it is |
|---|---|
| Kernel | `linux-runink`, a single kernel built from the zen kernel's stable series; the only kernel on the image. See [The kernel](../admin-guide/kernel.md). |
| Root filesystem | OpenZFS with native encryption, built as a separate kernel-module package so it is never merged into the kernel. See [ZFS and encryption](../admin-guide/zfs-encryption.md). |
| Init | s6, s6-rc and s6-linux-init (a small supervision suite) instead of systemd. See [Services and s6](../admin-guide/services-s6.md). |
| Desktop | DEsk, Wayland only and built without Xwayland, in Runink River's palette, with greetd and gtkgreet (run inside the cage kiosk compositor) as the login screen, elogind for the session, PipeWire for sound and NetworkManager for networking. See [Using the desktop](../user-guide/desktop.md). |
| Installer | a graphical installer, a text installer and a numbered series of install steps, with a hardware probe and planner. See [Install](../user-guide/install.md). |
| Host policy | the `runink-fw` firewall, `river-perms` (secret-file permissions), `river-sandbox` for untrusted code, and sysctl and zram tuning. See [Firewall](../admin-guide/firewall.md) and [The river-sandbox](../admin-guide/sandbox.md). |
| Self-care | `river-doctor`, the self-healing doctor, and `river-janitor`, the housekeeping program. See [The self-healing doctor](../admin-guide/self-healing-doctor.md) and [The janitor](../admin-guide/janitor.md). |
| On-device models | `llama-server` (ggml) and whisper.cpp's `whisper-server`, the only model runtimes on the image, serving the small models of `river-guide-model` (assistant, guard, embedding, reranker, screenshot reader, speech to text, text to speech); the large general model is a separate package. Every model is pinned in a lock, fetched at build time from Runink's own weights store, and re-checked before each start. A machine can use a shared inference server instead. See [The offline install guide assistant](../user-guide/install-guide-assistant.md) and [Voice, dictation and reading screenshots](../user-guide/voice-and-dictation.md). |

Most other software on the image is an Arch Linux package taken from one pinned archive snapshot at build time, verified, and republished unchanged into Runink River's own signed `[runink]` repository. That repository is the only one an installed machine uses: see [The runink package repositories](../admin-guide/package-repository.md).

## Two image layers

The ISO holds two compressed filesystem layers:

- **rootfs** is the finished system: every package the installed machine has, plus the profile's overlay files. An installed machine is a copy of it.
- **livefs** exists only on the live USB session. It adds the live user's session, a passwordless `sudo`, the live hostname and the graphical installer's service.

The installer downloads and resolves no packages. One step copies the running live system onto the new ZFS boot environment with `rsync`, then removes what belongs only to the live medium (the live login session, autologin, the live `sudo` rule, the installer itself, the machine-id and the SSH host keys).

The package set is an allow-list: a manifest curated package by package, never by group. Lint checks that every installed package is on it and that the whole dependency closure avoids a forbidden list, which includes systemd, `linux` (the stock kernel), X servers and Xwayland, Flatpak and its store front-ends, and the display managers SDDM and Plasma's. The manifest also forbids container runtimes (podman, docker) as explicit entries. See [Design principles](design-principles.md).

## From power-on to the login screen

1. **Firmware and GRUB.** UEFI firmware loads GRUB from the EFI system partition. That partition is mounted at `/boot` and holds the kernel, the initramfs and `grub.cfg`, because GRUB cannot read a natively encrypted ZFS pool.
2. **Initramfs.** The kernel command line names the root dataset (`root=ZFS=<pool>/ROOT/<boot environment>`). The initramfs is built with the hooks `base udev autodetect microcode modconf kms plymouth keyboard keymap block zfs filesystems`. The `zfs` hook imports the pool, asks on the console for the pool passphrase and mounts the boot environment at `/`; the Plymouth splash covers the wait.
3. **s6-linux-init and s6-rc.** `s6-linux-init` becomes process 1 and starts supervision; `s6-rc` brings up the compiled service bundle in dependency order.
4. **Services.** The project's own services include `runink-fw` (loads the default-deny firewall), `zfs-mount` (mounts the pool's remaining datasets such as `/home`), `river-perms` (re-asserts secret-file modes), `river-acl`, `NetworkManager`, `sshd` (still blocked by the firewall until you open port 22), `plymouth-quit` and `greetd`. Network and SSH services depend on the firewall, so they never run before it.
5. **Login.** greetd shows the login screen and opens the session through PAM with elogind (the standalone login and seat manager). Per-user PipeWire and WirePlumber run as that user's s6 services.

## Components written in Rust

Image components written in Rust include the installer's backend and first-boot logic, the hardware probe and planner, the Secure Boot tool (see [Secure Boot](../admin-guide/secure-boot.md)), the on-device assistant, the install-guide agent, the network tools and `river-acl`.

## Not available today

The kernel is not booted as a signed unified image. Two tools are in the image and tested but not proven on a real machine: the TPM unlock tool (`river-tpm`), an opt-in install step that passes 18 of 18 steps in a virtual machine with a software TPM and has not met a real TPM, and `river-upgrade`, which installs a release into a new ZFS boot environment, boots it once and keeps it only when the machine comes up healthy (its check runs at every boot). In a test virtual machine a failed upgrade cleans up after itself; a finished upgrade followed by a restart is not shown yet. The boot-environment command `river-be` and its pre-update hook are in the image (see [Boot environments and rollback](../admin-guide/boot-environments.md)).
