---
type: Guide
title: "Topology and the replicated object server"
description: "BARN, the application metastore engine, keeps its tables as objects. The object store under it is objectd. For a metastore that must keep answering when a machine is lost, objectd runs replicated (the objectd-ha binary): three"
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 110
resource: "https://docs.runink.org/barn/admin-guide/topology-and-objectd-ha"
---


# Topology and the replicated object server

BARN, the application metastore engine, keeps its tables as objects. The object store under it is **objectd**. For a metastore that must keep answering when a machine is lost, objectd runs **replicated** (the `objectd-ha` binary): three voters that agree through Raft. This page says what the group looks like, how it is addressed, how its identity works and which rules you must not break.

**Status.** The topology and its scripts are documented as *prepared, not run*: nothing in the store repository's topology document was executed end to end against real hosts. The code and its tests exist; a cross-host run is the first real proof. What runs in production today is the single-node objectd.

For the console view of the same group see BARN topology and replicated objectd in the TIDDE guide. To operate it see [Operating BARN](/barn/admin-guide/operating-barn).

## The group

| Part | What it is |
| --- | --- |
| **Voter** | one `objectd-ha` process with its own data directory. Three voters elect a leader and replicate every write |
| **Initialising voter** | the voter with the lowest node id. It creates the group on first start (see Start order) |
| **Data host** | the host that also serves the applications and, during a migration, still holds the old single-node store |
| **Voter-only host** | a host that votes but never serves applications |

Every voter runs the S3 edge itself. A read is served locally; a write that arrives at a follower is forwarded to the leader. The edge is a library inside the node, not a separate process.

The documented deployment is **one systemd unit per host** (`objectd-ha@<group>.service`), the same file on every host, running one static binary as an unprivileged user. Only the environment file, the cluster file and the limits drop-in differ between hosts. One group serves one application instance; each further group gets its own ports (add 10 to each) and its own secrets directory.

### Roles, not host names

Write your own plan in roles. A realistic plan:

| Role | Node id | Serves applications | Starts |
| --- | --- | --- | --- |
| Voter A (initialising) | 1 | yes, through a host-local endpoint | last |
| Voter B | 2 | yes, through a host-local endpoint | second |
| Voter C (voter-only) | 3 | no | first |

An application reaches the store through the node on its own host. Cross-host failover for one application is not provided by this layout: the application instance lives on one host.

## Ports and listeners

| Listener | Port (first group) | Protocol | Who may connect |
| --- | --- | --- | --- |
| Peer | 9444 | mutual TLS 1.3 | the other two voters only |
| S3 | 9100 | S3 over HTTP, SigV4 | the host's applications; the other voters while you verify |
| Admin | 9090 | HTTP: `/status`, `/metrics`, `/events`, `/admin/*` | **loopback only** |

Firewall: 9444 from the two peers only; 9100 from the host's application network (and from the peers while verifying); nothing public. Admin changes are signed with a key derived from the node's KEK, so an admin command must run with the node's KEK file and cluster name (`BARN-HA-NODE-009`).

## Addresses: IPv6 first, IPv4 as a failsafe

The node checks every peer address itself:

| Address | Accepted |
| --- | --- |
| IPv6 loopback, ULA `fc00::/7`, link-local `fe80::/10` | always |
| IPv4 loopback, RFC 1918 private, link-local | only when `OBJECTD_HA_ALLOW_IPV4=true` |
| Carrier-grade NAT `100.64.0.0/10` | refused: it is not an RFC 1918 range |
| IPv6 forms that embed an IPv4 address (`::a.b.c.d`, `64:ff9b::/96`) | refused |
| Any public address | refused |

The preflight fails on a forbidden address before anything starts. Example peer list, with documentation addresses:

```sh
# one entry per voter, in node-id order
OBJECTD_HA_NODES="1=[2001:db8:10::1]:9444,2=[2001:db8:10::2]:9444,3=[2001:db8:10::3]:9444"
```

The list must hold an **odd** number of voters including this node; an even count is refused (`BARN-HA-NODE-007`).

## Certificates and identity

Voters authenticate each other with **short-lived workload certificates**, not passwords.

| Rule | Value |
| --- | --- |
| Peer transport | mutual TLS 1.3 |
| Files per node | `ca.crt`, `<replica>.crt`, `<replica>.key` in the TLS directory; re-read when they change |
| Identity | exactly one URI name (SPIFFE form) in the certificate, for example `spiffe://example/ns/objectd-ha/sa/objectd-ha-a` |
| Allow-list | `OBJECTD_HA_SPIFFE_ALLOW` lists the identities that may be peers |
| Lifetime | a leaf valid for more than 24 hours (plus 2 minutes of tolerance) is **refused** |
| Clock | forwarded requests and admin calls older or newer than 30 seconds are refused |

