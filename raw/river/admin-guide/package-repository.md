---
type: Reference
title: "The runink-* package repositories"
description: "The signed pacman repositories a Runink River machine uses, what each carries, the signature policy and the release key that pacman trusts."
tags: [river, admin, package-repository]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 6
resource: "https://docs.runink.org/river/admin-guide/package-repository/"
---

# The runink-* package repositories

A Runink River machine installs and updates every package from its own signed pacman repositories and uses no others. They carry the packages the project builds (the kernel, OpenZFS, the installer, the s6 layer and its own tools) and, unchanged, the Arch Linux packages the image needs, copied from one pinned Arch Linux Archive snapshot after their Arch signature was checked and signed again with the project's release key. This page lists the repositories, the signature policy and how to check the key.

## The repositories

| Repository | What it carries |
|---|---|
| `[runink-base]` | the kernel and OpenZFS, the s6 layer, the installer and Runink River's own tools |
| `[runink-core]` | the rest of the base system (browser, media, fonts, tools) |
| `[runink-desktop]` | the desktop and its applications |
| `[runink-river]` | what you may install after the image, such as the kernel headers and build tools; not needed to boot or install |
| `[runink-dev]` | the packages of the workstation's developer layer that Runink River builds itself |
| `[runink-workstation]` | the rest of the developer layer (developer and administrator tools, KDE applications, Tailscale) |

The image's `/etc/pacman.conf` lists these six and nothing else; each has a mirror list at `/etc/pacman.d/mirrorlist-<name>`. pacman tries the `Server` lines of a mirror list in order and moves to the next on any failure, so a machine keeps updating while one host is unreachable.

> **Publication.** Repositories are published with signed releases. Until the first signed release exists, a machine installed from an unreleased image may find the databases missing and `pacman -Syu` can fail. See [Updates](updates.md).

The on-device models are never repository packages: they ship on the image, in `river-guide-model` (and `river-model-general` on an image that carries the large general model), pinned by checksum and fetched at build time from Runink's own weights store.

## The signature policy

Each repository stanza sets `SigLevel = Required DatabaseRequired`, so pacman refuses a package or a database that lacks a valid signature from a trusted key. The only key trusted for them is the release key with fingerprint `95C0A7B97D547413E42660DDB06FE75626F15BF3`, the same key that signs release checksums ([Release signing](release-signing.md)). A tampered or unsigned file fails the update; nothing falls back to trusting it.

The image ships the public key at `/usr/share/pacman/keyrings/runink.gpg` and a trust file `/usr/share/pacman/keyrings/runink-trusted`, and the installer runs `pacman-key --populate runink` for the new system. To see the key in pacman's keyring:

```bash
pacman-key --list-keys 95C0A7B97D547413E42660DDB06FE75626F15BF3
```

## Mirror order matters for names

A package name is installed from the first repository that has it. The project's rebuilds of some Arch packages (versions built without their systemd dependency, such as the init-related tools) keep their Arch names and win because the Runink repositories are listed first.
