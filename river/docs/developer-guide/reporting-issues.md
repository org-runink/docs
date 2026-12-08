---
type: Guide
title: "Reporting bugs and requesting features"
description: "How to report a Runink River bug that can be acted on, what to collect for each kind of problem, how to propose a feature, and which requests are declined because they break an invariant."
tags: [river, developer, issues]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Contributing"
x-runink-order: 5
resource: "https://docs.runink.org/river/docs/developer-guide/reporting-issues/"
---

# Reporting bugs and requesting features

Runink River keeps bugs and feature requests in GitHub issues, and an issue template (Bug Report or Feature Request) asks for the details a maintainer needs. This page says what a useful report contains, what to collect for each kind of problem, and which requests are declined.

**Security problems never go in an issue.** Report them privately as described in [Reporting a vulnerability](../admin-guide/reporting-vulnerabilities.md).

## Report a bug

A report that can be acted on has:

- **the version**, from `cat /etc/runink-os-version` on the machine (or the commit, for a build from source);
- **the hardware**: CPU, RAM, disk type (NVMe, SATA SSD, hard disk) and the number of disks;
- **what you did, what you expected and what happened**, step by step;
- **the messages**, copied as text rather than photographed where you can.

Useful output, depending on the problem:

| Problem | Collect |
|---|---|
| The installer refused the machine or a disk | The hardware probe and the plan from the live session: `river-hwprobe --json` prints the plan as JSON (`river-plan` is the matching planner; its `--probe`, `--no-models` and `--profile workstation` options resolve a saved probe). |
| An install step failed | The failing step's name and output: **Show details** in the graphical installer, or the terminal output of the text installer. |
| The machine does not boot | The last lines on the console, and whether the passphrase prompt appeared. |
| A service is down | `s6-rc -a list`, and `s6-svstat /run/service/<service>` for a long-running service. |
| Networking | `nmcli device status`. |
| The firewall | `sudo runink-fw list` and `sudo dmesg \| grep runink-fw`. |
| Disks and ZFS | `zpool status`, `zfs list`, `zfs get -r encryption,keystatus <pool>`. |

Runink River uses s6, not systemd, so there is no `journalctl` and no `systemctl status`. If the live medium showed its hardware summary screen, attach the saved report described in [Troubleshooting](../user-guide/troubleshooting.md#the-usb-stick).

**Remove private data before you paste.** Hostnames, IP and MAC addresses, disk serial numbers, user names and SSH keys all appear in the output above. Never paste a passphrase or a recovery key.

Search the open issues and [Troubleshooting](../user-guide/troubleshooting.md) before you open a new one.

## Propose a feature

The Feature Request template asks for a summary, the motivation, a proposed solution, the alternatives you considered and the architectural impact: which part of the system it touches and whether it affects an invariant. For anything larger than a bug fix, agree on the design in the issue before you write code ([Contributing](contributing.md)).

## What will be declined

A request that breaks one of the project's invariants is closed with an explanation, however well it is made. Changing an invariant needs a two-thirds vote of the technical steering committee ([Governance](governance.md)), not an ordinary pull request. Among the requests that break one:

- systemd, a second init system, or software that works only under systemd;
- a second kernel, or ZFS built into the kernel;
- an unencrypted dataset, or a key written to a file;
- an app store, Flatpak or a container runtime in the base image;
- telemetry or a phone-home behaviour;
- application logic, or a specific downstream product, in the project.

Software that ships only systemd units is not automatically out: it needs an s6 service definition instead ([Services (s6)](../admin-guide/services-s6.md)).

## After you open an issue

A maintainer triages it: asks for missing information, confirms it, or explains why it will not be changed. Once it is confirmed, anyone may send a fix; [Contributing](contributing.md) covers the sign-off and the checks. Changes users notice are recorded in the project's changelog.
