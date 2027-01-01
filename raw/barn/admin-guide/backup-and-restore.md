---
type: Guide
title: "Backup and restore"
description: "What to copy to back up a BARN node, what is useless without it, and why stopping first matters."
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Running BARN"
x-runink-order: 20
resource: "https://docs.runink.org/barn/admin-guide/backup-and-restore/"
---

# Backup and restore

*What to copy to back up a BARN node, what is useless without it, and why stopping first matters.*

Everything a BARN node owns lives under one directory, `~/.local/share/runink-barn`
by default, or wherever `--home` put it.

## What is in there

| Path | What it holds | Back it up |
| --- | --- | --- |
| `data/` | the tables themselves, as files | **yes** |
| `secrets/` | the object-store credentials and the key that seals the data | **yes** |
| `tls/` | the local CA and the gateway certificate and key | yes |
| `config.json` | ports, supervisor, advertise addresses | yes |
| `manifest.json` | every path this installer created | yes |
| `bin/` | the binaries | no, they come from the release |
| `log/`, `run/` | logs and runtime state | no |

## The part people get wrong

**`data/` alone is not a backup.** The data is sealed, and the key that unseals
it lives in `secrets/`. A copy of `data/` without `secrets/` is a directory of
files nobody can read, including you. Back up both or neither.

The reverse is also true and less obvious: `secrets/` contains the object-store
access credentials, so a leaked backup of it is a leaked database. Treat the
backup with the same care as the directory, which the installer creates as
`drwx------` for exactly this reason.

This was tested rather than assumed. Restoring `data/` without `secrets/` and
starting the node fails with:

```
BARN-INST-051  envelope: sealed under a KEK that is not configured (id 87ec9e4b3283b2d0)
```

Two things about that failure are worth knowing before it happens to you.

**It fails late, and the start looks healthy until it does.** `up` generates
fresh credentials and a new key first (`BARN-INST-024`), writes `config.json`
and starts the processes. Only when it reads the table log does it find data
sealed under a key it does not have. A run that gets several steps in is not
evidence that the backup was complete.

**Your data is not lost.** The failure is closed, not destructive: the sealed
files are untouched. Put the original `secrets/` back beside the same `data/`
and the node starts and serves every row. Confirmed on a node taken through
exactly that sequence.

## Taking a backup

Stop first. The object server holds a lock and writes in place, so a copy taken
while it is running can catch a half-written commit.

```sh
runink-barn-install stop
tar -czf barn-backup-$(date +%F).tar.gz -C ~/.local/share runink-barn
runink-barn-install up --yes
```

A stop is not a `down`: `stop` leaves data and credentials alone, and the
restart brings the same tables back.

The whole cycle has been drilled, not just the restart: a node was stopped,
archived, **deleted entirely**, restored from the archive and started again. It
came back with every row, and `up` reported `sample table already present:
nothing written`, which is how you can tell the rows came from the backup and
were not quietly re-seeded. `verify` passed afterwards.

## Restoring

Stop the node, replace the directory with the backup, and start it again. The
paths inside are absolute in `manifest.json`, so restore to the same `--home`
you backed up from, or reinstall with `--home` pointing at the new location.

After a restore, run `runink-barn-install verify`. It reads over TLS, confirms a
write is refused and confirms a wrong credential is refused, which is a better
check than looking at `status` alone.

## What BARN does not do for you

There is no scheduled backup, no replication and no point-in-time restore in a
single-node install. Versioned tables mean you can read a table as it was at a
retained version, which covers "someone overwrote a row", but it is not a
substitute for copying the directory somewhere else. If the disk dies, the
versions die with it.
