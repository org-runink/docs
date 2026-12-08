---
type: Guide
title: "Backup, restore and key rotation"
description: "This page covers four jobs: the tools that copy and verify a store, the staged move from a single-node store to the replicated group, the key-encryption key, and retention. Roles and ports are on Topology and the replicated"
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 130
resource: "https://docs.runink.org/barn/admin-guide/backup-restore-and-rotation"
---


# Backup, restore and key rotation

> **Back up the object store and you have backed up BARN.** Tables, their commit logs, checkpoints and everything else BARN holds are objects (`docs/admin-guide.md`, "The golden rule"). Replication is not a backup: a vacuum or a bad client delete is replicated faithfully.

This page covers four jobs: the tools that copy and verify a store, the staged move from a single-node store to the replicated group, the key-encryption key, and retention. Roles and ports are on [Topology and the replicated object server](/barn/admin-guide/topology-and-objectd-ha); the scripts are on [Operating BARN](/barn/admin-guide/operating-barn).

## The key-encryption key (KEK)

Sealed objects are stored as ciphertext. The **KEK** is the only thing that opens them, and it opens every backup of them too.

| Rule | Why |
| --- | --- |
| **A lost KEK is lost data.** | Nothing in the code can recover sealed data without it |
| Back it up **off all hosts that run the store**, before the first start | a disk or host loss must not take the key with the data |
| Keep it apart from the data backup | a backup is only recoverable with the KEK, and a thief with both reads everything |
| Same file on every voter | the replicated group requires it |
| Mode 0400, base64 of 32 bytes | the node and the tools refuse anything else (`BARN-DR-002`) |
| Pass it as a file, never as an argument | tools read `--kek-file` and never log the key |

Generate one with the system random source and keep the file out of version control and out of shell history:

```sh
umask 077
head -c 32 /dev/urandom | base64 > kek
chmod 0400 kek
```

## Back up and verify: `objectd-dr`

`objectd-dr` takes consistent point-in-time images of an objectd data directory and streams them into a sealed archive. It uses hard links, so it neither copies live data nor stops the server.

```sh
objectd-dr export  <data-dir> --out <archive-dir|file> --kek-file <file> [--incremental --since <archive|manifest>]
objectd-dr verify  <archive|dir>... --kek-file <file>
objectd-dr restore <archive|dir>... --into <empty-dir> --kek-file <file>
objectd-dr drill   <data-dir> --scratch <dir> --kek-file <file>
```

| Command | Does |
| --- | --- |
| `export` | links every object at one moment, checks that none changed under the link, streams a sealed archive. Full by default; `--incremental --since` ships only what changed and records deletions. A killed export is resumed by running the same command again |
| `verify` | authenticates every frame and compares each object with the size and sha256 in the manifest |
| `restore` | rebuilds a data directory from an archive or a chain of archives, into an **empty** directory only. Nothing is ever restored over live data |
| `drill` | exports, restores into scratch and compares the result with the live tree, byte, ETag, mtime and sidecar |

Output: one JSON object on stdout; events on stderr. `--metrics-file` writes `barn_dr_*` metrics including `barn_dr_rpo_seconds`. At info level and below no object key and no byte is logged; objects are named by a short hash.

**A restore you have not drilled is not a backup.** Run `drill` on a schedule, and run `verify` on every archive you copy off the host.

Errors you will see:

| Code | Meaning | What to do |
| --- | --- | --- |
| `BARN-DR-002` | KEK unreadable, wrong mode, not 32 bytes of base64, or the archive was sealed under another KEK | use the KEK the export used; it travels to the recovery site by its own path |
| `BARN-DR-003` | a frame failed authentication, or the file is not an archive | fetch another copy |
| `BARN-DR-004` | an object does not match its manifest hash | re-export from a healthy source; restore from another copy |
| `BARN-DR-006` | the archive chain is broken: a parent is missing or out of order | recover the file the message names; nothing was written |
| `BARN-DR-007` | restore or drill refused: the target is not an empty directory | use an empty or new directory |
| `BARN-DR-011` | the restored tree differs from the manifest or the live tree | do not rely on the archive; the `object` field names the first difference |
| `BARN-DR-012` | the archive is truncated | re-run the export (it resumes) or copy again |

Not verified in code: whether `objectd-dr` covers large objects held by reference in a replicated node's chunk store. The design places the backup primitive at a snapshot image of the replicated node and notes that sealed objects are exported under the node's own seal, so the KEK must travel separately. Until you have drilled a restore of **your** replicated data directory, treat it as unproven.

The design also describes a non-voting recovery replica at a second site. It never counts toward quorum, so a slow link cannot slow writes, but it replicates deletes, so it is paired with exports. This is design, not an operating procedure the code documents.

## Move a single-node store into the replicated group

The staged move below is the documented cutover. It was proven on scratch clusters only; it has not been run at real data size. Plan a maintenance window: the old store is the single writer and is stopped for the copy, so **downtime starts at the backup stage** and ends at the switch.

Two things must be true before you begin:

1. All three voters are up and in quorum (`check` stage green on every host).
2. Applications' writers are stopped for the window.

