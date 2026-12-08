---
type: Guide
title: "BARN security model"
description: "This page lists each protection BARN gives you, where it is enforced, and the error you see when it says no. It also lists what BARN does not do, so you do not assume it. Everything here comes from the store code and its error"
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Governance & Privacy"
x-runink-order: 140
resource: "https://docs.runink.org/barn/admin-guide/security-model"
---


# BARN security model

This page lists each protection BARN gives you, where it is enforced, and the error you see when it says no. It also lists what BARN does **not** do, so you do not assume it. Everything here comes from the store code and its error tables; where the code does not show a claim, the page says so.

## Layers at a glance

| Layer | Protects against | Enforced by |
| --- | --- | --- |
| Sealed at rest | someone reading disks, backups or a stolen replica | the object store, per object |
| Mutual TLS between voters | a rogue machine joining or eavesdropping on the group | the peer transport |
| Signed requests, scoped keys, four roles | a client doing more than its job | the S3 edge, on every request |
| Append-only buckets, immutable `_log/` | history being rewritten or deleted | the store's apply rules, the same on every replica |
| Read-only SQL view | a SQL client changing data | a guard in the gateway and a read-only store key |
| Short-lived credentials | a leaked password living forever | tokens and certificates with an expiry |

## Sealed at rest

Every sealed object gets its own random data key. A key-encryption key (KEK) wraps that data key, and both layers use AES-256-GCM. The object's name (bucket and key) is bound into the encryption, so a sealed blob cannot be moved to another key or bucket and still open.

**There is no plaintext write path.** The store's rules say it never writes plaintext and that no flag turns sealing off (`CLAUDE.md`, section 1). In the sealing library, opening accepts only bytes that sealing produced: anything without the sealed header, truncated, sealed under a KEK the opener lacks, or failing authentication is an error, so a store reading through it cannot be fed a planted plaintext file. A missing KEK is a startup failure, never a downgrade.

In the replicated store the buckets you mark `seal_at_rest` are sealed by the node that takes the request, **before** the write is proposed, so every replica holds ciphertext. A plaintext body reaching the replicated log for a sealed bucket is refused (`BARN-HA-127`). A sealed object that fails authentication, or an object of a sealed bucket that is not sealed, is never served (`BARN-HA-NODE-023`); the chunk plane fails over to another replica when one copy is bad.

| Code | Meaning | Fix |
| --- | --- | --- |
| `BARN-HA-NODE-022` | a sealed object names a KEK this node does not hold | mount that KEK, or list it as retired |
| `BARN-HA-NODE-023` | a sealed object or chunk failed authentication (tamper, truncation, swap) | another replica serves it; restore from a snapshot or a recovery copy if every copy fails |
| `BARN-HA-NODE-024` | the credentials mark a bucket sealed but it already holds plaintext | a bucket is sealed from creation: create a new one and copy through the S3 API |
| `BARN-STORE-008` | single-node store: a sealed object could not be opened | check the KEK against the one the bucket was written under |

What this does not cover: the KEK. Whoever holds the KEK and the data can read the data. See [Backup, restore and key rotation](/barn/admin-guide/backup-restore-and-rotation) for how to keep it, and remember that **a lost KEK is lost data**.

## Mutual TLS between voters

Voters talk on a dedicated peer port over mutual TLS 1.3. Each node proves an identity (one URI name in its certificate) that must be on the allow-list, and its certificate must chain to the group's CA, be unexpired and live **at most 24 hours**. Peer addresses must be internal: IPv6 loopback, ULA or link-local, and internal IPv4 only when you turn that failsafe on; public addresses are never accepted. Forwarded writes and admin calls are signed and refused beyond 30 seconds of clock skew (`BARN-EDGE-007`, `BARN-HA-NODE-009`). The admin port listens on loopback only. Details are on [Topology and the replicated object server](/barn/admin-guide/topology-and-objectd-ha).

## Signed requests and four roles

Every request to the store is signed with AWS Signature Version 4 (header or presigned). Requests whose signature is more than 15 minutes off the server clock are refused (`BARN-STORE-006`, `docs/admin-guide.md`, section 1). Each access key is scoped to named buckets and has one role. The credentials file must not be group-writable or accessible to others (mode 0600; 0440 tolerated for a mounted secret). A misspelt policy field is rejected rather than silently ignored, so a typo cannot turn append-only off.

| Role | May do |
| --- | --- |
| `ro` | read and list. Nothing else |
| `append` | read, list and create keys. Overwrite only keys that match the bucket's `mutable` patterns. Never delete |
| `rw` | read, write, overwrite and delete, **except** in an append-only bucket (overwrite only `mutable` keys, no delete) and under `_log/` |
| `vacuum` | read, list and delete keys under the bucket's `vacuum_prefixes`. Cannot write |

Refusals come back as ordinary S3 errors with the code in the `x-runink-error-code` header (`BARN-EDGE-001`) and the reason in the log: `BARN-HA-108` (a read-only or vacuum key wrote), `BARN-HA-109` (a read-only or append key deleted), `BARN-HA-107` (overwrite refused), `BARN-HA-112` (vacuum outside its prefixes). Give each application its own key and bucket scope; give the vacuum key only to the process that does maintenance.

