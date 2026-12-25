---
type: Reference
title: "Runink River licensing"
description: "Which licence covers which part of Runink River: Apache-2.0 for the open-source parts Runink writes, GPL-2.0-only kernel packaging, CDDL-1.0 OpenZFS as a separate module package, third-party licences and the reserved marks."
tags: [river, developer, licensing]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Contributing"
x-runink-order: 7
resource: "https://docs.runink.org/river/developer-guide/licensing/"
---

# Runink River licensing

Runink River is a name, not an abbreviation. The sources the Runink River ISO is built from, and the open-source parts of Barn and Runi, are licensed under the **Apache-2.0** licence, copyright Daniel Paes. The source tree of River's native components is private: the ISO is the only part of Runink River you can download. Two packaging trees are deliberately not Apache-2.0 because of what they package. This page lists which licence covers which part, so you know what you may reuse and what stays reserved. The authoritative per-path mapping is a licence map kept with the sources; where this summary and that map disagree, the map wins.

## The licence map

| What | Licence |
|---|---|
| The sources the ISO is built from that Runink writes: the installer, the scripts and build tooling, the configuration and s6 service tree, and the documentation | Apache-2.0, copyright Daniel Paes |
| The open-source parts of Barn and Runi | Apache-2.0, copyright Daniel Paes |
| The kernel packaging (build recipe, configuration and patches) | GPL-2.0-only |
| The OpenZFS packaging | CDDL-1.0, built as a separate, out-of-tree module package and never merged into the kernel |
| Runink River artwork files, as the licence map assigns them | CC-BY-4.0 |
| The Runink mascot, the logos, icons, splash and wallpaper rendered from it, and the Runink name | Reserved: all rights reserved as a trademark |
| Third-party files, such as the CachyOS Emerald wallpapers | Their upstream licence (GPL-3.0-only for those wallpapers) |

Apache-2.0 code, the GPL-2.0 kernel and the CDDL-1.0 ZFS modules are shipped as separate packages in the same image, not combined into one program. The ZFS boundary is a prebuilt module package that is never built into the kernel.

## What the open licences cover

Every file in the open-licensed tree is under an open licence, except the marks, which are reserved as a trademark and can be swapped out. Products may be built on Runink River outside the project, as a downstream distribution or an out-of-tree payload; their licences travel with them.

Some of Runink's own native components are developed separately and reach the image only as prebuilt, signed packages. Their licence is stated with the package.

## Third-party software and obligations

The ISO also carries software from other projects (the Linux kernel, OpenZFS, Arch Linux packages, firmware blobs, Firefox and others) under their own licences. Each package's licence text is installed under `/usr/share/licenses`. A single third-party manifest for the whole ISO, and a written source offer for the GPL components, are not published yet. Until they are, ask through [Reporting issues](reporting-issues.md) for the source of any GPL-licensed component.


## Using the marks

The marks identify unchanged Runink River releases. A modified or community build replaces them. No licence is granted to copy, change or share the mascot or logo files, or to use the marks, except as part of unchanged Runink River releases built and published by Runink, or with Runink's written permission.

## New files

Every new file declares its licence in an SPDX header (a standard one-line licence tag), or in the licence map if it cannot carry a comment:

```sh
# SPDX-FileCopyrightText: 2026 Daniel Paes
# SPDX-License-Identifier: Apache-2.0
```

Contributions are made under the Developer Certificate of Origin, not a contributor licence agreement ([Contributing](contributing.md)). Who decides what, and how, is described in [Governance](governance.md).