The stages run on the **data host** (the host whose cluster runs the old store). A voter-only host refuses them.

| Stage | What it does | Passes when |
| --- | --- | --- |
| preflight (data part) | old credentials file has mode 0600, 0440 or 0400; `objectd-migrate inspect --deep`; the edited endpoint file has no `CHANGE` marker left; the backup directory is empty, on another volume and has the data size plus 10 percent free | every line is `PASS`; inspect has no `FAIL` |
| **backup** | scales the old store to zero (**downtime starts**), saves the old Service definition, copies the data directory with `cp -a`, hashes source and copy, compares the hash lists, runs `verify-copy` | hash lists identical; `verify-copy` exits 0. Copy the hash list and the saved Service off the host |
| **rehearse** | `objectd-migrate rehearse` on a scratch copy, then `plan --nodes 3` | exit 0 |
| **import** | `objectd-migrate import` through the local node's S3 edge | exit 0: every object read back by sha256 and listed; the printed manifest hash equals the dry run's |
| **verify** | `objectd-ha status` and `doctor` on the node, then your own BARN check (a SQL connect and read through the new endpoint) | exit 0 |
| **switch** | deletes the selector-based Service, applies the edited host-local endpoint file (a selector-less Service plus an endpoint slice that points at the local node); applications keep their `OBJECTSTORE_ENDPOINT` | the endpoint slice lists the node; the BARN check passes again; application logs stay clean for 15 minutes |
| **rollback** | see below | |

`import` and `verify` refuse to run until you supply the import command (`CUT_IMPORT_CMD`) and the BARN check (`CUT_BARN_CHECK`). The script has no check of its own for BARN content: that is yours to provide, and it is the gate that tells you the tables are really there.

```sh
CUT_HOST=<data host> sh scripts/cutover-objectd-ha.sh --dry-run
sudo -E env CUT_HOST=<data host> sh scripts/cutover-objectd-ha.sh --apply backup rehearse import verify switch
```

### `objectd-migrate`

Read-only except for one marker file. Paths are never defaulted. Exit 0 ok, 1 fail, 2 usage.

| Command | Does |
| --- | --- |
| `inspect <dir> [--credentials F] [--deep]` | scans the tree: sidecars, orphans, open multipart uploads, hard-link support, free space, lock state, append-only and seal settings; `--deep` re-reads every payload and compares its md5 |
| `plan <dir> --nodes N` | prints the steps for this directory; N must be odd (1, 3, 5) |
| `verify-copy <src> <dst>` | compares two trees byte for byte, plus size, ETag, mtime and type |
| `rehearse <dir> --scratch D` | hard-links into scratch, opens it with the single-node store, compares |
| `marker add|remove <dir>` | writes or removes `.objectd-ha/migrate-marker`; refuses while the store lock is held |
| `import <dir> --endpoint URL --checkpoint F --manifest F` | loads the directory into a running replicated group (below) |

### `import`

```sh
OBJECTD_IMPORT_ACCESS_KEY=... OBJECTD_IMPORT_SECRET_KEY=... \
objectd-migrate import <data-dir> --endpoint https://objectd.example.net:9100 \
    --checkpoint /safe/place/import.cp --manifest /safe/place/import.manifest [--parallel 2]
objectd-migrate import <data-dir> --dry-run     # reads and hashes only; no network
```

What it guarantees:

- The source is read-only. Checkpoint and manifest paths inside it are refused.
- Per object: hash the source, check its sidecar, `PUT` with `If-None-Match: *`, read it back and compare sha256. Only then is the key checkpointed. A single `PUT` up to `--part-size-mib` (default 16); multipart above that.
- Resumable and idempotent: a re-run skips checkpointed keys. With the checkpoint lost, objects already on the destination are verified in place, not rewritten.
- `_log/` keys and append-only buckets are only ever created. Different bytes already at the destination are a conflict (`BARN-MIG-021`), even with `--overwrite`, which the cluster refuses for those keys.
- A final listing of every bucket must show every imported key (`BARN-MIG-024`).
- The manifest and its hash depend on the source only, so a dry run and the real run print the same hash.
- Not carried: open multipart uploads and symlinks (reported, `BARN-MIG-026`). Multipart needs the destination at cluster version 2 (a 409 says so).

Sealed sources: mark the destination buckets `seal_at_rest` in the cluster credentials **before** the import, then pass the KEK and a confirmation:

```sh
objectd-migrate import <data-dir> --endpoint https://objectd.example.net:9100 \
    --checkpoint ... --manifest ... --kek-file ./kek --destination-seals
```

Every sealed object is opened and authenticated before the first write, so a wrong KEK or a damaged object stops the run with nothing imported. The importer decrypts, and the destination node seals again under its own KEK. The endpoint must be https or loopback because plaintext travels (`BARN-MIG-032`). A sealed object is one `PUT`, up to `--sealed-max-put-mib` (default 128); larger ones fail with `BARN-MIG-031` because sealed multipart does not exist yet.

The `BARN-MIG-nnn` codes, grouped:

