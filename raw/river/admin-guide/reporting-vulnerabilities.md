---
type: Security
title: "Report a Runink River security problem"
description: "How to report a vulnerability in Runink River privately, what to include, and the response targets for acknowledgement, assessment and fixes."
tags: [river, admin, security]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Security and Trust"
x-runink-order: 14
resource: "https://docs.runink.org/river/docs/admin-guide/reporting-vulnerabilities/"
---

# Report a Runink River security problem

Runink River is a Linux workstation operating system. This page explains how to report a vulnerability in it, what to include and how fast the project aims to respond. **Do not open a public issue, discussion or pull request for a security problem.**

## Two private channels

1. **Encrypted email** to `security@runink.org`, encrypted to the release-signing key published at `https://runink.org/.well-known/gpg-key.txt`. Check the fingerprint first: `95C0A7B97D547413E42660DDB06FE75626F15BF3`.
2. **GitHub private vulnerability reporting**: the Report a vulnerability button on the repository's Security tab. Use this if you cannot encrypt.

Until a second maintainer joins, one person handles every report.

## What to include

- the affected component (kernel or ZFS packaging, installer, firewall, `river-sandbox`, release artifacts) and the version from `/etc/runink-os-version` or the commit;
- the impact and, if you can, steps to reproduce or a proof of concept;
- whether you think it is already known or being exploited.

## What happens next

| Step | Target |
|---|---|
| Acknowledge receipt | within 3 working days |
| First assessment | within 10 working days |
| Fix, critical | within 14 days of the assessment |
| Fix, high | within 30 days of the assessment |
| Fix, medium or higher, already public | within 60 days of it becoming public |
| Fix, anything else | within 90 days of the report |

The project practises coordinated disclosure: an embargo agreed with you that never lasts longer than 90 days, credit in the advisory unless you prefer otherwise, and a CVE where warranted.

## Especially wanted

- escapes from `river-sandbox` or its deny-list (see [The river-sandbox](sandbox.md));
- ways around the default-deny firewall (see [Firewall](firewall.md));
- secrets reaching the ISO, the installed system, logs or the process list;
- supply-chain problems: an unpinned upstream, or unsigned release artifacts.

Known and documented, so no report is needed: the live USB session has a default account with autologin, so never boot it on an untrusted network; the installed system does not carry it. Vulnerabilities in upstream projects that Runink River packages unchanged go to those projects.

Only the latest release and the main development branch are supported; older releases should be reinstalled or upgraded.
