---
type: Guide
title: "Operating BARN"
description: "This page is the day-to-day runbook for the replicated object store under BARN: bring a voter up, check it, watch it, find out why it is unhappy. Read Topology and the replicated object server first for the roles, ports and"
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 120
resource: "https://docs.runink.org/barn/admin-guide/operating-barn"
---


# Operating BARN

This page is the day-to-day runbook for the replicated object store under BARN: bring a voter up, check it, watch it, find out why it is unhappy. Read [Topology and the replicated object server](/barn/admin-guide/topology-and-objectd-ha) first for the roles, ports and quorum rules. Moving data from a single-node store is in [Backup, restore and rotation](/barn/admin-guide/backup-restore-and-rotation).

## The scripts

The store repository ships POSIX shell scripts. Each one acts on the host it runs on and nothing else (`scripts/`):

| Script | Does |
| --- | --- |
| `cutover-objectd-ha.sh` | runs the stages below, in order, on one host |
| `preflight-objectd-ha-host.sh` | read-only checks before anything is installed |
| `install-objectd-ha-host.sh` | installs the unit, limits, files and staged secrets |
| `verify-objectd-ha-topology.sh` | `doctor`, `health`, `rw`, and the optional `killone` and `lossy` drills |
| `objectd-ha-leaf-renew.sh` | renews this node's peer certificate (see the topology page) |

Safety defaults: `cutover-objectd-ha.sh` is a **dry run** unless you pass `--apply`. A dry run prints every command it would run and mutates nothing; the read-only local checks still run. `--apply` needs a terminal and asks you to type the group name. It stops at the first non-zero exit code. It holds no secret: every variable it reads names a file or a non-secret value.

```sh
CUT_HOST=<host> sh scripts/cutover-objectd-ha.sh --dry-run; echo "rc=$?"
```

Settings come from `CUT_*` variables listed at the top of the script. The ones every host needs: `CUT_HOST`, `CUT_GROUP` (default `face`), `CUT_PEERS` (the three peer addresses in node-id order), `CUT_BIN` and `CUT_SUMS` (the binary and its `SHA256SUMS`), `CUT_SRC` (the directory holding the staged secrets), `CUT_S3_NODES` (the three S3 base URLs) and `CUT_NEED_GIB` (free space needed for the data volume, default 20; plan 1.5 times the data).

## Stages on every voter host

Run them on each voter. Order across hosts matters only for `start`.

### 1. preflight (read-only)

```sh
CUT_HOST=<host> sh scripts/cutover-objectd-ha.sh --apply preflight; echo "rc=$?"
```

It checks free disk, ports, clock, C library version, memory, the binary's hash against `SHA256SUMS`, peer addresses (a forbidden address fails here) and the certificates. It prints `PASS`, `WARN` or `FAIL` per check and exits non-zero on any `FAIL`. It takes no lock.

### 2. install (root; does not start anything)

```sh
sudo -E env CUT_HOST=<host> sh scripts/cutover-objectd-ha.sh --apply install
```

It copies the unit, the limits drop-in, the environment and cluster files and the staged secrets (`credentials.json`, `kek`, `ca.crt`, and the renewal token when an issuer is used). The installer and the preflight refuse a binary whose hash is not in `SHA256SUMS`. Keep a copy of that manifest off the host.

Host layout the installer creates:

| Path | Content |
| --- | --- |
| `/usr/local/bin/objectd-ha` | the static binary |
| `/etc/objectd-ha/<group>.env`, `<group>.cluster.json` | settings and the three peers (no secrets) |
| `/etc/objectd-ha/<group>/` | `credentials.json`, `kek` (mode 0400), `tls/` |
| `/var/lib/objectd-ha/<group>/` | the data directory (mode 0700) |

The unit restarts the node after 5 seconds on a crash, but **does not retry a configuration error** (exit status 2), and hands leadership over before it stops.

### 3. start (order matters)

Start voter C, then voter B, then voter A (the lowest node id) **last**.

```sh
sudo -E env CUT_HOST=<host> sh scripts/cutover-objectd-ha.sh --apply start
```

Expected events: `peer_identity_loaded`, `storage_opened`, `listeners_up`, `node_started`. Voter A then logs `bootstrap_initialised`; the others log `bootstrap_waiting` until it does. Before it starts, the script warns about any peer port that does not answer.

### 4. check

```sh
CUT_HOST=<host> sh scripts/cutover-objectd-ha.sh --apply check
```

It runs `doctor` and `health` on this node. With `CUT_VERIFY_BUCKET` and key files set, it also runs `rw`: write through each node, read through all three, compare hashes.

What a healthy group shows, on every host: exactly one `role":"leader"`, the same `term`, `voters":[1,2,3]`, `in_quorum":true`, `applied_index` equal or within a few, small `last_contact_ms` for both peers.

