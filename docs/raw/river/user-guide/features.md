---
type: Guide
title: "Features"
description: "What is under the hood of Runink River, one page each. Every page says what works now and what is still coming."
tags: [river, user, overview-reference]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: river
x-runink-guide: user-guide
x-runink-group: "Overview & Reference"
x-runink-order: 30
resource: "https://docs.runink.org/river/docs/features/"
---

# Features

What is under the hood of Runink River, one page each. Every page says what works now and what
is still coming.

- **s6 init**: s6, s6-rc and s6-linux-init. Never systemd.
- **The linux-runink kernel**: zen 7.2.x stable, verified sources, a data-work profile.
- **ZFS & encryption**: Encrypted ZFS root, boot environments, shadow-grade file modes.
- **Firewall**: Default-deny nftables for IPv4 and IPv6.
- **river-sandbox**: bubblewrap confinement for code you do not trust.
- **Installer & hardware planner**: Measure, plan, confirm by serial, install.
- **Offline install guide**: river-guide: grounded answers, no network needed.

## The design rules behind them

Every change to Runink River keeps a short list of invariants, written down in
[`docs/CONTRIBUTING-DETAILS.md`](https://github.com/org-runink/river/blob/main/docs/CONTRIBUTING-DETAILS.md). Changing one needs a vote of the technical steering committee
(**Governance**). The ones a user notices:

1. **s6, never systemd.**
2. **Exactly one kernel**, `linux-runink`, with OpenZFS as a separate module package.
3. **ZFS root, encrypted.** Never a dataset with `encryption=off`.
4. **Secrets are handled like `/etc/shadow`**: 0600 files in 0700 directories, and no secret or key ever baked into an image.
5. **Untrusted code runs under `river-sandbox`.**
6. **Every upstream is pinned** by version and checksum, and by signature where the upstream signs.
