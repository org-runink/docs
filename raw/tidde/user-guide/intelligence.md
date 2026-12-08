---
type: Guide
title: "Intelligence"
description: "What Intelligence holds in the TIDDE console: one page, Intelligence overview, with its tabs, and the three rules every page follows."
tags: [tidde, user, intelligence]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Intelligence"
x-runink-order: 55
resource: "https://docs.runink.org/tidde/docs/user-guide/intelligence/"
---

# Intelligence

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**Intelligence** is what TIDDE knows about the data estate it manages. In the console's current rail it is one row, **Intelligence overview** (`?tab=resolve`). Every figure comes from TIDDE's own services: a figure TIDDE cannot compute is drawn as **absent, with the reason**, never as zero (`flutter/lib/core/widgets/absence.dart`).

| Tab | What it holds | Page |
| --- | --- | --- |
| **Overview** | functional lineage, BI modelling proposals (Kimball or Data Vault), CRISP-DM and DAMA-DMBOK coverage | **Intelligence overview** |
| **Experiments & models** | experiment runs, registered models and their stages | **Intelligence overview** |
| **Discovery** | feature and category discovery over the estate TIDDE already knows | **Intelligence overview** |
| **Lore** | the knowledge graph: search, neighbours, details, explain traces, ingest | **Knowledge graph** |
| **Storage** | Barn status, tables, commit log, events and SQL access (platform admins only) | **Intelligence overview** |
| **Machines** | River nodes enrolled with this TIDDE (platform admins only) | **Intelligence overview** |

(`flutter/lib/features/intelligence/views/intelligence_overview_view.dart`.)

Where a source is connected is **Settings › Integrations**, not this page. The service TIDDE uses to test, explore and map a registered source is described under **Estate**.

> **Regrouped rail:** the rail is regrouped (Fleet, Intelligence, Swarm, Improve, Build, Govern, Observe), and Intelligence gains a **Sources** page with a read-only SQL reader for every configured database. This guide describes the console as it is today.

## Three rules every page follows

- **Absent is a state, not a zero.** A figure that cannot be computed is a `Kpi` with no value and a non-empty `absent_reason`. Each response also carries a `Provenance`: `LIVE`, `DEFAULT`, `EMPTY` (nothing has been uploaded) or `UNAVAILABLE` (the store could not be read).
- **Reads never dial.** A page load, a timer or a read RPC never contacts a tenant source. Only an admin's confirmed action dials.
- **Writes are attributable and audited.** Every non-read attempt is recorded in the console's audit chain, including refusals. With no sign-in configured, every write is refused (`grpc/operators/tidde/internal/console/grpcweb.go`).
