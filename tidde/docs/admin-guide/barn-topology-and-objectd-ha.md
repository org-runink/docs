---
type: Guide
title: "BARN topology and replicated objectd"
description: "How BARN's object store is meant to run as three replicated nodes, what exists today as manifests and as a local stack, and what is not applied to any cluster."
tags: [tidde, admin, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/admin-guide/barn-topology-and-objectd-ha/"
---

# BARN topology and replicated objectd

BARN stores its tables as objects. Under it sits **objectd**, TIDDE's S3-compatible object store. For the application metastore, objectd is meant to run **replicated**: three nodes that agree through Raft, so that BARN keeps answering when one node is lost. This page says what exists, what does not, and how to try it.

**Status in one line.** The Kubernetes manifests for the three-node group are in the repository, but **nothing in them is applied to any cluster**, no parent kustomization references them, and the container image and the exact environment contract are not final. Treat this as the design and the manifests, not as a deployed service (`grpc/infrastructure/apps/_shared/objectd-ha/README.md`). What does run today is a local, single-machine stack that starts the real three-node store for testing (`rust/crates/barn-stack`).

## The topology

| Part | What it is |
| --- | --- |
| three **voters** | `objectd-ha` pods named `objectd-ha-0` to `-2`, each with its own volume; they elect a leader and replicate through Raft |
| `objectd-ha` Service (port 9000) | the S3 edge clients use. It routes by readiness: a node is ready only while it is in quorum, so a partitioned minority node leaves the endpoints and clients never reach it |
| `objectd-ha-peers` headless Service (port 9444) | peer discovery for the Raft plane. It publishes not-ready addresses on purpose, so a cold start cannot deadlock (no readiness without quorum, no DNS without readiness) |
| admin listener (port 9090) | `/status` and `/metrics`: leader, term, quorum, applied index |

What the manifests set (`statefulset.yaml`, `services.yaml`, `poddisruptionbudget.yaml`, `networkpolicy.yaml`):

- **StatefulSet** of 3 replicas, started in parallel (Raft needs a quorum to start, so ordered start would wait for nothing), a volume per pod (100 GiB request in the base, StorageClass `objectd-ha-local`), required anti-affinity and a spread constraint across nodes.
- **Hardened pods**: non-root, read-only root filesystem, all capabilities dropped, the default seccomp profile, no service-account token.
- **Probes.** Liveness stays healthy even out of quorum, so a minority node is not restarted into a worse state; readiness means in quorum; a long start-up probe (up to 20 minutes) lets a replaced node pull a snapshot first.
- **Disruption budget**: at most one voter unavailable at a time.
- **Network policy.** Peer traffic only from the same pods; clients and the admin port only from the namespaces that run TIDDE and the Runink apps; egress limited to DNS, peers and the cluster's own address ranges.
- **Secrets by reference only**: `objectd-ha-credentials` (the same on every node), `objectd-ha-kek` (the envelope key, the same on every node, to be backed up off the machine) and `objectd-ha-peer-tls` (a CA certificate plus a certificate and key per node from the mesh issuer). No secret value is in any file.
- **Peer certificates live at most 24 hours**, and a node refuses longer ones. Something must renew them; the base does not include a renewer.

Because the quorum is two of three, losing one node is survived without interruption. Losing two removes the quorum: queries then fail and readiness goes red until a node returns. A reader can still be served a cached listing, marked stale, for a bounded time (see [BARN SQL gateway](../../developer-guide/barn-sql-gateway/)).

## What is not settled

The base manifests say it themselves, so plan around it:

- The `objectd-ha` image and its environment contract (the variable names, the leader-hand-off hook on shutdown and the admin routes) are placeholders to be reconciled with the binary before a first apply. The image reference in the base is a placeholder tag that cannot be pulled by design.
- No in-cluster Raft group has been started yet.
- Node-level high availability needs three schedulable nodes. On a single-node cluster the three voters survive a pod loss, a rolling update and a restart, but a node or disk loss takes all three.

### In the next release

A TIDDE-specific component that deploys this group in the `tidde-system` namespace as the application metastore, with wiring for the console and the SQL gateway, is a change that is not on the main branch yet. It is also not applied by anything, and it lists its own open items: no pushed image, the credentials file assembled by hand, no certificate renewer, and the Rust console's object-store adapter for its application root not yet built. A one-replica quickstart BARN with a seed job is part of the same change.

## Try it locally with barn-stack

`barn-stack` starts the **real replicated store** and the SQL gateway on one machine, for development and demonstrations. It is a tool for a developer's or an operator's workstation, not a production topology: three processes are not three failure domains.

```sh
barn-stack up            # certificates and secrets, three store nodes, seed data, the gateway over TLS, tokens
barn-stack status        # leader, per-node applied index, gateway readiness, tenants and row counts
barn-stack down          # stop everything; --purge also removes data, certificates and secrets
```

| Command | Use |
| --- | --- |
| `kill n1\|n2\|n3` | SIGKILL a node, to watch a leader election |
| `start n1\|n2\|n3` | start a stopped node again from its own disk |
| `partition n1\|n2\|n3`, `heal n1\|n2\|n3` | freeze and resume a node. It stays alive and answers nothing; it is a frozen process, not a cut network link |
| `tokens` | mint fresh 24-hour tokens and print how to use them |
| `sql <tenant> "<statement>"` | run one statement through the gateway over TLS |
| `connect-source <name>` | print the client settings for a registered data source (no secrets) |
| `renew` | re-issue the node certificates (the stack also does it automatically) |
| `logs [--node P] [--tail N]` | last log lines; `P` is `n1`, `n2`, `n3`, `proxy` or `gw` |

Global options: `--home DIR` (default `~/barn-stack`), `--bin-dir DIR`, `--port-base N` (default 15400; every port stays within base to base+99) and `--host ADDR` (`rust/crates/barn-stack/src/main.rs`).

How it is built: the nodes, a failover proxy (what a Kubernetes Service is in production) and the gateway run as `systemd --user` units inside one slice that carries a CPU and memory cap, so stopping the slice leaves no process behind. The TLS certificates come from a scratch CA generated by `up`, valid for a short time, which is why the stack renews the node certificates itself. Nothing touches a cluster. The gateway reaches the store over loopback and presents TLS to clients.

A leader election under load looks like this: kill the leader with `barn-stack kill`, keep querying; one statement may fail once with SQLSTATE `08006` or `57014` while a new leader is elected, then queries succeed again, and `barn_meta.cluster` shows a new leader and a higher term. The stack's errors are `BARN-STACK-001` to `-011` (`rust/crates/barn-stack/ERRORS.md`), for example `BARN-STACK-006` when the store did not become ready (read the node's log for the cause, often an expired or over-long certificate, or a port clash).

## Watching a replicated store

Whichever way the store runs, the gateway and the console show it:

- `barn_meta.cluster`, `barn_meta.store_nodes` and `barn_meta.cluster_events` in SQL.
- The **Cluster nodes** and **Trace** sections of the Barn page (see [Barn in the console](../../user-guide/barn-console/)), which read each node's admin listener: state, lag, heartbeat, free disk and build.
- `/ready` on the gateway stays green without a quorum but says `store_quorum=false`; the gauge is `barn_store_quorum`.
