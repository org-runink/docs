---
type: Guide
title: "BARN error code registry"
description: "A BARN error code looks like BARN-<FAMILY>-<NNN>. The family says which part of the system raised it. This page lists every code found in the error lists of the store and of the TIDDE source, plus the migration codes of an open"
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Reference"
x-runink-order: 260
resource: "https://docs.runink.org/barn/developer-guide/error-codes"
---


# BARN error code registry

A BARN error code looks like `BARN-<FAMILY>-<NNN>`. The family says which part of the system raised it. This page lists every code found in the error lists of the store and of the TIDDE source, plus the migration codes of an open change. The runi libraries carry no `BARN-*` codes of their own: the group-commit codes (`BARN-MT`) live in the `runi-barn` crate, whose copy is vendored in the store repository, and the river-rs copy is identical.

The tables below are the sources' own tables, copied with their columns. They were generated from the files on 2026-12-06. The column layout differs between families because the source files differ. Where a source says "defined once, here", that is true inside that file only: see the collisions below.

## How to use a code

- Every code appears in the error message, and in the `error_code` field of the JSON event line the component writes to stderr. The event also carries `cause` and `hint`.
- Events never carry row data, object bytes, secrets or raw keys. They carry codes, counts, sizes, versions and short hashes.
- Search by the full code, for example `BARN-MT-008`. The family prefix tells you which section to read.

## Families

| Family | Raised by | Status |
| --- | --- | --- |
| `BARN-MT` | multi-table commit groups (`runi-barn`), seen through `runink-appfs` | in the main branch of the store repository; a gateway SQLSTATE mapping is documented, but no gateway in the TIDDE source was found to surface these codes (not verified) |
| `BARN-APPMIG` | the migration runner of `runink-appfs` | **next release**; defined only as constants in the code |
| `BARN-STORE` | three different components (see collisions) | object store client, object server, SQL gateway |
| `BARN-HA`, `BARN-HA-MP`, `BARN-HA-SNAP` | the apply machine of the replicated object store | the same file also lists codes reserved for the production crate and not emitted |
| `BARN-HA-NODE`, `BARN-VOL` | the replicated node and its multi-volume chunk store | see the topology page for what is deployed |
| `BARN-EDGE` | the S3 edge of the replicated store | |
| `BARN-RAFT`, `BARN-NET` | the sealed write-ahead log and the peer transport | |
| `BARN-CHUNK`, `BARN-GC`, `BARN-CHUNK-NET` | the chunk data plane | |
| `BARN-DR` | the disaster-recovery archive tool | |
| `BARN-MIG` | the tool that checks and imports an object server data directory | |
| `BARN-LIN`, `BARN-SOAK` | the consistency checker and the soak runner | test tooling, not runtime |
| `BARN-OUT` | the outcome and audit tables crate | |
| `BARN-CFG`, `BARN-AUTH`, `BARN-CAT`, `BARN-GW`, `BARN-SQL` | the read-only SQL gateway | covered by the SQL gateway page |
| `BARN-MCP`, `BARN-OPS`, `BARN-BGL`, `BARN-VEC` | the agent surface, graph language and vectors | covered by BARN MCP and operations, the graph language and vectors and model state |
| `BARN-META`, `BARN-CONSOLE` | TIDDE application metadata and the console's BARN slice | application metadata |
| `BARN-STACK`, `BARN-SIB` | local-stack and repository tooling | not runtime |

## Collisions: one code, more than one meaning

Different crates reuse a number. Read the family **and** the component.

| Code | Meanings |
| --- | --- |
| `BARN-STORE-001` to `-004` | object store **client**: retry and idempotency events. Object **server**: a 5xx, a failed publish, an unindexed bucket, index drift. SQL **gateway**: store unreachable, stale listing, failed open, refused write |
| `BARN-STORE-005` to `-010` | object **server** (005 to 013) and SQL **gateway** (005 to 010) |
| `BARN-RAFT-001` to `-004` | the replicated store's apply machine (proposal and read refusals) and the sealed write-ahead log (framing, manifest, key, disk full) |
| `BARN-NET-001`, `-002` | the replicated store's apply machine and the peer transport |
| `BARN-CHUNK-001`, `-002`, `BARN-GC-001`, `BARN-CFG-001`, `BARN-LIN-001` | codes the apply machine reserves but does not emit, and the same numbers in the crates that do emit them |

## Defined but not surfaced

- `BARN-MT-002` and `BARN-MT-013` are not defined in the source table. The numbering has gaps; nothing says they are reserved.
- `BARN-CFG-006` is retired: the gateway's wire and SQL parts are linked and the code is never reused.
- The "reserved for the production crate" table of the replicated store lists seven codes it does not emit.
- `BARN-APPMIG-010` appears only inside the message of a `BARN-APPMIG-004` error (see below).
- The `BARN-MT` table documents a SQLSTATE mapping for a gateway that surfaces these codes. The mapping is: `BARN-MT-008` and `-009` to `40001`, `BARN-MT-012` to `22023`, `BARN-MT-004`, `-005` and `-016` to `55000`, the rest to `XX000` with the code in the detail.
- `BARN-LIN` and `BARN-SOAK` are raised by test tools only.
- The `BARN-CONSOLE` source file starts with a table row before its title (a defect in the source file; the code `BARN-CONSOLE-011` is real).
- `BARN-SIB` guards repository copies in CI. It is listed for completeness.

## Engine: tables and groups

### BARN-MT: multi-table commit groups

Raised by group commits (see [Tables and groups API](/barn/developer-guide/tables-and-groups-api)). The code is in the message as `barn: BARN-MT-NNN: ...`.

**runi-barn multi-table commit: error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-MT-001 | A group record or replicated entry does not decode, or does not chain (seq/parent) | error | corruption, a foreign object under `_tx/`, truncated upload | Do not edit `_tx/`. Restore the object from backup/replica; reads of the group stop at this seq until then. |
| BARN-MT-003 | Gap in `_tx/` (head is not the count of records) | error | an object deleted by hand or a store that lost a committed create | Restore the missing `_tx/<seq>` object. Never renumber. |
| BARN-MT-004 | A direct table write was refused: the table belongs to a commit group | warn | an old writer or a caller using `Table::put` on a member | Commit through `Group::begin`. If the marker is stale (adopt crashed before its record), run `Group::adopt` again. |
| BARN-MT-005 | A participant table is not a member of the group | error | `Group::adopt` was not called for it | Call `Group::adopt(&[table])` first. |
| BARN-MT-006 | A member table's `_log/<v>` differs from what the group record says | error | a writer outside the group committed to a member table (a fork) | Stop that writer. Only that table stops rolling forward (others continue; maintain reports it in `faulted_tables`). The group stays the truth; repair the table's `_log/<v>` from the record (delete the stray object and run `Group::maintain`). |
| BARN-MT-007 | An adopt record names a table version its log does not hold | error | the table was purged or restored after adoption | Restore the table log; do not re-adopt. |
| BARN-MT-008 | The record landed but replays as void (lost a deterministic rule) | warn | concurrent compaction removed a file the record removes; base_version mismatch | Nothing is visible. Re-plan and commit again. The record stays in the audit view. |
| BARN-MT-009 | Commit retries exhausted | error | heavy contention on one group | Retry later; split the group so unrelated tables stop sharing one stream. |
| BARN-MT-010 | The transaction's data files are older than `MAX_COMMIT_AGE` | warn | a stalled writer | Start a new transaction (data files are rewritten). |
| BARN-MT-011 | Store failure around the commit point, or roll-forward could not finish | error / warn | network or store error | Call `Tx::commit` again: the same transaction id is recognised if it landed, nothing is applied twice. `roll_forward_failed` (warn) needs no action unless it repeats. |
| BARN-MT-012 | Invalid input: empty transaction, bad table name, empty key, too many tables, bad `orphan_grace` | error | caller bug | Fix the call. |
| BARN-MT-014 | A group checkpoint could not be read or written | warn | corrupt or missing checkpoint object | None needed (replay from an older base); delete the bad object and run `Group::maintain`. |
| BARN-MT-015 | A replicated entry does not follow the group head, or its seq was taken by another writer | error | Raft apply out of order, a second writer on the stream | The state machine must apply in log order and be the only writer. |
| BARN-MT-017 | `adopt` called without the `writers_upgraded` acknowledgement | error | caller has not confirmed every writer is marker-aware | Upgrade every writer of the member tables first (see MULTITABLE.md, rolling deploy), then pass `true`. |
| BARN-MT-016 | The table already belongs to another commit group | error | two groups claiming one table | A table has one group. Adopt it only where it already belongs. |

### BARN-APPMIG: migration runner (next release)

Raised by the migration runner (see [Migrations on BARN](/barn/developer-guide/migrations-on-barn)). Defined as constants in an open change; there is no error list, so the cause and fix columns are read from the code and its tests.

| Code | Meaning | Likely causes | What to do |
|---|---|---|---|
| BARN-APPMIG-001 | The marker holds a step id this binary does not know. | The data was migrated by a newer binary. | Run a binary that has that step. |
| BARN-APPMIG-002 | The recorded spec hash differs from the step's spec. | The spec text of an applied step was edited. | Restore the original spec text; add a new step for a change. |
| BARN-APPMIG-003 | The scope's group could not be opened or read. | Unreadable, unsealed, or sealed for another place. | Check the backend and keys for that scope; other scopes are unaffected. |
| BARN-APPMIG-004 | A step's apply returned an error; nothing of it was committed. | The step failed, or tried to write the marker table. | Fix the step and run again. |
| BARN-APPMIG-005 | The step's group commit failed. | A store or group error; the inner BARN-MT code is in the source error. | Run again; the commit is idempotent. |
| BARN-APPMIG-006 | A marker row is not valid marker JSON. | A marker row without a spec hash. | The runner does not repair marker rows; inspect the row. |
| BARN-APPMIG-007 | The step list, app or scope is invalid. | Empty or duplicate step id; empty app or scope. | Fix the list. |
| BARN-APPMIG-008 | Lost the marker-version race more than 5 times. | Many runners on one scope. | Run again later. |
| BARN-APPMIG-009 | `seed_applied` named a step id the binary does not know. | A typo or a missing step. | Fix the id. |
| BARN-APPMIG-010 | A step tried to write the marker table. | `put` or `tombstone` on `appfs-migrations`. | Remove that write. Appears in the message of a BARN-APPMIG-004 error. |

## Object store

### BARN-STORE: object store client

**runink-objectstore error and event codes**

| Code | Event | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|---|
| BARN-STORE-001 | `idempotent_retry` | warn | A PUT carrying an idempotency key is being retried after an unknown outcome (`reason`: `transport`, `status_NNN`, S3 code). The retry reuses the SAME key, so the server answers with the ORIGINAL result. | Timeout, connection reset, 5xx, 421 (misdirected: leader moved), 503. | Nothing if it recovers. Repeated: check the objectd-ha `/status` and its `idempotent_hit` events for the same `idem` hash. |
| BARN-STORE-002 | `idempotent_retry_exhausted` | error | All attempts of a keyed PUT failed with an unknown outcome: the write MAY have committed. | Quorum lost, network partition. | Retry the operation with the SAME key (`PutOptions.idempotency_key`) once the cluster is healthy: the original result is returned. Do not generate a new key. |
| BARN-STORE-003 | (returned as `Error::Invalid`) | error | A caller-supplied key is not 1..=128 printable ASCII bytes, or the OS random source failed. | Bad key; no `getrandom`. | Fix the key. |
| BARN-STORE-004 | `idempotency_key_refused` | error | The server refused the key: 400 (`BARN-HA-120`, malformed) or 422 (`BARN-HA-121`, the key was used for a DIFFERENT request). | Key reused across operations. | One key per logical operation; fix the caller. |

### BARN-STORE: object server (objectd)