Then, once, on each host in turn and only when the other two are green, the drill `sh scripts/verify-objectd-ha-topology.sh --apply killone`: it stops this node, drives writes and reads through the other two for 30 seconds (failures are expected only in the first election window), restarts it and waits for ready.

## Health endpoints

| Where | Path | Meaning |
| --- | --- | --- |
| S3 port | `/livez` | the process is up (200). It stays healthy out of quorum, so a minority node is not restarted into a worse state |
| S3 port | `/readyz` | 200 only when the node is in quorum, knows a leader and is caught up; otherwise 503 with the reason in `x-runink-ready-reason` |
| Admin port (loopback) | `/minio/health/live`, `/minio/health/ready`, `/healthz` | the same checks for load balancers that expect those paths |
| Admin port | `/status` | the node's full view (below) |
| Admin port | `/metrics` | Prometheus text |
| Admin port | `/events` | the flight recorder: the last 10,000 events, including debug lines the log level hid |

`/status` (also `objectd-ha status`) reports: the node's role, term, commit, applied and last log index; `ready` and why; listeners; uptime; membership (voters, learners); snapshots (durable index, kept images, log first, last and purged index, policy); build revision; seal (a KEK is present, how many retired KEKs, which buckets are sealed); per-bucket objects and bytes; and storage (free disk). Nothing in it is a secret.

## Commands

```sh
objectd-ha doctor            # read-only: config, KEK, credentials, TLS, data dir, lock, disk, WAL, peers, quorum, clock
objectd-ha status            # GET /status on the local admin port
objectd-ha transfer-leader --to 2
objectd-ha remove-node --id 3
objectd-ha dump              # write the flight recorder
```

`doctor` never writes. Exit code 0 means all pass, 2 at least one warning, 1 at least one failure. A failing WAL check means a wrong KEK or cluster name or a damaged segment: do not start the node; remove it and join it again so it restores from a peer. Admin commands take the node's `--kek-file` and `--cluster`, run against `[::1]:9090` by default.

## What to watch

Logs are one JSON object per line (`journalctl -u objectd-ha@<group> -o cat`). Follow one request across nodes by its `trace_id`. Object keys are never logged in the clear; events carry a short hash of the key.

| Signal | Means | Action |
| --- | --- | --- |
| `raft_leader_changed` you did not cause; `barn_raft_leader_changes_total` rising | a flapping leader | check heartbeats and slow disks (`slow_disk`); transfer leadership away from a slow node; for a lossy member, lengthen its election timeout |
| `raft_quorum_lost`, 503, `barn_raft_quorum_healthy` 0 | fewer than two voters reachable | find the peers named by `peer_unreachable`; restore a majority; re-read ambiguous writes |
| `peer_rejected` (`BARN-NET-002`) | an expired or wrong certificate, a removed member, a version mismatch, or clock skew | check the renewal log, `openssl x509 -noout -dates`, NTP |
| `proposal_failed` (`BARN-RAFT-002`) | a write of unknown outcome | read the key back before retrying |
| `read_refused` (`BARN-RAFT-003`) | this node is in a minority | take it out of service and fix its link |
| `stale_read_refused` | a follower is behind your staleness bound | loosen the bound or read linearizably |
| `slow_disk`; `barn_store_apply_duration_seconds` | slow storage | find the slow volume; replace or move it |
| disk: `barn_store_disk_free_bytes`, `barn_store_wal_bytes`, `barn_chunks_orphans` | filling up | `doctor`; run a dry-run chunk collection (`OBJECTD_HA_GC_DRY_RUN=true`); add capacity |
| `barn_chunks_repair_queue`, `barn_chunks_under_replicated` | a replica is down or full | bring it back; the queue drains by itself |
| snapshots: `barn_snapshot_*`, `barn_raft_log_entries_since_snapshot` | log growth and catch-up | tune `OBJECTD_HA_SNAPSHOT_*` only if the log keeps growing |
| certificate: less than 8 hours of leaf left | renewal is failing | fix the issuer path before the leaf expires |

The SQL gateway reads the same group: `barn_meta.cluster`, `barn_meta.store_nodes` and `barn_meta.cluster_events`; its `/ready` stays green without quorum but reports `store_quorum=false`, gauge `barn_store_quorum` (see BARN SQL gateway and BARN MCP and operations).

### Chunk collection

Large objects live in a chunk store beside the replicated index. The leader proposes a collection round every `OBJECTD_HA_GC_INTERVAL_S` (default 3600; 0 means never). A chunk is deleted only if nothing references it and it is older than `OBJECTD_HA_GC_GRACE_S` (default 86400, minimum 300). A referenced chunk is never deleted whatever its age. Run one dry round first on a large store: events `gc_round_proposed` and `gc_round_done` show what would go. A failed round (`BARN-HA-NODE-016`) is safe to repeat.

