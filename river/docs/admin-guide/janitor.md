---
type: Guide
title: "The janitor: housekeeping that deletes only what it can prove is unused"
description: "What river-janitor tidies on an installed Runink River machine, when it runs, the rules it never breaks, and the settings in /etc/river/janitor.conf."
tags: [river, admin, janitor, housekeeping]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "System Configuration"
x-runink-order: 7
resource: "https://docs.runink.org/river/admin-guide/janitor/"
---

# The janitor: housekeeping that deletes only what it can prove is unused

`river-janitor` is the small program that keeps an installed Runink River machine tidy. It removes old package downloads, old logs and similar clutter, but only what it can prove nobody is using. It never touches system configuration or your documents, and it writes down every decision it makes.

> **Status, 2026-12-11.** The janitor is part of the image's package list, but no signed Runink River release exists yet, so nothing here is in a published release. This page describes the program as it is in the current source tree. It has been tested with automated tests; we have not yet watched it tidy a real machine over weeks.

## When it runs

The janitor runs as an s6 service (see [Services with s6](services-s6.md)) at the lowest priority. Runink River has no cron daemon, so the janitor keeps its own small schedule. It starts a run only when all of these hold:

- the machine is not the live USB session (that runs in memory, so there is nothing to tidy);
- the last run was at least 24 hours ago;
- the machine is on AC power (a machine with no battery counts as on AC);
- nothing is installing: no `pacman` database lock, and no installer, `pacman`, `makepkg` or `mkinitcpio` running;
- the machine is idle: the load per CPU and the disk-wait pressure are both low.

A run that fails is not retried in a loop. It is retried at the next daily slot.

## What it tidies

`river-janitor tasks` lists the tasks. Each one only proposes deletions; every proposal passes the rules below before anything is removed.

| Task | What it tidies |
|---|---|
| `pkg-cache` | Old package downloads. The installed version of every package is always kept, plus a few of the newest. |
| `partial-downloads` | Unfinished downloads, an hour old or more. |
| `orphans` | Packages nothing needs any more. **Report only.** It prints the `pacman` command that would remove them and leaves the decision to you. |
| `tmp` | Old temporary files in `/tmp` and `/var/tmp`. Other programs' session sockets and lock folders are never candidates. |
| `logs` | Old rotated logs, oldest first, down to a size cap. The log being written is never touched. |
| `coredumps` | Old crash dumps. |
| `user-caches` | Picture previews and font caches in a person's home folder. |
| `zfs-snapshots` | Old automatic snapshots that River made. Snapshots you made yourself are never candidates. |
| `zfs-health` | Disk pool health. **Report only.** |
| `live-leftovers` | Files left over from the install medium, removed only when the program that writes them is absent from this machine. |

## The rules it never breaks

- **Only what it can prove is unused.** Only root can prove a file is not open, so a real run needs root. Without root, only `--dry-run` works, and it deletes nothing.
- **Never system configuration or the system itself.** `/etc`, `/usr`, `/boot`, the package database and similar places are never candidates, whatever a task computed.
- **Never your documents.** Under `/home` and `/root`, the only places that can hold a candidate are the picture-preview and font caches.
- **Your own data is a dry run by default.** Your caches and your files in `/tmp` are only reported, never deleted, until you turn on `apply_user` (below).
- **Nothing while the machine is busy installing.** The tasks that touch packages skip themselves when `pacman` is running.
- **A record of every decision.** Each decision, including what it skipped and why, goes to `/var/log/river-janitor/actions.log`.

## Run it by hand

```bash
sudo river-janitor run --dry-run        # show what would go; delete nothing
sudo river-janitor run                  # tidy now (your own data stays a dry run)
sudo river-janitor run --task logs      # run one task only
river-janitor summary                   # the last run's summary
river-janitor tasks                     # the tasks and what each tidies
```

`--apply-user` on the `run` command (or `apply_user = yes` in the settings file) lets the janitor delete the caches and temporary files you own as well.

## Settings

The settings file is `/etc/river/janitor.conf`, one `key = value` per line, `#` for comments. Every key is optional. An unknown key or a bad value is an error, so a typo can never silently widen what is deleted.

| Key | Default | Meaning |
|---|---|---|
| `tmp_days` | 10 | Files in `/tmp` and `/var/tmp` untouched this many days (minimum 1). |
| `core_days` | 3 | Crash dumps older than this many days (minimum 1). |
| `log_cap_mib` | 50 | Each log folder is trimmed to this size. |
| `thumbnail_cap_mib` | 200 | Each person's picture-preview cache is trimmed to this size. |
| `fontcache_cap_mib` | 50 | Each person's font cache is trimmed to this size. |
| `pkg_keep` | 2 | Versions kept per installed package, in the package cache (at least 1; the installed one is always kept). |
| `snapshot_keep` | 10 | Automatic snapshots River made, kept per dataset (at least 1). |
| `snapshot_min_age_hours` | 24 | Automatic snapshots younger than this are always kept. |
| `apply_user` | no | `yes` lets the janitor delete data you own, not only report it. |
| `interval_hours` | 24 | The least time between two runs. |
| `check_minutes` | 15 | How often the scheduler checks its conditions. |
| `idle_load` | 0.5 | "Idle" means the one-minute load per CPU is below this. |
| `idle_io_pressure` | 10 | "Idle" also means disk-wait pressure is below this percent. |

## Related pages

- [Boot environments and rollback](boot-environments.md) explains the ZFS snapshots you take yourself, which the janitor never removes.
- [Updating the system with pacman](updates.md) covers the package cache the janitor trims.
- [The self-healing doctor](self-healing-doctor.md) can run the janitor as one of its fixed repairs.