**runink-objectd error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-STORE-001 | A request failed with a 5xx (the client saw `InternalError`). The `request` event carries the request id; the event just before it has the cause. | error | A publish, read or sidecar failure (see 002, 008), a handler failure. | Find the earlier event with the same `req_id`. |
| BARN-STORE-002 | Publishing an object failed (write, rename, link or sidecar). The previous version, if any, is untouched. | error | Disk full or out of inodes, I/O error, permissions, a key that is a directory of another key (or the reverse). | Check free space and inodes on the data volume and the disk's health; `cause` has the errno. Counted in `objectd_publish_failures_total`. |
| BARN-STORE-003 | A bucket is not indexed because `OBJECTD_INDEX_MAX_KEYS` would be exceeded; its LIST walks the directory (the old, not linearizable behaviour). | warn | A very large bucket, or the bound set too low. | Raise `OBJECTD_INDEX_MAX_KEYS` (about 150 bytes of memory per key) if the host has the memory. |
| BARN-STORE-004 | `index_drift`: the self-check found the LIST index different from the disk and repaired it from the disk. `missing_in_index`, `extra_in_index`, `stale` count the differences; `sample_key_hashes` are `kind:sha256(key)[..16]`. | warn | Something other than this process changed the data directory (the Go objectd, a restore, a manual edit, a file copy), or a bug. | If you did not edit the directory, keep the flight recorder dump (`/.objectd/events`) and report it. |
| BARN-STORE-005 | `OBJECTD_LIST_MODE` is not `index` or `walk`; the server refuses to start. | error | Typo. | Set `index` (default) or `walk`. |
| BARN-STORE-006 | A request failed authentication. The client got the S3 error code and a generic message; the reason is in the `auth_failure_reason` debug event only (`OBJECTD_LOG=debug`), with the same `req_id`. | warn | Wrong key or secret, clock skew over 15 minutes, a malformed or expired signature, no credentials configured. | Re-run the client with the printed `x-request-id`, read that request's debug event. `objectd_auth_failures_total` rising without a deploy is a scan or a stale credential. |
| BARN-STORE-007 | A request was refused by the bucket or role policy (`access_denied`; `rule` says which). | warn | A key scoped to another bucket, a read-only role writing, an append-only bucket overwritten, `_log/` touched. | Check the credentials file for that access key (the event carries a hash of it). |
| BARN-STORE-008 | A sealed (seal_at_rest) object could not be opened or failed mid-read. | error | The KEK is missing or different, the payload was altered or truncated. | Check `OBJECTD_KEK_FILE`; compare with the KEK the bucket was written under. |
| BARN-STORE-009 | A deferred fsync of a relaxed-sync prefix failed. | error | Disk failure, full disk. | Check the disk; the last 2 s of relaxed-prefix writes may not be durable. |
| BARN-STORE-010 | `reseal-bucket` could not reseal an object. | error | Payload md5 does not match its ETag; disk error. | Read `cause`; re-run (sealed objects are skipped). |
| BARN-STORE-011 | The process stopped on a fatal error (the same text is printed as `objectd: <message>` and exit code 1, as the Go server does). A `flight_recorder_dump` precedes it. | error | A refusal at start (no credentials, bad KEK, port in use, bad TLS pair, locked data dir). | Read the message; it names the setting. |
| BARN-STORE-012 | An HTTP/2 connection was closed on a protocol error or a limit (`reason` is the RFC 9113 error code: header list over 64 KiB, too many client resets, frame size, compression). The `h2_conn_close` event carries `conn_id`, `peer_hash`, `streams`, `duration_ms`. | warn | A scanner or broken proxy; a client ignoring SETTINGS; a reset flood (rapid reset). | Find the `peer_hash`; if the reasons recur from one peer, block it. `objectd_h2_resets_total{origin,reason}` counts them. |
| BARN-STORE-013 | An HTTP/2 stream ended abnormally: the client broke it mid-request with a reason other than CANCEL (`h2_stream_error`, warn), or the server reset a response stream because the object could not be read to its end (`h2_stream_aborted`, error, INTERNAL_ERROR; the client sees a reset, never a short 200). | warn/error | A flaky network or proxy; a disk or sealed-object read failure mid-stream. | For `h2_stream_aborted` read the disk or BARN-STORE-008 event just before it. A client CANCEL is routine and logs at debug without a code. |

### BARN-HA, BARN-HA-MP, BARN-HA-SNAP, BARN-RAFT, BARN-NET: apply machine of the replicated store

**Emitted by the spike**

