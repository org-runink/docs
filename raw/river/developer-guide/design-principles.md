---
type: Concepts
title: "Runink River design principles"
description: "The invariants every change to Runink River must keep, what each means on your machine, and how it is checked."
tags: [river, developer, design-principles]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 2
resource: "https://docs.runink.org/river/developer-guide/design-principles/"
---

# Runink River design principles

Runink River is a Linux workstation operating system. Its maintainers keep a short list of firm rules, called invariants, that every change must respect whoever writes it. Most are checked automatically by lints (static checks that run in CI) or by installer behavior, so a change that breaks one fails instead of relying on review alone. This page lists them and what each means for the person using or building the system.

| Invariant | What it means on your machine | How it is enforced |
|---|---|---|
| s6, never systemd | No `.service` units and no `systemctl`. Services are s6-rc oneshots and longruns. See [Services and s6](../admin-guide/services-s6.md). | systemd packages are on the closure ban list |
| Exactly one kernel, `linux-runink` | One pinned kernel; the stock `linux` package is forbidden. OpenZFS is a separate module package. See [The kernel](../admin-guide/kernel.md). | the closure ban list and the kernel build |
| ZFS root, encrypted | Every dataset inherits aes-256-gcm encryption from one encryption root; the key is a passphrase you choose; nothing is generated for you and nothing escrows it. The EFI partition at `/boot` is the only unencrypted filesystem. See [ZFS and encryption](../admin-guide/zfs-encryption.md). | the installer's disk step |
| Secrets handled like `/etc/shadow` | Secret files are mode 0600 in 0700 directories, owned by their one reader, and re-checked at every boot. No secret or key is baked into an image. | the `river-perms` service and the release gate's secret scan |
| Pinned, signed software supply | Software comes from pinned repositories and the signed `[runink]` repository. There is no app store, Flatpak or container runtime in the base image, and no telemetry. | the explicit and closure ban lists |
| The package manifest is an allow-list | Packages are listed one by one, never by group. | the profile-manifest and closure lints |
| Default-deny firewall from first boot | Inbound traffic is dropped unless it is on a short list or a port you opened. SSH stays closed until you open it. See [Firewall](../admin-guide/firewall.md). | `runink-fw`, started before network services |
| Untrusted code runs under `river-sandbox` | Code you do not trust gets no network unless asked, no capabilities and no view of the machine's secrets. See [The river-sandbox](../admin-guide/sandbox.md). | the sandbox tool |
| Pin every upstream | The mirror snapshot, kernel, OpenZFS and build inputs are fixed by version and checksum, and by upstream signature where one exists. | the package build files and the pinned mirror list |

## Known gaps

- Secure Boot is an install-time choice; without it the firmware does not verify the boot chain. See [Secure Boot](../admin-guide/secure-boot.md).
- The pool passphrase is typed at every boot; there is no TPM unlock.
- The live USB session has a default account with autologin; the installed system does not.
- Unprivileged user namespaces stay enabled because `river-sandbox` needs them.
- The ISO is not reproducible bit for bit yet.

## Scope

Runink River is the operating system, its packaging and its installer. It contains no application code. See [Build from source](build-from-source.md) for how images are produced and [Governance](governance.md) for how an invariant is changed.
