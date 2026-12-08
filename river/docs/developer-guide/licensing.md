---
type: Reference
title: "Runink River licensing"
description: "Which licence covers which part of Runink River: MIT for the operating system tooling and documentation, GPL-2.0-only kernel packaging, CDDL-1.0 OpenZFS as a separate module package, CC-BY-4.0 artwork and the reserved marks."
tags: [river, developer, licensing]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: developer-guide
x-runink-group: "Contributing"
x-runink-order: 7
resource: "https://docs.runink.org/river/docs/developer-guide/licensing/"
---

# Runink River licensing

Runink River's own operating-system code and documentation are under the MIT licence; two packaging trees are deliberately not MIT because of what they package. This page lists which licence covers which part, so you know what you may reuse and what stays reserved. The authoritative per-path mapping is a licence map kept with the sources and checked by a licence lint in continuous integration; where this summary and that map disagree, the map wins.

## The licence map

| What | Licence |
|---|---|
| Runink River's own userspace: the installer, the scripts and build tooling, the configuration and s6 service tree, the workflows and this documentation | MIT |
| The kernel packaging (build recipe, configuration and patches) | GPL-2.0-only |
| The OpenZFS packaging | CDDL-1.0, built as a separate, out-of-tree module package and never merged into the kernel |
| Runink River artwork files, as the licence map assigns them | CC-BY-4.0 |
| The Runink mascot, the logos, icons, splash and wallpaper rendered from it, and the Runink name | Reserved: all rights reserved as a trademark |
| Third-party files, such as the CachyOS Emerald wallpapers | Their upstream licence (GPL-3.0-only for those wallpapers) |

MIT is compatible with shipping the GPL-2.0 kernel and the CDDL-1.0 ZFS modules as separate packages in the same image. The ZFS boundary is a prebuilt module package that is never built into the kernel.

## What the open licences cover

Every file in the open-licensed tree is under an open licence, except the marks, which are reserved as a trademark and can be swapped out. Products may be built on Runink River outside the project, as a downstream distribution or an out-of-tree payload; their licences travel with them.

Some of Runink's own native components are developed separately under Runink's own licence and reach the image only as prebuilt, signed packages.

## Using the marks

The marks identify unchanged Runink River releases. A modified or community build replaces them. No licence is granted to copy, change or share the mascot or logo files, or to use the marks, except as part of unchanged Runink River releases built and published by Runink, or with Runink's written permission.

## New files

Every new file declares its licence in an SPDX header (a standard one-line licence tag), or in the licence map if it cannot carry a comment:

```sh
# SPDX-FileCopyrightText: 2026 The RIVER Authors
# SPDX-License-Identifier: MIT
```

"The RIVER Authors" are the copyright holders recorded in the git history. Contributions are made under the Developer Certificate of Origin, not a contributor licence agreement ([Contributing](contributing.md)). Who decides what, and how, is described in [Governance](governance.md).