| Code | Severity | Event | Meaning | Likely causes | What to do |
|---|---|---|---|---|---|
| BARN-RAFT-001 | error | `proposal_failed` | No leader known for the whole request deadline. Nothing was proposed. | Election in progress, no quorum, node isolated. | Retry; look for `raft_leader_lost`, `raft_election_started`, `peer_unreachable`. Safe to retry: the command was not appended. |
| BARN-RAFT-002 | error | `proposal_failed` | The proposal was sent and did not return in time or errored. **The outcome is ambiguous**: it may still commit. | Leader lost its quorum, leader changed mid-flight, reply lost. | Do not assume failure. Read the key back (a minority leader's entry is discarded, a majority-committed one survives). Conditional puts: re-read, then re-decide. |
| BARN-RAFT-003 | error | `read_refused` | A linearizable read could not get a quorum-confirmed read index. | This node cannot reach the leader, or the leader lost its quorum. | Retry on a node in the majority; check `/status` `quorum` and `peers[].last_contact_ms`. |
| BARN-RAFT-004 | warn | `stale_read_refused` | An opt-in bounded-stale follower read was refused because the follower has not heard its leader within the bound. | Partition, slow leader, bound too tight. | Use a linearizable read, or wait for `peer_reachable`. The event carries `age_ms` and `bound_ms`. |
| BARN-NET-001 | warn | `peer_unreachable` | A peer link failed (logged once per outage per link; `peer_reachable` ends it). | Peer process down, link cut, mTLS failure (production). | Check the peer's `node_started`/`node_stopped` events and its `/status`; in production check the SPIFFE identity and certificate expiry. |

**Reserved for the production crate (not emitted by the spike)**

| Code | Area | Meaning |
|---|---|---|
| BARN-STORE-002 | disk | Disk above the high-water mark: new chunks refused. |
| BARN-CHUNK-001 | data plane | A chunk failed its sha256 on receive or on read. |
| BARN-CHUNK-002 | data plane | A chunk is under-replicated and repair failed. |
| BARN-GC-001 | gc | An orphan chunk was skipped because a proposal names it (the rule and the proposal id are in the event). |
| BARN-CFG-001 | config | Invalid or skewed configuration (for example `creds_hash` differs across nodes). |
| BARN-NET-002 | peer plane | A peer was rejected: wrong SPIFFE identity, wrong cluster, removed member or wire-version mismatch. |
| BARN-LIN-001 | self-check | The online linearizability probe saw a violation. |

**Phase 2 core: apply (area HA)**

| Code | Severity | Event | Meaning | Likely causes | What to do |
|---|---|---|---|---|---|
| BARN-HA-001 | error | `apply_failed` | The local objectd backend failed, or stored other bytes than the command carried. A local fault, never a decision. | Disk full or read-only, permissions, a hand-edited data directory. | Fix the disk, restart: replay resumes at the applied index. If other replicas applied the entry, this one must catch up, not skip. |
| BARN-HA-002 | error | `apply_failed` | The entry is a command version or tag this binary does not know, or a `ClusterVersion` above what it supports. | Rolling upgrade out of order (a new command was proposed before every voter ran the new binary). | Upgrade this binary. Never propose a new command before `ClusterVersion` committed (design 12.3). |
| BARN-HA-003 | error | `state_persist_failed` | The applied state blob could not be saved (`.objectd-ha/state`). | Disk full, permissions. | Free space; the log is intact and replay resumes from the last saved state. |
| BARN-HA-004 | error | `apply_failed` | The chunks of a manifest are not available on this replica. | Chunk plane lag, a lost chunk, a corrupt chunk (sha256 mismatch). | Repair or fetch the chunk from a peer (chunk plane), then restart; never skip the entry. |
| BARN-HA-005 | error | `apply_failed` | A snapshot or persisted state did not decode. | Corrupt state file, snapshot from an incompatible build. | Remove `.objectd-ha/state` on this replica and let it reinstall a snapshot. |

**Phase 2 core: refusals (deterministic; the same on every replica)**

| Code | Rule | Status | Meaning | What to do |
|---|---|---|---|---|
| BARN-HA-101 | `if_none_match_exists` | 412 | `If-None-Match: *` and the key exists in the replicated state. | Barn: re-read the head and retry the next version. |
| BARN-HA-102 | `if_match_mismatch` | 412 | `If-Match` etag differs from the replicated state. | Re-read, re-decide. |
| BARN-HA-103 | `if_match_missing` | 404 | `If-Match` on a key that does not exist. | Create it instead. |
| BARN-HA-104 | `log_key_put_if_absent_only` | 412 | A PUT to a `_log/` key that exists (`_log/` is create-only for every role). | The version is taken: advance. |
| BARN-HA-105 | `worm_overwrite` | 412 | Overwrite refused: append-only bucket (key not `mutable`) or `append` role. | Write a new key. |
| BARN-HA-106 | `immutable_overwrite` | 412 | `data/*`, `_checkpoint/<n>` keys never change; other content for an existing key. (Same content is a 200 `immutable_same_content`.) | Use a new key name. |
| BARN-HA-107 | `overwrite_refused_if_match` | 403 | `If-Match` on a key the principal may not overwrite. | Do not overwrite. |
| BARN-HA-108 | `role_cannot_write` | 403 | `ro` or `vacuum` role wrote, or a non-`rw` role created a bucket. | Check the access key's role. |
| BARN-HA-109 | `role_cannot_delete` | 403 | `ro` or `append` role deleted. | Check the access key's role. |
| BARN-HA-110 | `log_key_never_deleted` | 403 | Delete of a `_log/` key, by any role. | None: `_log/` is permanent. |
| BARN-HA-111 | `worm_delete` | 403 | `rw` delete in an append-only bucket. | Use the vacuum key under `vacuum_prefixes`. |
| BARN-HA-112 | `vacuum_outside_prefixes` | 403 | Vacuum role deleted outside the bucket's `vacuum_prefixes`. | Check the prefix patterns. |
| BARN-HA-113 | `bad_bucket_name` | 400 | Bucket name objectd would reject, clean to another name, or reserve. | Use a plain name. |
| BARN-HA-114 | `bad_key` | 400 | Key objectd would reject or clean (`..`, `//`, leading/trailing `/`, NUL, over 1024 bytes or a 255-byte component). | Send the canonical key. |
| BARN-HA-115 | `no_such_bucket` | 404 | The bucket was not created (replicated `CreateBucket`). | Create it. |
| BARN-HA-116 | `body_too_large_for_log` | 413 | Inline body over 256 KiB. | Send it as a manifest through the chunk plane. |
| BARN-HA-117 | `manifest_invalid` | 400 | The manifest does not decode or its etag is malformed. | Client/edge bug: report with the trace id. |
| BARN-HA-118 | `manifest_etag_mismatch` | 400 | The assembled chunks do not hash to the etag the leader claimed. | Edge bug or corrupt chunk: report with the trace id. |
| BARN-HA-119 | `path_conflict` | 409 | The key would be a file where a directory is needed, or the reverse. | Rename the key. |
| BARN-HA-120 | `bad_idempotency_key` | 400 | `x-runink-idempotency-key` is empty, over 128 bytes or not printable ASCII. | Fix the client. |
| BARN-HA-121 | `idempotency_key_reused` | 422 | The key was used for a different request. | Use a fresh key per logical request. |
| BARN-HA-122 | `bucket_policy_conflict` | 409 | The bucket exists with a different policy. | Policies are fixed at creation. |
| BARN-HA-123 | `bad_bucket_policy` | 400 | Empty pattern in `mutable` or `vacuum_prefixes`. | Fix the policy. |
| BARN-HA-124 | `too_many_keys` | 400 | Batch delete over 1000 keys. | Split the batch. |
| BARN-HA-125 | `cluster_version_too_low` | 409 | The command needs a newer committed cluster version. | Commit `ClusterVersion` first. |
| BARN-HA-126 | `cluster_version_downgrade` | 409 | `ClusterVersion` not above the committed one. | None. |
| BARN-HA-MP-001 | `no_such_upload` | 404 | The upload id is unknown for this bucket and key (completed, aborted, expired, or never started). | Start a new upload. |
| BARN-HA-MP-002 | `invalid_part` | 400 | `CompleteMultipartUpload` names a part that was not uploaded, whose ETag differs, or lists no parts. | Upload the missing part again, or list the parts you uploaded. |
| BARN-HA-MP-003 | `invalid_part_order` | 400 | The parts are not in ascending order, or a number is listed twice. | List each part once, ascending. |
| BARN-HA-MP-004 | `part_too_small` | 400 | A part other than the last is under 5 MiB. | Use parts of at least 5 MiB. |
| BARN-HA-MP-005 | `bad_part_number` | 400 | A part number is outside 1-10000. | Use 1-10000. |
| BARN-HA-MP-006 | `part_too_large` | 413 | A part is over 5 GiB (the edge's body limit usually bites first). | Use smaller parts. |
| BARN-HA-MP-007 | `too_many_uploads` | 400 | The group already holds 10000 open uploads. | Complete or abort old uploads; abandoned ones expire after 7 days. |
| BARN-HA-MP-008 | `bad_upload_id` | 400 | The upload id is not 32 lowercase hex characters (client/edge bug). | Report with the trace id. |
| BARN-HA-MP-009 | `upload_exists` | 409 | The proposer reused an upload id (edge bug). | Report with the trace id. |

**Snapshots: manifest + hard-link image**

| Code | Severity | Event | Meaning | Likely causes | What to do |
|---|---|---|---|---|---|
| BARN-HA-SNAP-001 | error | `snapshot_build_failed` | The hard-link image could not be built. | Data directory not writable, links across file systems, permissions. | Fix the directory; the log is kept, the leader retries. `object_hash` names the object. |
| BARN-HA-SNAP-002 | error | `snapshot_build_failed`, `snapshot_install_failed` | Free space below what the operation needs plus the reserve. | Full data volume. | Free space; an install keeps its staged part and resumes. |
| BARN-HA-SNAP-003 | error | `snapshot_install_failed` | The origin's image is not reachable or is gone (retried 5 times, resuming by offset). | Origin down, partitioned, or it evicted the image (`keep`, default 2). | Check the origin node; the leader sends a fresh snapshot. |
| BARN-HA-SNAP-004 | error | `snapshot_install_failed` (warn `snapshot_object_retry` first) | An object failed verification after 3 fetches. `object_hash` names it. | Corruption in transit, or a damaged file on the origin. | Check the origin's disk (`objectd-dr verify`) and the network path. |
| BARN-HA-SNAP-005 | error | `snapshot_install_failed` | The manifest does not decode, does not hash to its announced sha256, or names a path outside the data directory. | Snapshot from an incompatible build, corruption. | Upgrade this binary; if it repeats, the origin is suspect. |
| BARN-HA-SNAP-006 | error | `snapshot_install_failed` | Staging, publishing or swapping failed on this node's disk. | Permissions, full or read-only volume. | Fix the disk and restart: staged objects resume. |
| BARN-HA-SNAP-007 | error | (returned to the caller) | A chunk was written out of order or the stream ended early. | Caller bug. | Continue from `resume_at`. |
| BARN-HA-SNAP-008 | error | `snapshot_durable_failed` | The snapshot manifest could not be made durable on this node (the Raft log is kept, not purged). | Full or read-only Raft directory. | Fix the disk; the next snapshot retries. |

### BARN-HA-NODE, BARN-VOL: replicated node and volumes

**objectd-ha error codes (`BARN-HA-NODE-NNN`)**

| Code | Meaning | Likely causes | What to do |
|---|---|---|---|
| BARN-HA-NODE-001 | Configuration is unusable. | a missing or malformed environment variable or flag; an inline threshold above the core's 262144; a node id not in the node list | Fix the value named in the cause. Flags override environment variables. |
| BARN-HA-NODE-002 | The data directory cannot be used. | another objectd-ha process holds `.objectd-ha/lock`; the directory is read-only or belongs to another cluster or node | Stop the other process or use the right directory. |
| BARN-HA-NODE-003 | The Raft storage or the node did not open. | wrong KEK, damaged log, full disk (read the `BARN-RAFT-nnn` event before this one) | Follow that code's action. Never edit the log. |
| BARN-HA-NODE-004 | The peer TLS identity is missing or invalid. | `<tls-dir>/ca.crt`, `<replica>.crt` or `<replica>.key` absent or unreadable; no single SPIFFE URI SAN; expired leaf | Fix the Secret; the files are reloaded when they change. |
| BARN-HA-NODE-005 | A listener could not bind. | port in use; address family not allowed (internal IPv6 first, IPv4 only with `OBJECTD_HA_ALLOW_IPV4`) | Fix the address or free the port. |
| BARN-HA-NODE-006 | A peer name did not resolve to an allowed address (event, once per outage). | the headless Service has no record for the pod yet; the answer is a public address | Check the Service and the pod; it retries every refresh interval. |
| BARN-HA-NODE-007 | Bootstrap refused. | an even voter count; this node is not in the initial member list | List an odd number of voters, including this node. |
| BARN-HA-NODE-008 | A membership change was refused or failed. | even voter count after the change; not the leader (HTTP 421); node not a learner yet; a change already in progress; the learner did not catch up in 120 s | Read the cause; retry on the leader. A replaced voter's id is never reused. |
| BARN-HA-NODE-009 | An admin request was not signed with the cluster admin key. | the client runs with another KEK file or cluster name; clock skew over 30 s | Run the command with the node's `--kek-file` and `--cluster`. |
| BARN-HA-NODE-010 | A large-object write did not reach a chunk quorum; nothing was proposed. | fewer than a majority of voters reachable on the peer plane; disk full on peers | Check `peer_unreachable` events and `/status`; retry. Orphan chunks are collected later. |
| BARN-HA-NODE-011 | Forwarding a write to the leader failed on the peer stream. | the leader changed or is unreachable; reply too large | Retry; the edge already retried once if nothing had been proposed. |
| BARN-HA-NODE-012 | Leader transfer did not complete. | no other voter caught up; the target is partitioned | On stop the node continues stopping and the group elects a leader. |
| BARN-HA-NODE-013 | The node has no membership yet. | first start of a node that was neither initialised nor added | Run `objectd-ha init`, `serve --cluster-file`, or `join --seed`. |
| BARN-HA-NODE-014 | The operation is not supported by the replicated core yet. | an operation the core has no command for | See the cause. |
| BARN-HA-NODE-016 | A chunk garbage-collection round failed on this node. | unreadable chunk directory, disk error | Check the disk; the round is idempotent and the next one repeats it. |
| BARN-HA-NODE-017 | A large object could not be read: no replica serves an intact copy of one of its chunks. | peers down, chunk lost on every replica | Bring peers back; see `chunk_unavailable`; restore from backup if lost. |
| BARN-HA-NODE-018 | A multipart upload part did not reach a chunk quorum. | fewer than a majority of voters answered the chunk push | Nothing was committed: retry the part (UploadPart is idempotent per part number). |
| BARN-HA-NODE-019 | Serving a snapshot image to a peer failed (`image_not_held`, `image_read_failed`, `image_serve_failed`). | the image was evicted (more than `OBJECTD_HA_SNAPSHOT_KEEP` newer ones) or this node restarted (images do not survive a restart); a disk read error; the peer closed the stream | The puller asks another replica, or the leader sends a fresh snapshot. If `image_read_failed` repeats, check the disk under `.objectd-ha/snap`. |
| BARN-HA-NODE-020 | Pulling a snapshot image from a replica failed (`image_pull_failover`). | the origin restarted or was killed (its images are gone); a peer link reset; the stream byte budget ran out | The pull reopens a stream and resumes by offset; with the origin gone the install fails (BARN-HA-SNAP-003) and restarting this node resumes the staged objects while the new leader sends its own snapshot. |
| BARN-HA-NODE-021 | The snapshot trigger or the log purge was refused by Raft (`snapshot_trigger_failed`, `log_purge_failed`). | Raft is stopping or hit a fatal storage error | Read the BARN-RAFT-nnn and BARN-HA-nnn events before this one; restart the node. |
| BARN-HA-NODE-022 | A sealed object names a KEK this node does not hold. Nothing is served. | the bucket was sealed under another KEK, or the KEK file is the wrong one | Mount that KEK as `OBJECTD_KEK_FILE`, or list it in `OBJECTD_KEK_RETIRED_FILES` (rotation). Never fall back to plaintext. |
| BARN-HA-NODE-023 | A sealed object or chunk failed authentication, or an object of a sealed bucket is not sealed. Nothing from it is served. | tamper, truncation, chunk swapped with another chunk, object, bucket or key, a damaged replica | The chunk plane fails over to another replica when a copy is bad; if every copy fails, restore from a snapshot or DR copy. |
| BARN-HA-NODE-024 | The bucket exists in the replicated state without `seal_at_rest` but the credentials mark it sealed. | `seal_at_rest` added to a bucket that already holds plaintext | A bucket is sealed from creation: create a new sealed bucket and copy the objects through the S3 API. |
| BARN-HA-NODE-025 | A sealed body could not be sealed or staged on the chunk plane. Nothing was committed. | see the cause | Retry; check peers. |
| BARN-HA-NODE-026 | A Raft timing or circuit-breaker setting is out of range or inconsistent. The node did not start. | `OBJECTD_HA_RAFT_HEARTBEAT_MS` outside 5..=10000; `OBJECTD_HA_RAFT_ELECTION_MIN_MS` below 4 x the heartbeat; `OBJECTD_HA_RAFT_ELECTION_MAX_MS` not above the min or above 120000; `OBJECTD_HA_BREAKER_THRESHOLD` outside 1..=1000; `OBJECTD_HA_BREAKER_MAX_MS` outside 100..=300000 | Fix the value named in the cause. Voters may differ in their election timeouts; the heartbeat must stay below a quarter of every voter's `election_min`. |
| BARN-HA-127 | A plaintext body reached the log for a sealed bucket (refused by apply). | a client of the core API bypassing the node | Seal before proposing; use the node. |
| BARN-HA-128 | A sealed bucket needs the chunk plane (a replica without one refuses). | test or misconfigured store | Run the node binary. |
| BARN-HA-129 | A plain (non re-sealed) Complete reached apply for a `seal_at_rest` bucket (501). | a client of the core API bypassing the node | The node re-seals sealed uploads at Complete; use the S3 edge. |

**Volume codes (`BARN-VOL-NNN`)**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-VOL-001 | A volume header is unreadable, unsupported or its signature does not verify; the volume is refused (event `volume_refused`) | error | edited or damaged header; signed under another KEK; a medium from elsewhere | Do not use the medium. Re-create it with `volume add` on an empty directory if its data is expendable |
| BARN-VOL-002 | The volume belongs to another cluster or node; refused | error | a stick moved between nodes or clusters | Use an empty directory; to move capacity between nodes drain and remove it first |
| BARN-VOL-003 | A volume went offline (`volume_offline`; `rule` = `device_gone`, `mount_missing`, `mount_changed`, `header_missing`, `volume_swapped`, `io_error_threshold`) | error | unplugged, card ejected, device died, remounted elsewhere | Check cable, card, `findmnt`, `dmesg`. It returns by itself, is scrubbed, then takes writes again. Chunks it held are served from other replicas |
| BARN-VOL-004 | One I/O error on a volume (`volume_io_error`); offline after `error_threshold` in a row | warn | failing media or controller, filesystem remounted read-only | Check the device (`dmesg`, SMART) |
| BARN-VOL-005 | A fill watermark changed (`volume_watermark_crossed`, `volume_out_of_space`): 90 percent warns, 95 stops new chunks, 98 is read-only | warn / error | the volume or its quota filled | Add a volume (`volume add`), free space or raise the quota |
| BARN-VOL-006 | No volume can take a chunk (`chunk_write_refused`, `drain_blocked`); nothing was written | error | every volume full, offline, draining or over budget | Add capacity; the caller sees the write fail and quorum logic decides |
| BARN-VOL-007 | A chunk failed its checksum or seal and was set aside in `quarantine/` (`chunk_quarantined`); a replica repairs it | warn | bit rot, a bad sector, a medium dying, tampering | If it recurs on one volume, replace the media |
| BARN-VOL-008 | The filesystem or layout is unusable (probe failed: create, rename over an existing file, 4 GiB file limit) | error | read-only mount, unsupported filesystem, chunk size above FAT32's limit | Use ext4, xfs, btrfs, exFAT or FAT32 on a healthy device |
| BARN-VOL-009 | The volume registry is damaged or its signature does not verify; the node does not start | error | hand-edited `volumes.json`, restored under another KEK | Restore `volumes.json` from backup; the node never guesses its volumes |
| BARN-VOL-010 | An operator command was refused (adopting a directory that is non-empty, carries a header, overlaps a volume, is not absolute or not mounted separately; removing a volume that is not drained; draining the node's own directory) | warn | operator error | Read the cause; nothing was changed |
| BARN-VOL-011 | The daily write budget of a removable volume is used up (`volume_write_budget_exhausted`) | warn | heavy ingest onto a stick | Wait for the next UTC day or raise `--budget-bytes-day` |
| BARN-VOL-012 | A drain, rebalance or cold-tier move failed (`drain_step_failed`, `rebalance_step_failed`, `cold_tier_move_failed`) | warn | target full or failing, source unreadable | Retried every pass; see the cause |
| BARN-VOL-013 | Proactive repair of chunks lost with a volume (`volume_repair_queued`, `volume_repair_unknown`, `volume_repair_gave_up`) | warn / error | a volume vanished or was refused; a chunk no replica can serve or no volume can take | Wait: chunks are rewritten from other replicas at `OBJECTD_HA_VOLUME_REPAIR_PER_S` after the grace `OBJECTD_HA_VOLUME_REPAIR_GRACE_S`; a returning volume cancels the queue. For `gave_up` run an explicit `repair` over the manifests or bring the volume back |

### BARN-EDGE: S3 edge

**Error codes of runink-objectd-ha-edge**

| Code | Severity | Event | HTTP | Meaning | Likely causes | What to do |
|---|---|---|---|---|---|---|
| BARN-EDGE-001 | warn | `request_refused` | 4xx | Refused at admission by runink-objectd's rules: signature, key, clock skew, bucket scope, role, path. The S3 error code is in the body. | Wrong secret, skewed clock, key not scoped to the bucket, read-only role writing. | Check the access key and the S3 `Code`. Not retryable as is. |
| BARN-EDGE-002 | warn | `request_rejected` | 400 | Malformed request: body over the edge's limit, payload hash or aws-chunked framing failed, bad `x-runink-consistency`. | Client bug, truncated upload, body larger than `max_body`. | Fix the request; large objects use multipart. |
| BARN-EDGE-003 | error | `request_failed` | 503 | A write was refused because there is no leader or quorum. Retry-safe. | Election running, quorum lost, node isolated. | Retry; check `/status` `quorum` and `peers[].last_contact_ms`. |
| BARN-EDGE-004 | error | `request_failed` | 503 | **Write outcome unknown**: the proposal or forward was sent and no answer came. It may still commit. `x-runink-outcome: unknown`. | Leader lost its quorum mid-flight, reply lost, timeout. | Do not assume failure: read the key back, then decide. Conditional puts: re-read first. |
| BARN-EDGE-005 | warn | `stale_read_refused` | 503 | An opt-in bounded-stale read was refused: this replica is further behind the leader than `x-runink-max-stale-ms`. Never served silently. | Partition, slow leader, bound too tight. | Read linearizably, or wait; the event carries `age_ms` and `bound_ms`. |
| BARN-EDGE-006 | error | `request_failed`, `forward_failed` | 503 | No stable leader: the forward could not reach it, or leadership changed, and the one retry failed too. Retry-safe. `x-runink-outcome: not-applied`. | Leader change in progress, leader down. | Retry shortly; look for `raft_leader_changed` in the replicator's events. |
| BARN-EDGE-007 | warn | `forward_refused`, `forward_failed` | 403 | An internal forward was refused (bad signature, clock skew over 30 s, hop count, or a leader refusing ours). | The internal secret differs between nodes, clocks differ, or someone is calling `/_edge/forward` directly. | Compare the cluster's internal secret on both nodes; check clocks; check who can reach the edge port. |
| BARN-EDGE-008 | error | `request_failed` | 503 | A linearizable read could not get a quorum-confirmed read index. | This node cannot reach the leader, or the leader lost its quorum. | Retry on a node in the majority. |
| BARN-EDGE-009 | error | `request_failed` | 500 | An internal failure: the replicator returned an error that is not a quorum or leadership matter, or a handler panicked. | A bug, a full disk under the replicator. | `GET /events` for the flight recorder; see the replicator's own events. |

### BARN-RAFT: sealed write-ahead log

**runink-raft-kit error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-RAFT-001 | A WAL record that is not the torn tail failed its framing or checksum (or sits in an earlier segment). Recovery stops; it never reads past it. | error | disk or memory fault, bit rot, someone edited a segment | Do not edit the log. Replace the node: remove it from the group and re-add it empty so it catches up from the leader. |
| BARN-RAFT-002 | The manifest lists a segment file that is missing or unreadable. | error | a segment was deleted by hand, a restore from a partial backup | Restore the file from backup, or re-add the node empty. |
| BARN-RAFT-003 | A record or file did not open under this node's key. | error | wrong KEK, wrong cluster name, tampered bytes | Check the node KEK and cluster id. Retired KEKs open but never seal. |
| BARN-RAFT-004 | The volume is full. The failed write was rolled back; nothing was corrupted. The node stops accepting proposals (the storage error is fatal to the Raft core) and `disk_full` is logged. | error | data volume out of space or quota | Free space, restart the node. Alert on `barn_raft_disk_full_total` and on free space before it gets here. |
| BARN-RAFT-005 | An I/O call failed. After a failed fsync the store refuses all further writes (the kernel may have dropped the dirty pages, so a retry could lie). | error | failing disk, controller or filesystem error | Check `dmesg` and the volume. Restart the node: recovery re-validates the log from disk. |
| BARN-RAFT-006 | A purge was requested that no durable snapshot covers. Refused, nothing changed. | error | an ordering bug in the caller | File a bug with the event: it carries `raft_index` and the newest snapshot index. |
| BARN-RAFT-007 | An append that would leave a gap or an overlap in the log. Refused. | error | a bug, or a damaged peer stream | Do not retry blindly; see the `expected` and `got` indexes in the message. |
| BARN-RAFT-008 | A snapshot file failed validation (framing, seal, size or hash). It is ignored; the store uses an older snapshot or asks the leader for one. | warn | torn or damaged file, wrong key | Nothing, unless every snapshot is bad and the log was purged: then re-add the node. |
| BARN-RAFT-009 | A snapshot install was refused: offset, size or hash mismatch. The partial file is discarded; the previous snapshot is untouched. The message names the offset the sender must resume from. | warn | sender restarted, lost chunk, corrupted stream | The sender restarts the install from the reported offset. |
| BARN-RAFT-010 | The data directory belongs to another cluster, node or key. | error | wrong directory mounted, wrong `cluster` or node id, wrong KEK | Use the right directory and key. |
| BARN-RAFT-011 | A record is larger than `max_record_bytes`. Refused. | error | oversized proposal | Raise the limit or send large objects over the data plane, not the log. |
| BARN-RAFT-012 | The store stopped after an earlier fatal I/O error (the first one is in the message). | error | see the first error (usually BARN-RAFT-005) | Restart the node. |
| BARN-RAFT-013 | Configuration is unusable. | error | a value out of range | Fix the value named in the message. |
| BARN-RAFT-014 | The vote file did not open. | error | wrong key, damaged file | The vote cannot be trusted: re-add the node empty. |

### BARN-NET: peer transport

**Codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-NET-001 | TLS identity or material problem (handshake refused, own leaf expired, bad PEM, bad SPIFFE URI SAN) | error/warn | leaf expired or not yet valid; leaf lives over 24 h; chain does not reach our CA bundle; SPIFFE id not on the allowlist; leaf has more than one SAN | read `rule` on the `peer_rejected` event (`spiffe_not_allowed`, `chain_invalid_or_expired`, `leaf_ttl_too_long`, `leaf_identity_malformed`, `no_or_bad_client_certificate`); check the issuer is running and both nodes trust the same CA bundle |
| BARN-NET-002 | Address refused by policy | error | IPv4 or a global address while `allow_ipv4` is off; hostname instead of an address | use `[ipv6]:port` loopback/ULA/link-local, or enable the IPv4 failsafe for internal IPv4 only |
| BARN-NET-003 | Socket or stream I/O failure | warn | peer down, reset, or unreachable; fd limit on accept | check the peer process and the network; compare `peer_connect_failed` and `circuit_open` |
| BARN-NET-004 | Deadline expired | warn | slow or partitioned peer; handshake timeout | see `rpc_slow`, the peer's own `elapsed_ms`; raise `rpc_timeout_cap` only after finding the cause |
| BARN-NET-005 | Frame over the size cap (refused before it was read) | warn | a large object sent through the control plane | send bulk data on a data-plane stream; raise `max_frame` only deliberately |
| BARN-NET-006 | Protocol violation (undecodable message, wrong wire version, unknown frame kind, malformed stream request) | warn/error | version skew between nodes; a non-peer speaking to the port | compare versions on both nodes; the connection was closed |
| BARN-NET-007 | No address for the peer | debug | node not in the address book yet | `AddressBook::set` for the node id |
| BARN-NET-008 | Circuit open: calls to this peer fail fast | debug | `breaker_threshold` consecutive failures | nothing to do; it probes again with growing delay (`breaker_base` to `breaker_max`); fix the underlying 003/004 |
| BARN-NET-009 | Peer refused the hello, or an identity pin mismatched | warn | different raft group name; node not a member; address book pins another SPIFFE id | read `rule` (`cluster_mismatch`, `spiffe_pin_mismatch`, `admission: ...`, `wire_version`) and the peer's own `peer_rejected` event with the same `trace_id` |
| BARN-NET-010 | The peer's handler failed the request | error | the local raft instance refused or is shutting down | read the peer's `rpc_handler_failed` event with the same `trace_id` |
| BARN-NET-011 | Data-plane stream over its byte budget | warn | the transfer is larger than the granted budget (the smaller of the request and the peer's `stream_max_bytes`) | open a new stream per object/range, or raise the cap deliberately; see `data_stream_limit_exceeded` |
| BARN-NET-012 | A bounded resource is exhausted | warn | `server_max_conns` reached; outbound stream or connection permits all in use | find the connection leak or raise the cap; see `peer_rejected` rule `server_connection_cap` |
| BARN-NET-014 | Certificate rotation refused (previous material kept) | error | half-written or invalid PEM; CA bundle empty; leaf without a valid SPIFFE SAN | fix the files; the node keeps serving on the old leaf until it expires, so act before expiry |
| BARN-NET-015 | Snapshot refused by the receiver | warn | snapshot over `max_snapshot_bytes`; resume with a different total; partial expired | the sender restarts from offset 0 by itself; raise the cap if the state legitimately grew |
| BARN-NET-016 | The local snapshot source could not be read | warn | state machine snapshot storage fault | check the state machine's snapshot file/disk; the peer is not penalised by the breaker |

### BARN-CHUNK, BARN-GC: chunk data plane

**runink-objectd-chunks error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-CHUNK-001 | A chunk did not reach its write quorum (event `object_write_failed`, preceded by `chunk_replica_failed` per replica) | error | Too many replicas down, partitioned or out of disk | Read the `chunk_replica_failed` events with the same `trace_id`; restore the peers; retry. Stored chunks are unreferenced orphans for gc |
| BARN-CHUNK-002 | One replica failed to store a chunk or an I/O/transport error (`chunk_replica_failed`, `read_failover` reason `unreachable`) | warn | Peer down, network cut, disk full, permissions | Check the node named in `node_id`, its disk and reachability |
| BARN-CHUNK-003 | A replica returned bytes whose hash or size does not match the chunk id (`corrupt_chunk_detected`) | warn | Bit rot, truncated file, bad disk | The replica is listed for `heal`; check that disk if it recurs |
| BARN-CHUNK-004 | A replica could not serve a chunk (`read_failover`), or no replica could (`chunk_unavailable`, error) | warn / error | Chunk missing on that node; for `chunk_unavailable` every reachable copy missing or corrupt | Bring replicas up, run `repair`; if lost, restore from backup |
| BARN-CHUNK-005 | The whole-object digest of a full read differs from the manifest | error | Manifest does not match its chunks | Check the manifest source and any manual chunk edits |
| BARN-CHUNK-006 | A repair or heal copy could not be written (`repair_failed`) | warn | Target replica down or full | Fix the target, run `repair` again (idempotent) |
| BARN-CHUNK-007 | No reachable replica holds an intact copy during repair (`chunk_lost`) | error | Data loss on all reachable replicas | Restore from backup; bring down replicas back |
| BARN-CHUNK-008 | The object source or sink failed mid-transfer (`object_write_failed`/`object_read_failed`) | error | Client disconnected | Retry from the client; orphans are collected by gc |
| BARN-CHUNK-009 | Invalid write options (chunk size, quorum, replica set, in-flight) | error | Caller bug or bad config | Fix the options |
| BARN-CHUNK-010 | Read range outside the object | error | Caller asked past the end | Fix the range |
| BARN-CHUNK-011 | Manifest bytes damaged or from an unsupported version | error | Corrupt manifest, newer writer | Check the manifest source and versions |
| BARN-GC-001 | gc could not list the chunk store (`gc_failed`) | error | Disk or permission problem | Check the chunk directory; the run is safe to repeat |
| BARN-GC-002 | gc could not delete a chunk (`gc_failed`) | error | Disk or permission problem | As above; chunks deleted before the failure are reported in `deleted_before_failure` |

### BARN-CHUNK-NET: chunk streams

**runink-objectd-chunks-net error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-CHUNK-NET-001 | The sender could not open a chunk stream (`chunk_stream_open_failed`; `net_error_code` is the raft-net code) | warn | Peer down, circuit open, not in the address book, SPIFFE id not allowed | Read the raft-net events with the same `trace_id` (`peer_connect_failed`, `circuit_open`, `peer_rejected`); the write continues if quorum is still met |
| BARN-CHUNK-NET-002 | The receiver refused an unknown stream purpose (`chunk_stream_refused`) | error | Version skew; a misrouted stream | Compare versions; the supported purposes are `chunk_send`, `chunk_fetch`, `chunk_has` |
| BARN-CHUNK-NET-003 | A chunk outside the size limit was refused: by the sender before sending, or by the receiver before reading the bytes | warn / error | Write options' chunk size above a node's `max_chunk` | Align the chunk size and `max_chunk` on every node |
| BARN-CHUNK-NET-004 | A stream failed mid-transfer: timeout, reset, early close or byte budget exceeded (`chunk_stream_failed`, or `chunk_stream_closed` with outcome `failed`) | warn | Stalled or crashed peer, network cut | Check the peer's `chunk_stream_*` events with the same `trace_id` |
| BARN-CHUNK-NET-005 | The peer is authenticated but not admitted to chunk streams (`chunk_stream_refused`) | warn | Node no longer a member | Check membership and the admission rule |
| BARN-CHUNK-NET-006 | The received bytes do not hash to the chunk id; nothing was stored and the sender got `hash_mismatch` | warn | Corruption in transit or on the sender's disk | Check the sender's disk; the write retries on other replicas |
| BARN-CHUNK-NET-007 | The receiver's local chunk store failed (`chunk_store_failed`) | error | Disk full, permissions, bad disk | Check disk health and free space on that node |

### BARN-DR: disaster-recovery archives

**objectd-dr error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-DR-001 | I/O error (read, write, fsync, rename, link) | error | Disk full, permissions, wrong path, data dir on a different filesystem than expected | Read `cause`; fix the path or space; export and restore are safe to re-run |
| BARN-DR-002 | KEK problem: file unreadable, wrong mode (want 0400), not base64 of 32 bytes, or the archive was sealed by another KEK (KEK id differs) | error | Wrong or missing KEK file | Use the KEK file the export used; the KEK travels to the DR site by its own path |
| BARN-DR-003 | Archive framing/seal failure: a frame failed authentication, bad magic, impossible frame length, frame out of order | error | Bit rot, truncated copy, tampering, not an archive | `object` names the object whose frames failed (empty for the manifest); fetch another copy of the archive |
| BARN-DR-004 | An object's bytes do not match the sha256 or size in the manifest | error | Disk fault under the image during export, corrupt archive | `object` names it; re-export from a healthy source, restore from another copy |
| BARN-DR-005 | Manifest invalid: not JSON, unsupported format, incomplete entry, bad sha256, not strictly ordered by (bucket, key) | error | Corrupt archive or newer writer | Use another copy; upgrade objectd-dr if the format is newer |
| BARN-DR-006 | Archive chain broken: a parent incremental is missing or out of order, the chain does not start at a full archive, or an archive is not part of the chain | error | A lost or deleted incremental; mixed chains | The message names the archive and the sequence it needs; recover that file. Nothing was written |
| BARN-DR-007 | Restore or drill refused: target not an empty directory | error | Restoring over live data | Use an empty or new directory; nothing was written |
| BARN-DR-008 | Data directory unusable (not a directory) or holds a non-UTF-8 file name (warn, file skipped) | error / warn | Wrong path | Pass the objectd data root |
| BARN-DR-009 | An interrupted export could not be continued (no image, partial unreadable); it starts over with a fresh image | warn | Image removed, partial damaged before its manifest was complete | None needed; the new export is complete |
| BARN-DR-010 | An object kept being replaced while it was linked (8 attempts); the image holds the last version linked, complete but possibly older than live | warn | A key rewritten continuously | None needed for correctness; the next incremental picks up the newer version |
| BARN-DR-011 | Drill or restore result differs from the manifest or the live tree (bytes, ETag, mtime, sidecar, missing or extra object) | error | Restore does not reproduce the data, filesystem without ns mtimes | Do not rely on the archive; `object` names the first difference |
| BARN-DR-012 | Archive truncated (ends inside a frame, or the end frame is missing) | error | Export still running or killed, partial copy | Re-run the export (it resumes), or copy the archive again |
| BARN-DR-013 | Usage error: missing or conflicting flags, output exists | error | Command line | See `objectd-dr` usage |
| BARN-DR-014 | Export stopped by fault injection (tests) | error | Test harness | Run the same command again to resume |

### BARN-MIG: data directory check and import

**runink-objectd-migrate error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-MIG-001 | A path was not given explicitly, does not exist, is `/` or not a directory, or scratch is not empty / overlaps the data directory. Exit 2. | error | Missing argument; typo; scratch inside the data dir. | Pass the objectd data directory explicitly; pass an empty scratch outside it. |
| BARN-MIG-002 | The directory does not look like an objectd root, or has symlinks / unreadable entries. | warn | Wrong directory; permissions. | Pass the directory objectd serves; read as the objectd user; remove symlinks. |
| BARN-MIG-003 | Corrupt sidecar (not a JSON object with an etag). | FAIL | Torn write, manual edit, disk damage. | Move the sidecar aside (objectd recomputes the etag); re-run inspect. |
| BARN-MIG-004 | Orphan sidecars (no payload). | warn | Interrupted delete or restore. | Delete them before M2 so learners do not pull them. |
| BARN-MIG-005 | Open multipart uploads / unknown entries under `.objectd-mp`. | warn | Clients that never completed or aborted. | Let clients finish or abort; leftovers are not carried to the replicated store. |
| BARN-MIG-006 | Hard links unsupported or untestable on this filesystem. | FAIL / warn | tmpfs-like or network FS; read-only mount. | Use a filesystem with hard links, or budget a full copy. |
| BARN-MIG-007 | Not enough free space (10% of data with hard links, else 100%), or free space unreadable. | FAIL / warn | Full volume. | Grow the volume or free space before M1. |
| BARN-MIG-008 | `.objectd-lock` is held (shared = running objectd, exclusive = reseal-bucket), or marker refused because of it. | warn / FAIL | A server is running. | Stop objectd before `marker add/remove`; wait out reseal-bucket. |
| BARN-MIG-009 | `.objectd-ha` holds HA state beyond the marker (identity, WAL); `marker remove` refused. | warn | The directory was run by the replicated objectd. | Roll back with the objectd-ha procedure, never by deleting state here. |
| BARN-MIG-010 | WORM / append-only / seal settings not checked, or the credentials file is unusable. | warn / FAIL | No `--credentials`; wrong file mode or syntax. | Pass `--credentials`; fix mode (0600/0440) and JSON. |
| BARN-MIG-011 | Two directories differ (only_in_source, only_in_destination, type, size, bytes, etag, mtime). | FAIL | Incomplete or lossy copy (no `-p`), corruption, concurrent writes. | Re-copy with mtimes preserved; stop writers; `--show-keys` to list. |
| BARN-MIG-012 | The rehearsal drill failed a step. | FAIL | Copy unfaithful, the single-node objectd cannot open or serve the directory, the tree changed. | Read the failing check; fix; rehearse again. |
| BARN-MIG-013 | Marker add/remove failed to write or verify. | error | Permissions, disk full. | Check the directory permissions and space. |
| BARN-MIG-014 | Payloads without sidecars or stale sidecars. | warn | Files placed by hand; edits outside objectd. | HEAD each object once so objectd rewrites the sidecar. |
| BARN-MIG-015 | Sealed (seal_at_rest) payloads present. | warn | Sealed buckets. | Distribute the same KEK to every node before M2. |
| BARN-MIG-016 | Usage error: unknown option or subcommand, even or invalid `--nodes`. Exit 2. | error | Typo; 2 or 4 voters. | Use 1, 3 or 5. |
| BARN-MIG-017 | Stray top-level entries or `.objectd-tmp` leftovers. | warn | Files dropped in the data dir; crash leftovers. | Remove them (objectd stopped). |
| BARN-MIG-018 | `--deep`: a sidecar etag differs from the md5 of the bytes. | FAIL | Bit rot, edited payload. | Restore the object from backup before cloning it. |
| BARN-MIG-019 | `import`: `seal_at_rest` objects (sidecar `sealed`, or an `RNKSEAL` payload) in the source and no `--kek-file`; nothing was written. | FAIL | Sealed buckets. | Pass `--kek-file` (OBJECTD_KEK_FILE format) and `--destination-seals`: the importer decrypts and the destination node seals again. |
| BARN-MIG-020 | `import`: corrupt source object (fresh sidecar disagrees with the bytes: etag at equal size and mtime, or size). | FAIL | Bit rot, truncation, an edit. | Restore the object from backup or move its sidecar aside; re-run. |
| BARN-MIG-021 | `import`: the destination holds different bytes under the key, or its policy (WORM, `_log/`, role) refuses the write. | FAIL | Another writer; `_log/` and append_only keys are never replaced. | Inspect the destination; never overwrite `_log/` or WORM keys. |
| BARN-MIG-022 | `import`: destination unreachable, credentials refused, no leader, multipart refused (409: cluster version 2 not raised). | FAIL | Wrong endpoint or key; election in progress. | Check endpoint, credentials, `/status`; re-run resumes. |
| BARN-MIG-023 | `import`: the read-back of an object differs from the source (size, sha256, or ETag not the md5). | FAIL | A faulty destination. | Check the cluster, then re-run. |
| BARN-MIG-024 | `import`: imported keys missing from the destination LIST. | FAIL | Index not applied or a stale read. | Do not cut over; check the cluster events. |
| BARN-MIG-025 | `import`: a source file unreadable or changed while it was imported. | FAIL | Writers still running on the source. | Stop writers; re-run. |
| BARN-MIG-026 | `import`: open multipart uploads or symlinks in the source are not imported. | warn | Clients that never completed uploads. | Let clients finish or abort before the cutover. |
| BARN-MIG-027 | `import`: checkpoint or manifest path unusable or inside the source; a real run without a checkpoint. Exit 2. | error | Wrong path. | Use a writable file outside the data directory. |
| BARN-MIG-028 | `import`: ETag or content type differs on the destination (bytes verified identical). | warn | A multipart object whose original part layout was not found. | Informational; clients using ETag equality should re-read it. |
| BARN-MIG-029 | `import`: stopped early (`--max-objects`); objects not reached. | FAIL | A staged run. | Re-run without the limit; the checkpoint resumes. |
| BARN-MIG-030 | `import`: a sealed source object cannot be opened: KEK unusable, written under a different KEK, failed authentication (corrupt, or moved to another key). Checked for every sealed object BEFORE the first write. | FAIL | Wrong KEK file; bit rot. | Give the KEK the source was sealed under; restore corrupt objects from backup. |
| BARN-MIG-031 | `import`: a sealed object is larger than `--sealed-max-put-mib` (default 128). The node has no sealed multipart yet, so a sealed object is one PUT. | FAIL | Large sealed objects. | Raise the limit within the node's max-object-bytes, or keep the bucket on single-node objectd. Nothing is written. |
| BARN-MIG-032 | `import`: a sealed run needs an https endpoint (or loopback) because plaintext travels, and `--destination-seals` confirming the destination buckets are `seal_at_rest` in the cluster credentials. | FAIL | Cleartext http to a remote host; unconfirmed destination policy. | Use https; check the cluster credentials, then pass the flag. |

### BARN-OUT: outcome and audit tables

**barn-outcomes error codes**

| Code | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|
| BARN-OUT-001 | warn | a field is empty, over 256 bytes (4096 for audit fields), or outside its alphabet (digests are lowercase hex); the field is named | producer bug; a wrong table handed to a log type | fix the producer; the line was refused before any write |
| BARN-OUT-002 | warn | the line is not accepted JSON: not JSON, wrong type, missing, duplicate or UNDECLARED field, over the size cap | a producer adding a field (only declared fields are stored), a hand-written line | encode with the app's own encoder; to add a field, change the schema in docs/design/barn-outcomes.md first |
| BARN-OUT-003 | warn | the key is owned by different content (put-if-absent: the first writer wins, nobody overwrites) | a replay with changed content, a reused consent `event_id`, an audit chain fork | replay the original event, or use a new id; investigate a fork with `barn_meta.log` |
| BARN-OUT-004 | warn | an outcome with raw text was refused: the consent policy answered no | persona not opted in, or withdrawn | drop the raw text, or record consent first (consent_events) |
| BARN-OUT-005 | error | the Barn store failed; the message names only the Barn error kind | store down, deadline, cancelled context, credential scope | check the store; retry with the SAME key and id (replay is idempotent) |
| BARN-OUT-006 | error | a stored row does not decode | a foreign writer, corruption, a schema change without a migration | compare the row's Barn version in `barn_meta.log`; do not repair in place |
| BARN-OUT-007 | error | the audit chain does not verify (`verify_chain`): edited, removed, inserted or reordered record, or no genesis | tampering, or records cut from the middle | treat as an incident; the report names the first bad index |

## Test tooling

### BARN-LIN: linearizability checker

**runink-linearize error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-LIN-001 | A key's operations have no linearization: some acknowledged answer cannot be explained by any single order of the operations. | error | A real consistency bug in the system under test (stale read, lost acknowledged write, two winners of a conditional PUT); a client adapter that maps a transport failure to a definite result when the op may have taken effect (must be `Unknown`); a wrong etag mapping. | Read the minimal counter-example (text or JSON): it is the shortest failing prefix. Re-run with the `reproduce:` command and `LINEARIZE_LOG=debug`; compare with the node excerpts. Check the adapter's Unknown/Failed mapping first. |
| BARN-LIN-002 | The checker ran out of its time budget; nothing is proved. | error | Many concurrent indeterminate writes on one key make the search wide; budget too small. | Raise `RunConfig::budget`, use fewer clients or keys, or make adapters return definite outcomes when they can. |
| BARN-LIN-003 | A response no store can give (412 to an unconditional PUT, 404 to a PUT without If-Match, a key listed twice, a listed key outside the prefix). | error | Adapter maps HTTP statuses wrongly, or the server answers wrongly. | Compare the op and its recorded outcome in the counter-example with the HTTP exchange. |
| BARN-LIN-004 | Barn: two writers were both acknowledged as winner of one log version. | error | `put_if_absent` is not atomic across replicas (split brain, lost leader fence). | Find both ops in the report; check the node excerpts around their invoke times for two leaders. |
| BARN-LIN-005 | Barn: acknowledged versions are not dense: a higher version was acknowledged while a lower one had no writer in flight. | error | A commit skipped a version; a replica applied entries out of order; a log truncation. | Check which version is missing and who wrote its neighbours. |
| BARN-LIN-006 | Barn: a `_log/` key that is not a version, is below the first version, or was written without `If-None-Match: *`. | error | Wrong key format in the writer, or a commit that could overwrite another. | Fix the writer; the offending op is in the report. |
| BARN-LIN-007 | A malformed history was handed to the checker (return before invoke, duplicate op id). | error | A hand-built history with wrong times; a recorder bug. | Fix the history construction. |
| BARN-LIN-008 | A scheduled fault was not applied (the cluster does not support it, or failed). | warn | The adapter implements only some of the `Cluster` methods. | Implement the method or narrow `FaultMix`; results of the run are weaker without that fault. |

### BARN-SOAK: soak runner

**runink-objectd-ha-soak error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-SOAK-001 | Setup failed: the `objectd-ha` binary was not found or built, or the fixture could not be written. | error | no `--bin`/`OBJECTD_HA_BIN` and `cargo build -p runink-objectd-ha-node` failed; a read-only scratch dir; no `kill` command. | Build `objectd-ha` and pass `--bin`; check the scratch dir. |
| BARN-SOAK-002 | The cluster did not become ready, or the bucket could not be created. | error | A child exited at start (read `node<N>.stderr.jsonl`); port clash; no leader elected in 60-90 s. | Read the first error event of each node; re-run. |
| BARN-SOAK-003 | The server answered with a status the client has no row for. A mutation is recorded as unknown (weaker proof, never unsound). | warn | A new server behaviour; a wrong status in the server. | Decide which it is; if the answer is legitimate add it to the client with the reason. |
| BARN-SOAK-004 | A window's history could not be decided inside the checker budget: nothing is proved for that window. | warn | Many unknown writes on one key. | Fewer clients or keys; the seed reproduces the workload. Counted in `unproven_windows`. |
| BARN-SOAK-005 | A 20 MiB object read back wrong: not found after an acknowledged write, or bytes that match no allowed version (corruption or a stale read). | error | A real data-plane or replication bug. | Real finding: keep the report dir and seed; content is a pure function of (seed, slot, version). |
| BARN-SOAK-006 | The replicas disagree on the keys or etags of a window after heal and restart of every node (45 s of polling). | error | A replica did not apply or repair; divergence. | Real finding: compare applied indexes in the node dumps. |
| BARN-SOAK-007 | A node process exited on its own (not killed by the nemesis). | warn | A panic or fatal error in the node. | Read the end of its stderr file; a real finding unless a config error. |
| BARN-SOAK-008 | A node ignored SIGTERM for 20 s and was killed. | warn | A hang in graceful shutdown (leader hand-off). | Real finding: the node's dump shows where it waited. |
| BARN-SOAK-009 | A report file or the report dir could not be written. | warn | Disk full or permissions. | Fix the path; the run continues. |
| BARN-SOAK-010 | A window hit its time cap; its remaining operations failed fast. | warn | A slow cluster, a long election, a stalled node. | Check the node dumps; the history so far is still checked. |
| BARN-SOAK-011 | The large-object worker panicked. | error | A harness bug. | Fix the harness. |
| BARN-SOAK-012 | A large GET attempt failed with something that is not a typed retryable error (503/504, or 5xx with a BARN code; a transport error is typed only with fewer than two healthy nodes, when the node asked is itself down or frozen, or within 10 s of a fault-state change). | error | An untyped answer under faults: a store bug. | Read the `large_get_failed` event (status, code, window, fault, reachable_nodes); the histograms print at the end. |
| BARN-SOAK-013 | A large GET failed on every node in two rounds (3 s apart) while at least two healthy nodes in one partition group (no one-way blackhole between them) existed throughout and the fault state had not changed for 10 s before it. | error | An availability failure: with a quorum alive and settled a read must be served. | Read the `large_get_failed` events of that key (BARN-EDGE-008 means the serving node got no read index from the leader) and the node dumps. |

## SQL gateway

### BARN-CFG, BARN-AUTH, BARN-STORE, BARN-CAT, BARN-GW, BARN-SQL

**tidde-barnsql error codes**

| Code | SQLSTATE | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|---|
| BARN-CFG-001 | - | error | a listen address or other setting is not valid | typo in BARNSQL_LISTEN / BARNSQL_HEALTH_LISTEN, missing BARNSQL_SIGNING_SECRET_FILE | fix the named variable; `barn_meta.config` shows effective values |
| BARN-CFG-002 | - | error | a non-loopback BARNSQL_LISTEN has no TLS, or BARNSQL_LOCAL_STORE_DIR (dev-only plaintext store) is set on a non-loopback address | the pod listens on `[::]` without the TLS Secret | set BARNSQL_TLS_CERT_FILE and BARNSQL_TLS_KEY_FILE, or listen on loopback |
| BARN-CFG-003 | - | error | the signing secret file is missing, too short or too permissive | Secret not mounted, under 32 bytes, group/other bits set | mount a Secret of at least 32 bytes, mode 0400 (0440 via fsGroup on a Secret volume) |
| BARN-CFG-004 | - | error | a numeric limit is out of range | a BARNSQL_* limit outside its range | use a value inside the range in the message |
| BARN-CFG-005 | - | error | TLS certificate and key must be given together | only one of the two TLS files is set | set both |
| BARN-CFG-006 | - | error | retired: the wire and sql parts are linked since the integration PR (the code is never reused) | a build from before the integration | build from a revision that contains the integration |
| BARN-CFG-099 | XX000 | error | the process panicked | a bug | read the flight_recorder_dump that follows; file the trace_id |
| BARN-AUTH-001 | 28P01 | warn | a credential was refused (the reason is in the server log only: malformed, expired, not_yet_valid, too_long) | expired token, clock skew, edited username, wrong signing secret | mint a fresh token; check clocks; the client is always told the same thing |
| BARN-AUTH-002 | - | error | a token mint request was refused | ttl over 24h, empty tenant list, invalid names | fix the arguments |
| BARN-STORE-001 | 08006 | error | the object store did not answer (unreachable, timed out, cancelled) | store down, network, deadline too short | check the store and network; retry; `/ready` is red meanwhile |
| BARN-STORE-002 | - | warn | a cached listing or head was served stale | store unreadable within the stale bound | see BARN-STORE-001; `barn_meta.tables.stale` is true |
| BARN-STORE-003 | XX001 | error | an object failed to open or the log is inconsistent | KEK mismatch, corrupt object, gap in the log | check the KEK; run the store's integrity check |
| BARN-STORE-004 | - | warn | the read-only guard refused a write toward the store | a bug | file it with the trace_id |
| BARN-STORE-005 | - | error | the object store could not be opened at startup | wrong endpoint, bucket, credentials or KEK; bucket missing and the credential cannot create it | run `tidde-barnsql check` |
| BARN-STORE-006 | - | error | durable audit could not be written | audit credential scope wrong, store down | check `barn_meta.audit_status` (dropped, write_failures) |
| BARN-STORE-007 | - | warn | a store request failed during a possible leader change and is being retried (event `store_retry`: attempt, reason, wait_ms) | leader election, 503 with Retry-After, connection reset | usually nothing; if it repeats read `barn_meta.cluster` and `barn_store_retries_total{reason}` |
| BARN-STORE-008 | 57014 / 08006 | error | the store did not recover inside the retry budget or the statement deadline (SQLSTATE 57014 when the deadline ended it, 08006 when the retry limit did) | election slower than the deadline, no quorum | check `barn_meta.cluster`; retry; the budget is 6 retries, 50 ms doubling to 1 s with jitter, never past the deadline |
| BARN-STORE-009 | - | warn | the store cluster status (`/status`) could not be read or understood | admin endpoint down, credential refused, malformed JSON | `barn_meta.cluster` shows the last good copy with `stale` true, or mode `unreachable` / `unreadable` |
| BARN-STORE-010 | - | warn | the store reports no quorum | a majority of store nodes is down or partitioned | the gateway stays ready and results may be stale; restore a majority (`barn_meta.store_nodes`) |
| BARN-CAT-001 | 42P01 | debug | a relation does not exist or is outside the credential's scope | typo; token scope | check the name and the token |
| BARN-CAT-002 | 22023 | info | the AS OF version does not exist or was vacuumed | version beyond head or vacuumed | see `barn_meta.log` |
| BARN-CAT-003 | 54000 | warn | a scan would read more than the byte limit | scanning a large table without a prefix | narrow with key LIKE 'prefix%' or AS OF VERSION, or raise BARNSQL_MAX_SCAN_BYTES |
| BARN-CAT-004 | 42703 | info | an unknown column was requested | typo | columns: key, op, ts, ver, ord, payload, payload_raw |
| BARN-CAT-005 | 08006 | error | listing tenants or tables failed | see BARN-STORE-001 | see BARN-STORE-001 |
| BARN-GW-001 | 3D000 | warn | the data source named as the database is not registered or is disabled for the SQL gateway | wrong connection name, connection removed, property `sql_gateway=off` | `tidde-barnsql sources` lists names; fix the name or the property |
| BARN-GW-002 | 0A000 | warn | the connection's engine is not supported over the gateway yet | a SQL Server, Oracle, Snowflake, Databricks, HTTP or device connection | `postgres`, `redshift`, `mysql` and `mariadb` are served; see the design doc |
| BARN-GW-003 | 25006 | warn | a statement for a data source was refused by the read-only guard | a write, a second statement, `SELECT INTO`, a locking clause, `EXPLAIN ANALYZE`, a function that writes or changes the session | send one read-only statement; the rule that fired is in the `source_statement_refused` event |
| BARN-GW-004 | 28000 | error | the connection registry or its sealed credentials could not be read | `BARNSQL_CONNECTIONS_DIR` unreadable, `TIDDE_ENVELOPE_KEK` missing or wrong, no credential bundle | run `tidde-barnsql check`; re-save the credentials in the console |
| BARN-GW-005 | 08006 | error | the data source could not be dialled, was refused by the dial policy, failed TLS verification or refused the registered login | firewall, wrong host/port, a private address without `allow_internal_network=true`, a certificate the system roots do not trust (set `ssl_root_cert`), a rotated password | fix the connection record; the `outcome` field says which |
| BARN-GW-006 | 54000 / 57014 | warn | a data-source statement hit the row, byte or time limit | an unbounded `select *`, a slow query | add `LIMIT`/`WHERE`; limits are `BARNSQL_SOURCE_MAX_ROWS`, `_MAX_BYTES`, `_TIMEOUT_SECS` |
| BARN-GW-007 | source's | warn | the data source answered with an SQL error, its SQLSTATE passed on | a typo, a missing table, no privilege for the registered user | read the message; fix the statement or the source's grants |

**SQL layer (BARN-SQL)**

| Code | SQLSTATE | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|---|
| BARN-SQL-001 | 42601 | Syntax error | warn | a typo, an unsupported dialect form, an unterminated quote | read `position` in the event, compare `statement_shape` with the statement |
| BARN-SQL-002 | 0A000 | A join, subquery or several tables over a Barn table | warn | DBeaver "open data" with joins, ad-hoc analytics | query one table at a time; joins work only over `pg_catalog` / `information_schema` |
| BARN-SQL-003 | 0A000 | A construct outside the subset (CTE, UNION, INTERVAL, ESCAPE, FOR UPDATE, ...) | warn | a client or a user wrote a feature v1 does not have | the hint names the construct; rewrite without it, or see the design doc "Not in v1" |
| BARN-SQL-004 | 25006 | A write was refused: the gateway is read-only | warn | INSERT/UPDATE/DELETE/DDL/COPY from a client or an editor "auto-commit" helper | nothing to fix on the gateway; writes stay with the apps |
| BARN-SQL-005 | 42P01 | Relation does not exist **or is outside the credential's scope** (the same answer on purpose) | warn | wrong tenant/table name, a token for another tenant, wrong `search_path` | check `\dt` in psql; mint a token with the right `--tenant`/tables; `show search_path` |
| BARN-SQL-006 | 42703 / 42702 | Column does not exist or is ambiguous | warn | wrong column name; Barn tables have `key, op, ts, ver, ord, payload` | `select * from information_schema.columns where table_name = '...'` |
| BARN-SQL-007 | 42804 / 42883 / 42846 / 22P02 / 2201B / 22023 | Type, function or value error (no implicit casts between text and numbers) | warn | comparing text with a number, a bad literal, an unknown function | cast explicitly (`::int`); `payload->>'f'` is text |
| BARN-SQL-008 | 54000 | The statement would read or return more rows than `barn.max_rows` (never truncated silently) | warn | an unbounded `select *` over a big table | add `WHERE key LIKE 'prefix%'`, add `LIMIT`, or `set barn.max_rows` (up to 1,000,000); `barn_meta.tables` shows sizes |
| BARN-SQL-009 | 42704 / 55P02 / 22023 | A session setting is unknown, not changeable, or has an invalid value | warn | a client `SET`ting a parameter outside the allowlist | allowed: search_path, statement_timeout, application_name, client_encoding, datestyle, timezone, extra_float_digits, barn.as_of_version, barn.max_rows, default_transaction_read_only, client_min_messages |
| BARN-SQL-010 | 42803 / 42P10 | Grouping or ordering rule violated | warn | a column that is neither grouped nor aggregated; ORDER BY position out of range | add it to GROUP BY or aggregate it |
| BARN-SQL-011 | 22003 / 22012 / 22011 / 2201W / 2201F / 21000 / 22008 | Arithmetic or cardinality error | warn | division by zero, overflow, negative LIMIT, subquery with several rows | fix the data or the expression |
| BARN-SQL-012 | 42P02 | A `$n` parameter was not supplied | warn | the client bound fewer parameters than the statement uses | check the driver's parameter count |
| BARN-SQL-013 | XX000 | Internal error, or a relation misbehaved (a row of the wrong width) | **error** | a bug in the SQL layer or in a `Relation` implementation | the flight recorder dump has the lead-up; file it with `statement_hash` and `stmt_id` |
| BARN-SQL-014 | 0A000 | A window function (`row_number`, `rank`), an array (`ARRAY[..]`, `a[i]`, `= ANY(..)`, `::t[]`, `array_*`, `current_schemas`) or a set-returning function (`generate_series`, `unnest`, `_pg_expandarray`) in a statement that reads a Barn table | warn | DBeaver "open data" with a custom filter, ad-hoc analytics; the same constructs are fine over the catalog (JDBC and DBeaver introspection use them) | select the rows and compute in the client; the construct works only when every relation is in `pg_catalog` / `information_schema` |
| BARN-SQL-099 | other | An SQL error with no specific code | warn | a SQLSTATE added without a code | add a row here |

## Agent surface

### BARN-MCP

**barn-mcp error codes**

| Code | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|
| BARN-MCP-001 | warn | the message is not valid JSON-RPC 2.0 | bad JSON, missing `jsonrpc`/`method`, a batch array | send one JSON object per message |
| BARN-MCP-002 | warn | protocol version or call order not acceptable | tools/* before initialize, `protocolVersion` missing | send initialize first |
| BARN-MCP-003 | warn | unknown method or tool | typo, tool hidden from this token | tools/list |
| BARN-MCP-004 | warn | per-token rate limit | an agent loop | wait `retry_after_ms` |
| BARN-MCP-005 | warn | sql_query without the sql claim | token minted without `--sql` | mint with `--sql` or use BGL tools |
| BARN-MCP-006 | warn | request larger than max_request_bytes | huge arguments | send less |
| BARN-MCP-007 | warn | result cut or refused by the result-size limit | wide rows, big payloads | narrow; see `meta.truncated` |
| BARN-MCP-008 | warn | call deadline passed | big scan, slow store | narrow the query |
| BARN-MCP-009 | info | the client cancelled the call | notifications/cancelled | none |
| BARN-MCP-010 | info | not found or outside scope | typo, token scope | list_tables |
| BARN-MCP-011 | info | arguments do not match the schema | wrong type, unknown field, missing field | read inputSchema |
| BARN-MCP-012 | error | the store behind the tool failed | store down, corrupt log | check the gateway/store codes; retry |
| BARN-MCP-013 | info | capability not present in this store | no graph tables | use the table tools |
| BARN-MCP-014 | warn | credential refused or expired | expired token, clock skew, wrong signing secret | mint a fresh token |
| BARN-MCP-015 | warn | sql_query refused the statement | a write, several statements, too long, SQL error | send one SELECT |
| BARN-MCP-016 | warn | Origin or Host header not allowed | browser page, DNS rebinding attempt | BARN_MCP_ALLOWED_ORIGINS |
| BARN-MCP-020 | error | a barn-mcp setting is not valid | typo in BARN_MCP_* | `barn-mcp doctor` |

### BARN-OPS

**barn-ops error codes**

| Code | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|
| BARN-OPS-001 | debug | a tenant, table, node or id was not found or is outside the credential's scope (the same answer on purpose) | typo; a token for another tenant; the node was never written | check the names and the token's scope |
| BARN-OPS-002 | warn | a request field is malformed (bad id, tag, depth, empty tag lookup) | a client built the request wrongly | fix the named field |
| BARN-OPS-003 | warn | a hard limit stopped the call (`rows`, `bytes`, `hops`, `edges`, `fanout`, `scan_rows`) | a request above a hard cap, or a table too large to scan in one call | narrow with a tag or a prefix, or ask for less |
| BARN-OPS-004 | warn | the time budget ran out | a large traversal, a slow store | narrow the request or raise `ms` up to its hard cap |
| BARN-OPS-005 | info | the AS OF version does not exist | version beyond head | `describe_table` shows the head |
| BARN-OPS-006 | error | the store failed | store down, network | check the store, retry |
| BARN-OPS-007 | warn | a row under `n/`, `e/` or `t/` is malformed and was skipped (counted in the trace, `skipped_malformed` in the event) | a writer that did not follow the row convention | inspect the key in SQL |
| BARN-OPS-099 | error | internal error | a bug | read the flight recorder dump, file it with the trace_id |

### BARN-BGL

**barn-bgl error codes**

| Code | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|
| BARN-BGL-001 | warn | BGL syntax error (line and column are in the message) | a typo, a bad tag or id, a modifier that does not apply to the statement | compare with the grammar in docs/design/barn-bgl.md |
| BARN-BGL-002 | warn | a BGL construct that v1 does not have (match, near, recall, as of checkpoint, branch) | a statement written from the spec's later sections | use tag, node, nbr or path |
| BARN-BGL-003 | warn | the JSON form of a query is not valid (unknown field, wrong type, missing field) | a client built the JSON by hand | the message names the field |
| BARN-BGL-004 | warn | the statement is longer than the parser accepts | a generated statement with thousands of tags | at most 8192 bytes and 512 tokens |

### BARN-VEC

**barn-vec error codes**

| Code | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|
| BARN-VEC-001 | warn | a stored row or object is malformed (bad magic, version, length or checksum) | corrupt object, truncated read, newer writer | check the manifest and the object's sha256; re-read from the store |
| BARN-VEC-002 | warn | dimension mismatch between a query or row and the index | wrong embedding model for the query | embed with the model named on the manifest |
| BARN-VEC-003 | warn | a request exceeds a documented limit (k, dim, rows scanned, range, buckets, tag count) | unbounded query | the message names the limit, its max and the value; narrow the request |
| BARN-VEC-004 | warn | embedding model id or version differs between query and index | model upgraded, index not rebuilt | re-embed the query or rebuild the index |
| BARN-VEC-005 | warn | AS OF version does not exist in the manifest set or was vacuumed | version beyond head or below the vacuum horizon | list manifest versions |
| BARN-VEC-006 | warn | the model-state lineage is broken (unknown parent, duplicate version, rollback to a never-promoted version) | a writer bug or a vacuumed parent | check the parent links of the named checkpoint |
| BARN-VEC-007 | warn | a time-series query has an invalid range, bucket or aggregate | from after to, unaligned bounds, too many buckets | align from/to to the bucket; see the limits in docs/design/barn-vec.md |
| BARN-VEC-008 | warn | a value is not valid (NaN or infinite float, empty id, over-long tag, bad enum, duplicate id) | a producer bug | the message names the field; fix the producer |
| BARN-VEC-009 | info | a late point arrived outside the late window and was routed to the late segment | backfill, clock skew | expected for backfills; widen the late window only if frequent |
| BARN-VEC-099 | error | internal error or panic | a bug | read the flight_recorder_dump and file it with the trace_id |

## TIDDE side

### BARN-META: application metadata

**tidde-appmeta error codes**

| Code | Meaning | Severity | Likely causes | What to do |
| --- | --- | --- | --- | --- |
| BARN-META-001 | Key not found (or not yet effective) in the table | error | the seed was never loaded, a typo in the key, `effective_from` is in the future | run `tidde-appmeta seed appmeta/seed`; check the key against the seed file |
| BARN-META-002 | Table unknown or has no live rows | error | wrong table name, area seed not loaded | list tables with `GET /api/meta`; load the seed |
| BARN-META-003 | The Barn store could not be read or written | error | object store down, appfs root unmounted, quorum lost | see the console log event `appmeta_store_failed` and the BarnSQL status page |
| BARN-META-004 | A stored row is not a valid metadata envelope | error | a row written by something other than this crate | inspect `table/key` with BarnSQL; re-publish the row |
| BARN-META-005 | Invalid table or key name | error | table is not `meta_<area>_<name>` lowercase, key empty/too long/control chars | fix the name |
| BARN-META-006 | Invalid authoring request | error | body is not JSON, no writes, duplicate table+key, value too large | fix the request |
| BARN-META-007 | Not allowed | warn | the caller is not a platform admin | sign in as a platform admin |
| BARN-META-008 | Publish failed or was refused as a whole | error | store failure mid-commit (nothing is applied: one commit) | retry; check BARN-META-003 events |
| BARN-META-009 | Seed file invalid | error | TOML outside the supported subset, a row without table/key/value, duplicate rows across files | fix the seed file named in the message |
| BARN-META-012 | Publish conflicted: another process changed a table this release touches (store BARN-MT-008, kind Conflict) | warn | two publishers raced; `expect_version` per table refused the stale one and nothing was applied | the store already re-read and retried 5 times; publish again |
| BARN-META-010 | (Dart) the console API could not be reached or answered something undocumented | error | console down, offline | retry; check the console |
| BARN-META-011 | (Dart) a row does not decode to the shape the app expects | error | schema drift between seed and Dart model | fix the seed or the decoder |

**Atomicity of a publish: one commit group, one real table per logical table**

| Store code | Meaning | Mapped to |
| --- | --- | --- |
| BARN-MT-008 (Conflict) | `expect_version` is stale: another process published to a table of this release | the store re-reads and retries up to 5 times; then BARN-META-012 |
| BARN-MT-011 | the commit may have landed: call commit again | `commit` is repeated up to 3 times (a landed transaction is recognised, never applied twice) |
| any other | store failure mid-commit, nothing applied | BARN-META-008 (publish) or BARN-META-003 (read) |

### BARN-CONSOLE: the console's BARN slice

| BARN-CONSOLE-011 | 200 (`ok:false`) | warn | `POST /api/barn/source/test`: at least one step of the read-only SQL access check failed (connect, list databases, write refused, masking); the failed steps carry the SQLSTATE or `io:` kind, never a value or token | connection not registered or disabled (3D000), token refused, source unreachable or its TLS refused (08006), gateway Service wrong or down (io) | read the failed step, then the gateway events; fix the connection or the network policy |

**tidde-console error codes: the Barn slice (S32)**

| Code | HTTP | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|---|
| BARN-CONSOLE-001 | 503 | warn | a read route is withheld: the console is not configured to read Barn (the reason names the variable) | BARNSQL_GATEWAY_ADDR, BARNSQL_GATEWAY_HEALTH (status only), BARNSQL_CONSOLE_TENANTS or BARNSQL_SIGNING_SECRET_FILE unset, the secret file unusable (cause names the file and why, never its bytes), BARNSQL_GATEWAY_SSLMODE not require/disable | set the named variable on the console; the secret is a mounted file (mode 0400) |
| BARN-CONSOLE-002 | 502 | error | the Barn gateway did not answer | gateway pod down, wrong address, network, TLS refused (cause `io: <kind>`) | check the gateway pod and Service; the gateway's `/ready`; `GET /api/barn/status` says reachable false |
| BARN-CONSOLE-003 | 502 | error | the gateway refused the console's own credential | the console and the gateway hold different signing secrets, or clocks differ | mount the same secret in both; check clocks; the console mints a new 5-minute credential on the next call |
| BARN-CONSOLE-004 | 502 | error | the gateway could not run a console statement (cause: sqlstate and BARN code) | a gateway older than the `barn_meta` views, a scan limit, a store outage | read the cause code in the gateway error list and its `barn_meta.events` |
| BARN-CONSOLE-005 | 400 / 403 / 405 | warn | the request was refused | missing or invalid tenant/table, limit not a positive integer, tenant outside BARNSQL_CONSOLE_TENANTS (403), wrong method (405) | fix the request as the reason says |
| BARN-CONSOLE-006 | 503 | warn | token minting is withheld (the caller always reads `token minting is not configured`) | BARNSQL_SIGNING_SECRET_FILE or BARNSQL_GATEWAY_ADDR unset, secret file unusable | see BARN-CONSOLE-001; the event's `cause` has the real reason |
| BARN-CONSOLE-007 | 400 | warn | a token request was refused (audited as `denied`) | no tenants, tenant outside the console list, ttl_minutes over 480 or zero, bad user or table names, unknown field in the body | fix the request; the audit record names the reason, never a credential |
| BARN-CONSOLE-008 | 200 (per node) | warn | a store node's admin listener did not answer; the cluster view still lists the node with `reachable: false` and the last time this console saw it (since the console started) | node pod down or restarting, wrong address in BARNSQL_STORE_ADMIN_ADDRS, network, listener firewalled (cause `io: <kind>` or `resolve: ...`) | check the node pod and its admin port; the other nodes' `leader` and `quorum` say whether the cluster still serves |
| BARN-CONSOLE-009 | 200 (per node) | warn | a node answered, but not with the status JSON the console reads (non-200, not JSON, no `node` object) | a node older than the status document, a proxy in the way, a different service on that port | check the node version and that the address is the node's admin listener, not its S3 or peer port |
| BARN-CONSOLE-010 | 200 (per source) | warn | an event feed was read only in part: lines that were not JSON events were skipped (`skipped`), or the feed held more than 20,000 events and the oldest were dropped (`truncated`) | a body cut at the read bound, a banner line, a very busy recorder | read the node's own log for the rest; the counts are in the source entry of `/api/barn/errors` and `/api/barn/trace` |

## Tooling

### BARN-STACK: local stack

**barn-stack error codes**

| Code | Severity | Meaning | Likely causes | What to do |
|---|---|---|---|---|
| BARN-STACK-001 | error | bad command line | unknown subcommand or flag, node name not n1..n3 | read the usage line printed with the error |
| BARN-STACK-002 | error | a binary the stack needs is missing | `objectd-ha` or `tidde-barnsql` not in the bin dir | build them (see docs/design/barn-dbeaver-guide.md) and copy into `<home>/bin` or pass `--bin-dir` |
| BARN-STACK-003 | error | a port of the stack is already in use | a previous stack, another app | `barn-stack down`, or choose another `--port-base`; ports must stay in 15400-15499 |
| BARN-STACK-004 | error | generating the CA, certificates, keys or secrets failed | unwritable home, rcgen error | check the home directory permissions and free space |
| BARN-STACK-005 | error | systemd (user) refused to start or stop a unit | no user manager, no cgroup controllers delegated, unit name clash | `systemctl --user status 'barn-stack-*'`; `loginctl enable-linger` |
| BARN-STACK-006 | error | the object store cluster did not become ready in time | a node crashed at start, ports clash, bad TLS files | `barn-stack logs --node nN`; look for `BARN-HA-NODE-*` codes |
| BARN-STACK-007 | error | seeding the synthetic data through the replicated store failed | cluster lost quorum, credential, KEK mismatch | `barn-stack status`; `barn-stack logs`; `down --purge` and `up` again |
| BARN-STACK-008 | error | the SQL gateway did not become ready | wrong TLS files, store unreachable | `barn-stack logs --node gw` (BARN-CFG-*, BARN-STORE-*) |
| BARN-STACK-009 | warn | a unit or process of the stack is still running after `down` | a stuck process | `systemctl --user list-units 'barn-stack-*'`; kill the named unit |
| BARN-STACK-010 | warn | a node's status could not be read | the node is down, frozen or starting | expected during `kill` / `partition`; otherwise `barn-stack logs` |
| BARN-STACK-011 | error | minting or writing a token failed | bad signing key file, unwritable tokens dir | `barn-stack tokens` after fixing the permissions |

### BARN-SIB: sibling-copy guard

**tidde-sibling-copies error codes**

| Code | Meaning | Severity | Likely causes | What to do |
|---|---|---|---|---|
| BARN-SIB-001 | manifest `.github/sibling-copies.sha256` missing or unreadable | fatal | deleted, wrong `--root` | `update` |
| BARN-SIB-002 | manifest malformed (bad entry, entry before a `# copy` header) | fatal | hand edit | `update` |
| BARN-SIB-003 | set of copies on disk differs from the manifest | error | copy added or deleted | `update` |
| BARN-SIB-004 | manifest directory for a copy differs from the tree | error | copy moved | `update` |
| BARN-SIB-005 | manifest section has no pin | error | hand edit | `update --upstream` |
| BARN-SIB-006 | file in a copy that is not in the manifest | error | untracked file added to a copy | move it upstream or delete it, then `update` |
| BARN-SIB-007 | content drift: file edited in place (both sha256 shown) | error | in-place edit of a copy | change upstream, `sync`, `update` |
| BARN-SIB-008 | file in the manifest is missing from the copy | error | file deleted from a copy | restore it, or re-sync and `update` |
| BARN-SIB-009 | derived an empty inventory | fatal | wrong `--root` | check the root |
| BARN-SIB-010 | `vendor/` or `.github/*-snapshot` directory the guard does not cover | error | new copy; cargo vendor tree | wire it in, delete it, or `inventory --allow <dir>` for a non-sibling vendor tree |
| BARN-SIB-011 | required snapshot not derived, or too few copies | error | broken derivation | fix the derivation |
| BARN-SIB-012 | a required vendored-module list is missing | fatal | vendor tree deleted | restore it |
| BARN-SIB-013 | copy differs from the live sibling | error | sibling moved on | `sync`, `update` |
| BARN-SIB-014 | sibling has a file the copy never carried | error | new upstream file | `sync`, `update` |
| BARN-SIB-015 | copy has a file with no upstream counterpart | error | upstream deleted or renamed it | `sync`, `update` |
| BARN-SIB-016 | sibling dir unusable (absent, or resolves inside core) | fatal | wrong path, CI symlink | point at a real checkout |
| BARN-SIB-017 | a path named `.git` in a snapshot, or the sibling is a worktree | fatal | `git worktree` used as source | use a real clone |
| BARN-SIB-018 | sibling is not a git checkout, has no HEAD, or is dirty | fatal | exported tree, uncommitted edits | use a clean clone |
| BARN-SIB-019 | `update` would need an upstream commit it was not given | fatal | content changed, no `--upstream` | pass `--upstream COPY=SHA` |
| BARN-SIB-020 | usage error | fatal | bad flags | see the usage text in `hint` |
| BARN-SIB-021 | I/O or git failure | fatal | permissions, missing git | check path and `git` |
| BARN-SIB-022 | unknown copy name | fatal | typo | see `hint` for the list |
| BARN-SIB-023 | sync refused: not a snapshot, or package set disagrees with upstream | fatal | wrong checkout | decide the package change in a PR |
| BARN-SIB-024 | manifest does not round-trip byte-identically | error | hand edit, other writer | `update` |

## Related pages

- [Tables and groups API](/barn/developer-guide/tables-and-groups-api)
- [Migrations on BARN](/barn/developer-guide/migrations-on-barn)
- [Sealing and keys](/barn/developer-guide/sealing-and-keys)
