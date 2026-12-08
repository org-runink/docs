---
type: Guide
title: "Quickstart BARN"
description: "A single-node object server (objectd) deployed beside the other quickstart data sources, in the data-systems namespace. It holds the Quillmere Freight Lines demo data: the same business the other quickstart sources describe, kept"
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Start here"
x-runink-order: 50
resource: "https://docs.runink.org/barn/user-guide/quickstart"
---

# Quickstart BARN

> **Next release. Not for production. Not yet run in a cluster.** The quickstart BARN and its seed Job are in an open change. The files render, the seeder is tested against a real object server on a workstation, and nothing has been applied to a cluster. It has one replica and no high availability.

## What it is

A single-node object server (`objectd`) deployed beside the other quickstart data sources, in the `data-systems` namespace. It holds the **Quillmere Freight Lines demo data**: the same business the other quickstart sources describe, kept as BARN tables and objects, so you can try the engine on realistic data.

It is **not** TIDDE's own application metastore. That is a separate, replicated deployment (see [Topology and the replicated object server](/barn/admin-guide/topology-and-objectd-ha)). The demo BARN never holds TIDDE's own application data.

| Property | Quickstart BARN |
| --- | --- |
| Replicas | 1, strategy `Recreate` |
| Transport | HTTPS only, port 9000, with a private CA |
| Storage | a temporary volume, 1 GiB limit: lost when the pod is replaced |
| Credentials | a read-only key for the registered connection; a separate seed key; a quickstart-only sealing key, never the production one |
| Pod security | non-root, read-only root filesystem, no capabilities, default seccomp profile |

## What is in it

- **Tables.** 54 business tables in the Barn tenant `quillmere` (35 in the `ops` schema, 19 in `recovery`) holding 45,901 rows, plus two descriptor tables, `meta.columns` (568 columns) and `meta.relationships` (56 foreign keys). See [The quickstart data](/barn/user-guide/quickstart-data).
- **Objects.** 202 files in three buckets: `quillmere-claims` (10), `quillmere-edi` (191) and `quillmere-exports` (1).

Nothing is invented for BARN: every row and file comes from FACE's committed quickstart sources.

## How you use it

1. The platform operator deploys it: [Deploy the quickstart BARN](/barn/admin-guide/deploy-the-quickstart-barn).
2. A short-lived read-only credential is minted: [Access and credentials](/barn/admin-guide/access-and-credentials).
3. You connect with a PostgreSQL client and run read-only SQL: [Query the quickstart data](/barn/user-guide/query-the-quickstart-data). The gateway refuses every write.

Because the volume is temporary, the data is loaded again after any restart: delete the Job `barn-quickstart-seed` and apply it again. A second run writes nothing that is already there.

## What is not ready yet

- **No cluster run.** The seeder image is not built or tagged, and the Job has not run. The image tag reads `RELEASE-TAG-UNSET` until it is, and cannot pull, on purpose.
- **The gateway for this store is not deployed.** Querying needs the SQL gateway pointed at the quickstart BARN with a read-only token. Until then you cannot query the quickstart BARN from a client.
- **The `barn-quickstart` connection stays blocked** until the credentials and CA are supplied by the operator who manages quickstart connections.
- The namespace's network policy still names an older namespace, so the quickstart BARN admits the TIDDE namespace and FACE's namespace explicitly, on port 9000 only.

To try read-only BARN SQL today, use the gateway against a store you run: [SQL gateway reference](/barn/developer-guide/sql-gateway-reference).

Next: [The quickstart data](/barn/user-guide/quickstart-data).
