---
type: Guide
title: "Node disk and registry care"
description: "The two loops that keep an on-premises node's disk from filling: the zfs-janitor disk steward and the registry keeper's retention. What each does, its thresholds and how to pause it."
tags: [tidde, admin, disk, registry, operations]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/admin-guide/node-disk-and-registry-care/"
---

# Node disk and registry care

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A full disk takes a node out: the kubelet evicts pods, builds fail and the cluster stops being able to repair itself. Two small loops in `tidde-system` prevent that. The **disk steward** (`zfs-janitor`) watches the node's ZFS pool, and the **registry keeper** keeps the node-local container registry from growing without bound. Both run as Kubernetes CronJobs rather than CI workflows, so they work when CI is what is broken. The manifests are in `grpc/infrastructure/apps/_shared/registry/keeper/`. For the doctor that reports on them, see [Autonomous doctor](/tidde/user-guide/agent-autonomous-doctor).

## The disk steward (`zfs-janitor`)

`zfs-janitor run` is one pass. The CronJob runs it **every 5 minutes** (`rust/crates/zfs-janitor`, logic in `rust/crates/zfsjanitor`; the Go command it replaced is superseded). A pass has five steps:

1. **Gate.** Read the loop's kill switch; if it cannot be read, the loop counts as paused. Check the allowlist, the denylist and the daily caps.
2. **Observe.** The pool, every snapshot, the registry and container-runtime stores, the runtime's images and the node's conditions.
3. **Reason.** Write an assessment in which each reason carries its figures.
4. **Act.** See below. Every action is measured.
5. **Record.** Write `tidde-system/zfs-janitor-record` and the pause contract `tidde-system/disk-steward-state`.

### What it does at each level

| When | Action |
| --- | --- |
| a snapshot is older than the grace (`DISKSTEWARD_SNAPSHOT_GRACE`, 6h) | destroy it, whether TIDDE made it or not |
| pool at or above the reclaim level (70%), or the node reports `DiskPressure` | destroy every snapshot, heaviest first; run registry retention with the build-cache age; remove unused node-registry images from the container runtime |
| pool at or above the pause level (80%), or `DiskPressure` | set `pause=true` in `disk-steward-state` until the pool is under the resume level (75%); the image build gate and the box-job queue read it |
| disk IO pressure (the host's 60-second `some` average) at or above 25% on two consecutive passes | pause as well, until it falls below 15% |

It never destroys a dataset, never uses recursive destroy, and never touches a held or cloned snapshot. Caps limit what one day and one run can do: `DISKSTEWARD_MAX_ACTIONS_PER_DAY` (48) and `DISKSTEWARD_MAX_BYTES_PER_RUN` (300G).

### Configuration

Environment only, from the `zfs-janitor` ConfigMap. Every value has a default; a malformed value is an error, never a silent default.

| Variable | Shipped value |
| --- | --- |
| `DISKSTEWARD_DRY_RUN` | `false` (the code default is `true`, observe only) |
| `DISKSTEWARD_POOL` | the node's pool name |
| `DISKSTEWARD_RECLAIM_AT_PERCENT` | 70 |
| `DISKSTEWARD_PAUSE_AT_PERCENT` | 80 |
| `DISKSTEWARD_RESUME_BELOW_PERCENT` | 75 |
| `DISKSTEWARD_IO_PAUSE_AT_PERCENT`, `DISKSTEWARD_IO_RESUME_BELOW_PERCENT`, `DISKSTEWARD_IO_TICKS` | 25, 15, 2 |
| `DISKSTEWARD_SNAPSHOT_GRACE` | 6h |
| `DISKSTEWARD_WERF_MAX_AGE` | 168h (build-cache stage age) |
| `DISKSTEWARD_REGISTRY_PATH`, `DISKSTEWARD_CONTAINERD_PATH` | the registry and container-runtime store paths |
| `ZFSJANITOR_NAMESPACE`, `ZFSJANITOR_HOST_EXEC` | `tidde-system`, `true` |

No image carries `zfs` or the runtime's client, and the devices are the host's, so the pod is privileged with the host PID namespace and runs each command through `nsenter -t 1` (`ZFSJANITOR_HOST_EXEC`).

### Stopping it

- The console's loop switch (**Agents › Loops**), or
- `kubectl -n tidde-system patch cronjob zfs-janitor -p '{"spec":{"suspend":true}}'`, or
- observe only: set `DISKSTEWARD_DRY_RUN=true`.

## The registry keeper

The node-local registry holds every image the cluster builds. The keeper has two CronJobs.

### Retention (`registry-retention`, weekly, and on demand)

Per repository it keeps: the `latest` tag, the 10 newest images (by distinct digest), anything pushed in the last 48 hours, and every digest a workload references. The `base/` repository (the digest-pinned base-image mirror) is never touched. A run, in order (`grpc/infrastructure/apps/_shared/registry/keeper/retention-cronjob.yaml`):

1. refuses unless it can list the workloads cluster-wide and found references in them;
2. deletes the rest by digest through the registry's v2 API;
3. tags every untagged revision a workload runs, so garbage collection keeps it;
4. unless a build is pushing, switches the registry **read-only**, proves it with a write probe, re-scans the workloads (restoring anything claimed meanwhile), runs the registry's garbage collection as a Job, then switches back and proves it writable;
5. records everything in `registry-keeper-record`.

While the registry is read-only, **pulls work and pushes are refused (405)**, and the registry pod restarts twice for a few seconds each. A policy that could delete everything is refused: at least the newest tag is always kept (`rust/crates/regkeeper/src/plan.rs`).

### Disk check (`registry-disk-check`, every 15 minutes)

It measures free space on the registry store's filesystem. Below **25% free** (ten points above the kubelet's 15% eviction threshold) it starts a retention Job from the template, unless one is running or ran in the last 6 hours. It also closes a read-only window that a dead retention pod left open.

### Configuration

The `registry-keeper` ConfigMap. An unset value is the default.

| Variable | Shipped value |
| --- | --- |
| `REGKEEPER_DRY_RUN` | `false` |
| `REGKEEPER_KEEP_NEWEST` | 10 |
| `REGKEEPER_MIN_AGE` | 48h |
| `REGKEEPER_EXCLUDE` | `base/` |
| `REGKEEPER_GC`, `REGKEEPER_DELETE_UNTAGGED` | `true`, `true` (deletes free nothing until garbage collection sweeps the blobs) |
| `REGKEEPER_TRIGGER_PERCENT`, `REGKEEPER_EVICTION_PERCENT` | 25, 15 |
| `REGKEEPER_COOLDOWN` | 6h |
| `REGKEEPER_DISK_TRIGGER` | `true` |
| `REGKEEPER_WERF_STAGE_MAX_AGE` | off unless set |

Dry run is not the default on purpose: an agent whose dry run defaulted on reported success on every run and did nothing.

- Decide and record, change nothing: set `REGKEEPER_DRY_RUN=true` in the ConfigMap.
- Measure and record, never start a retention run: set `REGKEEPER_DISK_TRIGGER=false`.
- Stop the weekly run: `kubectl -n tidde-system patch cronjob registry-retention -p '{"spec":{"suspend":true}}'`.

## Where things run

The retention and disk-check jobs still run the Go `tidde registry-keeper` command from the runner image. The Rust crate `rust/crates/regkeeper` holds the pure logic (reference extraction, the retention plan, the record encoding, the `REGKEEPER_*` parser and the disk trigger), proven against recorded Go output; the parts that need the cluster and registry clients are not ported. The disk steward is already the Rust `zfs-janitor` binary. Both loops write records that the console and the doctor read.
