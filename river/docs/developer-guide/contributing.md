---
type: Guide
title: "Contributing to Runink River"
description: "How to propose a change to Runink River: the rules every change keeps, the Developer Certificate of Origin sign-off on every commit, licence headers on new files, the checks to run and the test expected with each behaviour change."
tags: [river, developer, contributing]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Contributing"
x-runink-order: 4
resource: "https://docs.runink.org/river/developer-guide/contributing/"
---

# Contributing to Runink River


> **The source tree of River's native components is private**, so there is no public place to send a change to it. Contributions to the open parts (Barn, Runi and, once published, the Runink River ISO sources) follow the rules of that repository. The rest of this page describes the intended rules ([Licensing](licensing.md), [Governance](governance.md)).

Runink River is a developer workstation operating system built on s6, a small init and service supervisor. This page tells you how to propose a change: what to read first, how to sign off your commits, how new files declare their licence and which checks to run. Contributions of every kind are welcome (issues, reviews, documentation, testing on real hardware, code), and everyone taking part follows the project's Code of Conduct, the Contributor Covenant 2.1. Only the project's maintainers can merge ([Governance](governance.md)).

Security problems are never reported in a public issue or pull request: use [Reporting a vulnerability](../admin-guide/reporting-vulnerabilities.md).

## Before you start

- **Know the invariants.** A change that breaks one is closed, however good the code, and changing one needs a vote of the technical steering committee ([Governance](governance.md)). They are, in short:
  1. s6 is the only init: no systemd units and no `systemctl`.
  2. Exactly one kernel, `linux-runink`, with OpenZFS as a separate out-of-tree module package.
  3. The root file system is encrypted ZFS, and a key is never written to a file.
  4. Secrets are handled like `/etc/shadow`: mode 0600 in 0700 directories, owned by their one reader, re-checked at every boot. No secret or key is baked into an image; the only models on the image are the open-licence guide, safety and voice models, pinned by checksum.
  5. Every package comes from the pinned, signed `runink-*` repositories. There is no app store, no Flatpak, no container runtime in the base image and no telemetry.
  6. The package manifest is an allow-list curated package by package, never by group.
  7. The firewall is default-deny from first boot.
  8. Untrusted code runs under `river-sandbox`, and its deny-list is never widened.
  9. Every upstream is pinned by version and checksum, and by signature where the upstream signs.

  [Design principles](design-principles.md) explains what each one means on a running machine.
- **Open an issue first** for anything larger than a bug fix, so the design is agreed before you spend time on it.
- **Keep each pull request to one topic.**
- **The project ships the operating system, its packaging and its installer.** It holds no application code. Applications built on Runink River live outside it as optional downstream payloads, and the public image carries none.

## Sign off every commit

Runink River uses the Developer Certificate of Origin 1.1 (DCO) instead of a contributor licence agreement. Signing off a commit certifies that you wrote the change, or otherwise have the right to submit it under the project's licence, and that you understand the contribution and your sign-off are public and kept. Add a `Signed-off-by` line with your real name and a reachable e-mail address; `git commit -s` does it for you:

```bash
git commit -s        # adds: Signed-off-by: Your Name <you@example.org>
```

A check on every pull request fails if any commit lacks the sign-off. To fix a branch:

```bash
git rebase --signoff origin/main
git push --force-with-lease
```

Your sign-off covers the whole change, whatever tools you used to write it, so review every line as if you had typed it.

## Licence headers on new files

Every file declares its licence in an SPDX header (a standard one-line licence tag). The header to use, and which licence covers which part, are on [Licensing](licensing.md#new-files).

## Checks to run

Before opening a pull request, run the project's lint pass (`make lint`), which checks shell scripts, the package manifest and its closure, and pins. The image itself is built with `make iso` and booted in a virtual machine with `make vmtest`, which installs to a virtual ZFS disk and runs assertions; these need a container runtime, KVM and a lot of disk space. [Build from source](build-from-source.md) covers building.

Every behaviour change comes with a check that fails without it: a unit test, a lint rule, an assertion run on a booted system, or a virtual machine test. Say in the pull request how you tested. New GitHub Actions steps are pinned by full commit SHA.

Native components are written in Rust, and the build is offline from vendored sources. There is no scripting-runtime dependency anywhere in the build path or the image.
