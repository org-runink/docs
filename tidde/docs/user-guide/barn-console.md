---
type: Guide
title: "Barn in the console"
description: "The Barn page in the console: check the storage layer is healthy, browse its tables and commit log, trace one request, and get a short-lived SQL login."
tags: [tidde, user, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Intelligence"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/barn-console/"
---

# Barn in the console

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Barn is the application metastore: where TIDDE keeps its own business content, catalogs and configuration values. The Barn page shows what the storage layer is doing, read from the Barn SQL gateway, "like any database allows". It is read-only: nothing on the page changes data.

**Where.** Intelligence overview › **Storage** (`?tab=resolve`). It is shown only to platform administrators; for anyone else the section is not built (`flutter/lib/features/barn/barn_view.dart`). The routes behind it are platform-only on the server as well (`rust/crates/tidde-console/src/s32_barn/mod.rs`).

**Honesty rule.** Every value is what the gateway or a store node answered. A part the server cannot provide is one line in a notice strip ("<part> is not available from the server"), never a placeholder or a zero.

## Status

One strip at the top: whether the **gateway is reachable**, whether it is **ready**, whether the store is **single node** or **replicated**, and for a replicated store whether it has a **quorum**. Below it, the gateway's **version** and the **replica** that answered.

If the gateway is unreachable the page says so; the other parts then show as not available.

## Cluster nodes

For a replicated store, one row per node: node, role, term, commit and applied index, last contact, health, host, lag, heartbeat, free disk and build. Read it like this:

- A node that does not answer stays in the list as **Unreachable**, with the last time this console saw it ("last seen …", or "not seen since this console started").
- A field a node does not report reads **not reported**, never a guess.
- A node whose build differs from the majority is marked **differs from majority**; a build that does not report its commit is **unknown build**.
- A follower that has never heard from the leader says **never heard from the leader**.

## Tables

Every table you may see, with its tenant, head version, files, bytes, rows, tombstones and last commit. **Stale** marks a listing served from cache because the store could not be read. Filter by **Tenant**.

**Rows** counts stored records, including keys that were later overwritten and deleted-key tombstones, until a compaction merges them. It can be larger than the number of live rows.

## Commit log

Select a table to see its commits: version, time, writer, operation, files added and files removed. The head version in Tables is the last version here.

## Events

The gateway's recent events: time, level, event, message and error code. Filter by **Level**. Events never contain row contents; the gateway cuts statements and keeps no tokens or passwords (`docs/design/barn-sql-gateway-runbook.md`).

## Recent errors by code

The same events grouped by error code, with a count, the cause and the hint. Use it to see whether one problem is repeating, then look the code up in the reference (`rust/crates/tidde-barnsql/ERRORS.md`).

## Trace

Paste a **trace id** (32 hexadecimal characters) and press **Find**. The console follows that id across the store nodes and the gateway and lists the events in time order, from every source that answered. Each source says how many events it contributed and how many lines it could not read; lines that do not parse are counted, never guessed at. If nothing carries the id, the page says: "No event carries this trace id in the sources that answered." (`rust/crates/tidde-console/src/s32_barn/trace.rs`).

A trace id is in the gateway's log lines (`trace_id`) and in the audit line of a console action.

## Buckets

Per store node, the buckets it holds, with object counts, whether each is append-only and whether it is sealed at rest. A node that does not say whether its buckets are sealed reads as not reported.

## Connect

**Connect DBeaver or psql** gets you a short-lived SQL login, limited to the tenants and tables you choose.

| Field | Rule |
| --- | --- |
| Tenants | comma separated; at least one, and only tenants the console is configured to offer |
| Tables | optional, comma separated; narrows the login to those tables |
| Lifetime in minutes | 1 to 480 (8 hours at most) |
| User name | no spaces; it labels the audit rows |

Press **Create login**. The dialog shows the host, port, database, user, SSL mode and the password, with a **Copy password** button and the DBeaver steps: create a PostgreSQL connection, enter the host, port, database and user, paste the password and leave **Save password** off, set the SSL mode as shown and press **Test Connection**.

The password is **shown once** and is not kept: the dialog holds it only while it is open, and the page never stores or logs it. The login expires at the time shown. The console records the action in the audit chain without the credential. If the console has no signing secret, the request is refused with "token minting is not configured". For what you can then do with the login, see Barn SQL gateway.

## Data sources (SQL access)

Registered SQL connections can be tested and given a client token here, exactly as on the connection's row. See [Data sources and Test SQL access](../data-sources-and-test-sql-access/).

