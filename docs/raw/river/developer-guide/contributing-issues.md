---
type: Guide
title: "Bug reports & feature requests"
description: "How to report a Runink River bug that can be acted on, how to propose a feature, and what will be declined because it breaks an invariant."
tags: [river, developer, contributing-governance]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Contributing & Governance"
x-runink-order: 10
resource: "https://docs.runink.org/river/docs/contributing-issues/"
---

# Bug reports & feature requests

*How to report a Runink River bug that can be acted on, how to propose a feature, and what will be declined because it breaks an invariant.*

Found a bug, or have an idea? Thank you! Runink River keeps bugs and feature requests in
[GitHub issues](https://github.com/org-runink/river/issues). When you open one you can pick
a template: **Bug Report** or **Feature Request**.

> **Warning:** **Security problems never go in an issue.** Report them privately, as described in
> **Report a vulnerability**.

## Report a bug

[Open a bug report](https://github.com/org-runink/river/issues/new?template=bug_report.md).
A report that can be acted on has:

- **the version**, from `cat /etc/runink-os-version` on the machine (or the commit, for a build from source);
- **the hardware**: CPU, RAM, disk type (NVMe, SATA SSD, hard disk) and the number of disks;
- **what you did, what you expected and what happened**, step by step;
- **the messages**, copied as text rather than photographed where you can.

Useful output, depending on the problem:

| Problem | Collect |  |
| --- | --- | --- |
| The installer refused the machine or a disk | `river-hwprobe --json` and the plan (`river-plan --probe probe.json --no-models --profile workstation`) from the live session |  |
| An install step failed | the failing step's name and its output: **Show details** in the graphical installer, or the terminal output of `sudo runink-install` |  |
| The machine does not boot | the last lines on the console, and whether the passphrase prompt appeared |  |
| A service is down | `s6-rc -a list`, and `s6-svstat /run/service/<service>` for a longrun |  |
| Networking | `river-netsetup --check` (live medium) or `nmcli device status` |  |
| The firewall | `sudo runink-fw list` and `sudo dmesg \ | grep runink-fw` |
| Disks, ZFS | `zpool status`, `zfs list`, `zfs get -r encryption,keystatus <pool>` |  |

Runink River uses s6, not systemd: there is no `journalctl` and no `systemctl status`.

**Remove private data before you paste.** Hostnames, IP and MAC addresses, disk serial
numbers, user names and SSH keys all appear in the output above. Never paste the recovery key
or a passphrase.

Before you open a new issue, search the [open issues](https://github.com/org-runink/river/issues)
and the **troubleshooting page**.

## Propose a feature

[Open a feature request](https://github.com/org-runink/river/issues/new?template=feature_request.md).
The template asks for a summary, the motivation, a proposed solution, the alternatives you
considered and the **architectural impact**: which part of the system it touches and whether
it affects an invariant. For anything larger than a bug fix, agree on the design in the issue
before you write code ([`CONTRIBUTING.md`](https://github.com/org-runink/river/blob/main/CONTRIBUTING.md)).

## What will be declined

Requests that break one of the project's invariants ([`docs/CONTRIBUTING-DETAILS.md`](https://github.com/org-runink/river/blob/main/docs/CONTRIBUTING-DETAILS.md)) are closed
with an explanation, however well they are made. Changing an invariant needs a two-thirds
vote of the technical steering committee
(**Governance**), not a normal pull request.
Among them:

- systemd, a second init system, or software that works only under systemd;
- a second kernel, or ZFS built into the kernel;
- an unencrypted dataset, or a key written to a file;
- an app store, Flatpak or a container runtime in the base image;
- telemetry, phone-home behaviour or a third-party hosted service;
- application logic, or a specific downstream product, in this repository.

Software that ships only systemd units is not automatically out: it needs an s6 service
definition instead (**s6 services**).

## After you open an issue

A maintainer triages it: asks for missing information, confirms it, or explains why it will
not be changed. Once it is confirmed, anyone may send a fix: see
**Contributing** for the DCO sign-off and the checks to
run. Changes users notice are recorded in [`CHANGELOG.md`](https://github.com/org-runink/river/blob/main/CHANGELOG.md).