## Error codes you will meet

Every error carries its code, a cause and a hint in the event. The families are separate; do not mix them.

| Family | Where it comes from | Reference |
| --- | --- | --- |
| `BARN-HA-NODE-nnn` | the node binary (configuration, storage, identity, membership, sealing) | |
| `BARN-HA-nnn` | the replicated apply machine (refusals such as `BARN-HA-105` overwrite in an append-only bucket) | |
| `BARN-EDGE-nnn` | the S3 edge (admission, quorum, outcome unknown) | |
| `BARN-RAFT-nnn`, `BARN-NET-nnn` | the replicated log and the peer transport | the same files |
| `BARN-CHUNK-nnn`, `BARN-VOL-nnn` | the chunk plane and the multi-volume chunk store | |
| `BARN-MIG-nnn` | the migration tool `objectd-migrate` | |
| `BARN-DR-nnn` | the backup tool `objectd-dr` | |
| `BARN-STORE-nnn` | the single-node objectd | |
| `BARN-SQL-nnn`, `BARN-CAT-nnn`, `BARN-CFG-nnn` | the SQL gateway | |

The ones that stop a node from starting:

| Code | Meaning | Cause | Fix |
| --- | --- | --- | --- |
| `BARN-HA-NODE-001` | configuration unusable | a missing or malformed variable; a node id not in the node list | fix the value the cause names; flags override variables |
| `BARN-HA-NODE-002` | data directory unusable | another process holds `.objectd-ha/lock`; read-only or foreign directory | stop the other process or use the right directory |
| `BARN-HA-NODE-003` | storage did not open | wrong KEK, damaged log, full disk | read the `BARN-RAFT-nnn` event before it; never edit the log |
| `BARN-HA-NODE-004` | peer identity missing or invalid | certificate files absent, wrong URI name, expired | fix the files; they are reloaded when they change |
| `BARN-HA-NODE-005` | a listener could not bind | port in use; an address family not allowed | fix the address or free the port |
| `BARN-HA-NODE-007` | bootstrap refused | an even voter count; this node not in the list | list an odd number of voters, including this node |
| `BARN-HA-NODE-013` | no membership yet | first start of a node that was neither initialised nor added | start the lowest id last; or `init`, `serve --cluster-file`, `join --seed` |
| `BARN-HA-NODE-022` | a sealed object names a KEK this node lacks | the bucket was sealed under another KEK | mount that KEK, or list it in `OBJECTD_KEK_RETIRED_FILES` |
| `BARN-HA-NODE-026` | a Raft timing or breaker setting is out of range | a value outside the ranges on the topology page | fix the value the cause names |

## The in-cluster deployment: next release

Everything above describes the host-based group. A Kubernetes deployment of the same group, for TIDDE's own application metastore, is prepared as manifests in a change that is **not on the main branch yet**. It is the next release's item, and it states its own limits. Do not treat it as a deployed service.

What it is: a StatefulSet of three voters started in parallel, a volume per pod (10 GiB in this variant), a disruption budget of one, hardened pods (non-root, read-only root, no capabilities), a client Service on the S3 port that routes by readiness, a headless peer Service for the Raft plane, and a network policy that admits only the metastore's clients. Peers are IPv6 single-stack; clients prefer IPv6 and may use IPv4.

Its stated limits:

- **One node.** On a single-node cluster the three voters survive a pod loss, a rolling update and a restart, but a node or disk loss takes all three. Node-level availability needs three schedulable nodes, with the required anti-affinity restored.
- **No image is pushed.** The image reference is a placeholder that cannot be pulled by design.
- **Credentials are assembled by hand.** No provisioner writes the credentials file for this store yet.
- **No certificate renewer.** Leaves live at most 24 hours; nothing in the cluster renews them yet, so the voters would stop within a day of a leaf expiring.
- **The Rust console's object-store adapter is not built.** A Rust console pointed at this store refuses to open its application root; the wiring is for the console that runs today.
- **Never applied.** No Raft group has been started in Kubernetes. Apply the group alone first, wait for three ready voters and a `/status` with a leader and `voters: [1,2,3]`, then import the existing tables with `objectd-migrate` while the console is stopped. Do not switch an endpoint to an empty store.

A one-replica quickstart BARN with a seed job belongs to the same change. It is not for production, and its seed job fails closed today because the seeder has no object-store adapter yet.

## Try it on one machine

`barn-stack` starts the replicated store and the SQL gateway on one workstation for development. It is not a topology: three processes are not three failure domains. See BARN topology and replicated objectd.
