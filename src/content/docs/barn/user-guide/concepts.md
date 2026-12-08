---
type: Guide
title: "BARN concepts"
description: "The words used in every BARN page: tables, tenants, groups, sealing, tombstones, versions, put-if-absent, retention and vacuum, and the naming rule."
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Start here"
x-runink-order: 20
resource: "https://docs.runink.org/barn/docs/user-guide/concepts/"
---

# BARN concepts

Short definitions, in the order you meet them. Each one is checked against the table engine (`river-rs/crates/runi-barn`).

## Table

A **table** is a versioned key/value table kept entirely on an object store. It is a set of immutable data files plus a log of commits. The only coordination between writers is the store's atomic create (`src/lib.rs`).

- A **row** is a key (never empty) and a value (bytes).
- Reading a key gives the value, the version that wrote it and the time it was written.
- Every table lives under `tables/<tenant>/<table>/`.

## Tenant

A **tenant** is the first part of every table's address: one customer, or one scope an app chooses. Two tenants can have a table with the same name; they are different tables. An object copied from one tenant's prefix into another does not open (see Sealing).

## Names rule

Tenant and table names must match:

```text
^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$
```

Letters, digits, `.`, `_` and `-`. The first character must be a letter or digit, so **no leading underscore** and no leading dot or dash. At most 128 characters. Anything else is refused as invalid (`src/table.rs`, `valid_name`; the same rule is applied to table names in a group, `src/group.rs`, `BARN-MT-012`).

Names starting with `_` never collide with a table: `_log`, `_checkpoint` and `_tx` are BARN's own object folders.

An **app name** in the app file layer is stricter: lowercase letters, digits and `-`, 3 to 63 characters, starting and ending with a letter or digit (`store/rust/appfs/src/lib.rs`).

## Version

Every commit to a table gets the next version: 1, 2, 3, and so on, with no gaps. A **snapshot** reads the table as of any retained version. This is time travel. Rows are ordered by version, then by their position in the commit.

## Put-if-absent

To commit, a writer writes its data file, then creates the log entry for the next version **only if it does not exist yet**. If another writer got there first, the create fails, the writer reads the new head and tries again. Appends never conflict. Retries use jittered backoff and stop after 32 attempts by default. A commit must finish within 5 minutes of writing its data files, or it fails as stale (`MAX_COMMIT_AGE`).

The object server must support this atomic create (`If-None-Match: *` on a write, `rust/objectd/src/objects.rs`). BARN's correctness rests on it.

## Tombstone

Deleting a key does not remove a row. It writes a **tombstone**: a row marked `del`. The key reads as absent from that version on. Older snapshots still see the value. Compaction drops tombstones only when it merges every live file, so nothing older can come back (`src/maintain.rs`).

## Checkpoint

Every few versions (10 by default) the engine writes a **checkpoint**: the full set of live files at that version. A reader starts from the newest checkpoint and replays the log after it. The pointer to the newest checkpoint is a hint only.

## Compaction, retention and vacuum

- **Compaction** merges many small files, and files heavy with tombstones, into one. It makes a new version.
- **Vacuum** deletes data files that no retained version needs, plus orphans left by a writer that crashed.
- **Retention** is how long vacuum keeps history. The minimum is **10 minutes**; shorter is refused.
- Log entries and checkpoints are never deleted. But time travel to a version whose files were vacuumed **fails on read**.

## Group

A **group** is a set of tables in one tenant that commit **atomically** together: one transaction writes to several tables and either all of it becomes visible or none of it does. Tables join a group by `adopt`, which is one-way. A table in a group refuses direct writes (`BARN-MT-004`); you commit through the group's transaction. Details and error codes (`BARN-MT-*`) are in the developer guide pages on tables and groups and on error codes (`MULTITABLE.md`).

## Sealing

**Sealing** is encryption at rest, applied to every object: data files, log entries and checkpoints. There is no plaintext mode (`src/lib.rs`, "Every object is sealed").

- An object is bound to its own address. Copy it to another tenant, table or path and it fails to open rather than being served.
- Tampering or the wrong key also fails to open.
- A table is sealed either by the engine itself, or by the store under it when that store seals every object. Either way the object server only ever holds ciphertext.
- Key rotation keeps older objects readable.

Next: [FAQ and limits](../faq-and-limits/).