| Codes | Area |
| --- | --- |
| 001 to 018 | `inspect`, `plan`, `verify-copy`, `rehearse` and the marker: paths, sidecars, locks, free space, hard links, copy differences |
| 019, 030 to 032 | sealed sources: no KEK given, KEK or authentication failure, object over the limit, https or confirmation missing |
| 020, 023, 025 | corrupt or changing source, read-back mismatch |
| 021, 022, 024 | destination: conflict or policy refusal, unreachable or refused, listing missing keys |
| 026, 027, 028, 029 | open uploads and symlinks, bad checkpoint path, ETag or content type differs (bytes verified), stopped early |

### Rollback

**Before the switch**, nothing client-visible changed except the downtime:

```sh
sh scripts/cutover-objectd-ha.sh --apply rollback
```

It deletes the endpoint file's objects, re-applies the saved Service and scales the old store back to one replica. The old data directory and the backup were never written by the replicated group, so the old store starts on exactly the pre-cutover bytes. The voters may keep running (they hold only the imported copy) or be stopped per host with `systemctl disable --now objectd-ha@<group>`; their data stays until you delete it.

**After the switch**, the same command works, but writes made through the replicated group since the switch are **not** in the old data directory. Decide before you roll back whether to export them. An HA node's data directory is a valid single-node root plus `.objectd-ha/`, and any replica root can be opened by the single-node store; chunked large objects are held by reference. This path has not been exercised (listed as unproven in the runbook).

A bad unit or limits file is rolled back per host: stop the unit, restore the previous file, reload systemd, start, one host at a time.

## Rotation

### Peer certificates

Rotation is continuous: leaves live at most 24 hours and are renewed every 6 hours (see the topology page). Nodes re-read their certificate files when they change; no restart. After a renewal the journal of the renewal unit shows `renewed ... valid until`, and no `peer_rejected` event follows.

### The KEK

The node supports rotation of sealed **objects**: `OBJECTD_KEK_FILE` seals new objects; `OBJECTD_KEK_RETIRED_FILES` (a comma-separated list) holds older KEKs that still **open** objects sealed under them. The sealed header names the key, so the node picks the right one. `/status` shows how many retired KEKs a node holds, never the key.

Order:

1. Generate the new KEK and back it up off-host.
2. On every node, make the new KEK the active file and list the old one as retired.
3. Check `/status` on each node: `seal.retired_keks` is 1, and reads of old objects still work.
4. **Keep the retired KEK** until you can show nothing is still sealed under it.

If a node names a KEK it does not hold it refuses to serve the object and never falls back to plaintext (`BARN-HA-NODE-022`).

Not verified in code, so do not assume it: a command that re-wraps every existing object of a replicated group under the new KEK, and a procedure for changing the KEK that seals the replicated log on a running group. The store's single-node client side has a re-seal tool (documented in `docs/admin-guide.md`, section 3, with the same keep-the-old-key-until-done rule); the replicated node binary exposes no equivalent in the code reviewed. Rotate on a test group first and drill a restore afterwards.

A bucket is sealed **from creation**. Adding `seal_at_rest` to a bucket that already holds plaintext stops the node (`BARN-HA-NODE-024`): create a new sealed bucket and copy the objects through the S3 API (the importer does this for a whole directory).

### Access keys

The credentials file (`OBJECTD_CREDENTIALS`) holds each access key's secret, bucket scope and role. On the single-node store, `SIGHUP` reloads it; a bad file is rejected and the running set stays. Mode must be 0600 (0440 tolerated for a mounted secret). Rotate an access key by adding the new key, moving the client, then removing the old one.

## Retention and vacuum

BARN's tables are immutable data files plus a commit log. Nothing leaves the store unless something deletes it, so decide who may.

| What | Who removes it | Rule |
| --- | --- | --- |
| Old data files after a compaction | a vacuum run on the table | removes files removed by a compaction older than the retention, and orphan files from a crashed writer older than the retention. Retention may not be below 10 minutes (`MIN_RETENTION`), which exceeds the longest time a commit may take (5 minutes), so an in-flight commit is never vacuumed |
| Log entries and checkpoints | **nobody** | vacuum never deletes them, and `_log/` keys are never deletable by any role (`BARN-HA-110`) |
| Orphan chunks of large objects | the leader's chunk collection | see [Operating BARN](/barn/admin-guide/operating-barn) |

Consequences of a vacuum: time travel to a version whose removed files have been vacuumed fails on read, and the SQL gateway refuses such a version (`BARN-CAT-002`). Vacuum only after your longest time-travel need is past.

In an **append-only** bucket nothing can be deleted except by a key with the `vacuum` role, and only under that bucket's `vacuum_prefixes`. Without such a key an append-only bucket only grows: size for it or issue a vacuum key. Give the vacuum key to the maintenance process only; applications keep an `append` or `rw` key. See [Security model](/barn/admin-guide/security-model).

Capacity: raw disk is roughly object bytes times the replication factor, plus the log (bounded by snapshots and purges) plus the snapshot link image. A node refuses new chunks above its high-water mark (90 percent used by default in the design) so it fails writes cleanly.
