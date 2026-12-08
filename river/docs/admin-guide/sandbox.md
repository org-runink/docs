---
type: Guide
title: "Running untrusted code with river-sandbox"
description: "river-sandbox runs a command confined by bubblewrap: no network unless asked, no capabilities, an empty home, and the machine's secrets never reachable."
tags: [river, admin, sandbox]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Platform"
x-runink-order: 8
resource: "https://docs.runink.org/river/docs/admin-guide/sandbox/"
---

# Running untrusted code with river-sandbox

`river-sandbox` runs a command inside a confined room of its own, built with **bubblewrap** (`bwrap`, a tool that uses Linux namespaces to isolate a process). Use it for code you did not write and do not fully trust: a build script from a pull request, code a language model wrote, a dependency's install hook. Your secrets stay out of reach.

## Usage

```bash
river-sandbox [--net] [--rw DIR]... -- cmd [args...]
```

- `--rw DIR` binds `DIR` read-write at the same path; repeat it for more directories. Symbolic links are resolved first, so a link cannot smuggle a protected tree past the checks.
- `--net` keeps the network. **Without it there is no network at all.**

```bash
cd ~/src/some-project
river-sandbox --rw "$PWD" -- make test               # run its tests, no network
river-sandbox --net --rw "$PWD" -- make fetch        # a step that needs the network
```

A good pattern is two steps: fetch with `--net` first, then build and test without it, so the code under test cannot reach the network.

Inside, `HOME` is a fresh empty directory (`/home/sandbox`), so your shell configuration, credentials and caches are not there unless you bind them. Bind a project directory, never your whole home: whatever you bind, the confined code can read and change.

## What the command gets

- Every namespace unshared (user, IPC, PID, network, UTS, cgroup), the hostname `river-sandbox`, **no capabilities** and **no nested user namespaces**.
- It dies with its parent and runs in a new session, so it cannot type into your terminal.
- A minimal environment (`PATH`, `HOME`, `LANG`, `TMPDIR`).
- `/usr` read-only, a fresh `/tmp` and `HOME`, a new `/proc` and a minimal `/dev`.
- A read-only allow-list of `/etc` (user and group files, name-service and resolver settings, certificates and the like). Nothing else under `/etc` is visible: no `shadow`, no `sudoers`, no SSH host keys.

## What it never gets

These are never reachable from inside, even with `--rw`: a `--rw` that is inside, equal to or above one of them is refused rather than trimmed, with exit status 2 and nothing run.

- `/etc/runink`, the machine's configuration and secrets;
- `/root`;
- the administrator account's `~/.ssh` and other secret directories.

```text
$ river-sandbox --rw /etc -- ls /etc
river-sandbox: --rw /etc: overlaps protected /etc/runink
```

## What it is not

`river-sandbox` confines a process; it is not a virtual machine. The kernel is shared, and unprivileged user namespaces stay enabled on the host because bubblewrap needs them, which widens the kernel's attack surface for local users. For code you consider hostile, use a virtual machine. If you find a way out, report it privately ([Reporting vulnerabilities](reporting-vulnerabilities.md)).