The repository's renewal script asks the mesh workload issuer for a new leaf using a bound service-account token. It runs from a timer every 6 hours against 23-hour leaves, which leaves 17 hours of slack. If the issuer is down longer than that, leaves expire and peers refuse the node, which looks exactly like a host being down. Plan a break-glass way to issue a leaf by hand and alert when a leaf has less than 8 hours left. The CA private key never reaches a node.

Errors: `BARN-HA-NODE-004` (identity missing or invalid), `BARN-NET-001` (peer link failed), `BARN-NET-002` (peer rejected: identity, cluster, removed member or wire version).

## The key-encryption key

All three voters hold the **same** KEK file (base64, 32 bytes, mode 0400). It seals the replicated log, signs admin calls and opens `seal_at_rest` objects. Generate it once, copy it over an encrypted channel and **back it up off all three hosts before the first start**. A lost KEK is lost data. See [Backup, restore and rotation](/barn/admin-guide/backup-restore-and-rotation).

## Start order

The first start creates the group, so order matters once and only once.

1. Start voter C (node 3). It logs `bootstrap_waiting`.
2. Start voter B (node 2). It logs `bootstrap_waiting`.
3. Start voter A (node 1, the lowest id) **last**. It must reach both others, creates the group and logs `bootstrap_initialised`.

If voter A starts first it waits and logs `BARN-HA-NODE-013` (no membership yet). After the first initialisation the start order no longer matters: each node recovers from its own log.

## Quorum rules

Three voters, majority two. A write commits when the leader and one more voter have flushed it to disk. A large object needs a chunk quorum of two as well. A linearizable read needs the leader to confirm a majority. Reads of immutable keys, and reads that opt in with `x-runink-consistency: stale; max-staleness=<ms>`, need no quorum; a follower too far behind refuses instead of answering silently stale (`BARN-EDGE-005`).

| Situation | Writes and linearizable reads | Reads of immutable keys, bounded-stale reads |
| --- | --- | --- |
| All three up | yes | yes |
| One voter down | yes, no client-visible effect (a leader election first if it led) | yes |
| Two voters down at once | **no**: 503, `raft_quorum_lost` | yes on the survivor |
| All three down | no | no; each node recovers from its own log on restart |

Two voters down loses **availability, not data**: every acknowledged write was flushed on at least two of three disks, so everything returns when one of them comes back. Data is lost only if two disks are destroyed and they are exactly the two that held a write. That is a backup case, not an availability case.

### The rules that follow

- **Never stop or reboot two voters at once.** With one down you have no spare left.
- Before you touch any host, run `health` on the other two and see one leader, the same term and `in_quorum: true`.
- Change one host at a time.
- A voter hands leadership over by itself when it stops (`OBJECTD_HA_TRANSFER_LEADERSHIP_ON_STOP`). To move it yourself: `objectd-ha transfer-leader --to <node id>`.
- Never replace a voter by reusing its id: a replaced voter's id is never reused (`BARN-HA-NODE-008`).

A write whose outcome is unknown (`BARN-EDGE-004`, `x-runink-outcome: unknown`) may still commit. Read the key back before you retry.

## Raft timing

Defaults: heartbeat 50 ms, election timeout 300 to 600 ms, pre-vote on. They are tuned for a local network. The node reads them from `OBJECTD_HA_RAFT_HEARTBEAT_MS` (5 to 10000), `OBJECTD_HA_RAFT_ELECTION_MIN_MS` (at least 4 times the heartbeat) and `OBJECTD_HA_RAFT_ELECTION_MAX_MS` (above the minimum, at most 120000). The breaker that holds a failing peer out is `OBJECTD_HA_BREAKER_THRESHOLD` (default 3) and `OBJECTD_HA_BREAKER_MAX_MS` (default 10000). Voters may differ in their election timeouts, which is a liveness choice, never a safety one. Out-of-range values stop the node with `BARN-HA-NODE-026`.

The store's topology document, written earlier, says these knobs do not exist yet. The code on main has them. Use them for a voter on a slower or lossier link: a longer election timeout makes it campaign only after longer silence.

A group of two voters tolerates no failure (quorum is two of two), so a third voter cannot be demoted to a non-voting learner to save resources. Learners are for a fourth or fifth node: read capacity or a recovery copy.

## What is not settled

- No cross-host run exists: the soak test runs three processes on one host over loopback.
- The renewal path against the mesh issuer is unverified end to end.
- Behaviour on a lossy link beyond the loopback test is not measured.
- Rollback after writes through the new group has no automatic path (see [Backup, restore and rotation](/barn/admin-guide/backup-restore-and-rotation)).