## Append-only buckets and the immutable log

A bucket policy has four fields: `append_only`, `mutable`, `vacuum_prefixes`, `seal_at_rest`. In the replicated store a bucket's policy is **fixed at creation** (`BARN-HA-122`).

In an `append_only` bucket (WORM, write once read many):

- overwriting an existing key is refused with 412 (`BARN-HA-105`), unless the key matches `mutable`;
- an `rw` delete is refused with 403 (`BARN-HA-111`); only a `vacuum` key under its prefixes may delete.

Whatever the bucket's policy:

- **`_log/` keys are create-only and never deletable by anyone.** BARN's commit log lives there. A second write to a taken version is refused (`BARN-HA-104`, 412), and a delete is refused for every role (`BARN-HA-110`). This is what makes a table's history trustworthy: a version, once committed, stays.
- Data files (`data/*`) and numbered checkpoints (`_checkpoint/<n>`) never change. Writing the same content again is a harmless no-op; different content is refused (`BARN-HA-106`).

Without a vacuum key, an append-only bucket only grows. See "Retention and vacuum" in [Backup, restore and key rotation](/barn/admin-guide/backup-restore-and-rotation). The importer respects all of this: it only creates `_log/` and append-only keys and treats different bytes already there as a conflict (`BARN-MIG-021`).

Keep replication-sidecar and similar buckets that need to delete **out** of append-only buckets: they could not retain (`docs/admin-guide.md`, section 1).

## Read-only SQL with masking

BARN has no SQL of its own. The SQL gateway adds a read-only PostgreSQL-protocol view over a scan of one table (see BARN SQL gateway). Its protections:

- **Read-only twice.** A guard classifies every statement before the engine sees it and refuses writes with SQLSTATE `25006` (`BARN-SQL-004`). The store key the gateway holds is read-only as well, and a write toward the store is itself refused (`BARN-STORE-004`).
- **Scope per credential.** A credential names tenants and optionally tables. Anything outside it does not exist for that client (`42P01`, `BARN-SQL-005`): the same answer as for a typo, so names cannot be probed.
- **TLS and SCRAM-SHA-256 only.** No `md5`, no `trust`, no cleartext password. A non-loopback listen address without TLS files is refused (`BARN-CFG-002`).
- **Short-lived tokens.** Minted from a signing secret held as a file; at most 24 hours; the server keeps no credential state. Every failure looks the same to the client (`28P01`).
- **Limits.** Per statement: 30 s, 100,000 rows, 128 MiB scanned, 16 connections by default. A scan over the byte cap is refused (`BARN-CAT-003`, `54000`), never cut silently.
- **Audit.** Connects, failures, statements and refusals are recorded; statement text is cut to 512 characters; row contents are never logged.
- **Masking of source data.** When the gateway reads a registered data source rather than a BARN table, every value is returned as `[masked]` unless the credential carries an explicit `unmask` for that connection and the source's own policy allows it (row-level security or security labels on the table or column keep it masked; so do the connection's mask rules). A failed policy read masks everything. Hand out `unmask` only to people who may read the source's data. A stricter statement-shape rule for the unmasked reader is in the next release.

## What BARN does not do

State these limits to your own auditors; do not let a user assume the opposite.

- **It does not recover a lost KEK.** Nothing in the code can open sealed data without it.
- **It does not give an application a transactional SQL database.** App state is vectors plus an append-only log on the object store (`CLAUDE.md`, section 1). The SQL view is read-only and one table per statement; joins and subqueries over a BARN table are refused (`BARN-SQL-002`).
- **It has no write path through SQL, and no plaintext write path anywhere.**
- **It does not delete history.** `_log/` is permanent. Vacuum removes data files that no retained version needs; it never removes log entries or checkpoints, and time travel to a vacuumed version fails.
- **It does not protect data from someone who holds both the KEK and the data**, nor from an administrator with root on a voter host.
- **Replication is not a backup.** A bad delete or a vacuum is replicated faithfully to all three voters.
- **It does not survive two destroyed disks that held the same write**, nor two voters down at the same time without losing availability (data returns when one comes back).
- **The S3 port speaks plain HTTP.** The replicated store's S3 edge is signed (SigV4) but not encrypted by itself. Keep it on a trusted network, behind the mesh or a TLS front, and never run the single-node store with `--insecure-no-auth` outside local development: that mode has no authentication, scoping or append-only protection.
- **It does not yet cover everything in this page end to end on real hosts.** The replicated group was proven on scratch and single-host test clusters; the cross-host run is still to do (see the topology page).
- **A write of unknown outcome can still commit.** After `BARN-EDGE-004`, read the key back before you retry.

Not verified in code and therefore not claimed here: per-row access control inside a BARN table, per-tenant encryption keys, and a built-in audit trail for the object store itself (the SQL gateway has one).
