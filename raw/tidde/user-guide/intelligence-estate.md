---
type: Guide
title: "Estate"
description: "The estate service TIDDE uses to test, explore and map registered data sources: what it dials, what it keeps and what it refuses."
tags: [tidde, user, intelligence]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Intelligence"
x-runink-order: 55
resource: "https://docs.runink.org/tidde/docs/user-guide/intelligence/estate/"
---

# Estate

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**Estate** is the shared service (`runink.ui.estate.v1.EstateService`) that shows what a tenant's registered sources actually contain:

- how their datasets group into data domains;
- how the sources are used;
- whether what a source *declares* about itself agrees with what its data *shows*.

It reuses FACE's estate engine (connect, graph, access) through the store library (`grpc/operators/tidde/internal/console/estate_server.go`).

> **Where it is in the console today.** The estate service is served on the console's gRPC-web endpoint, and its results feed Functional Lineage, Discovery and the BI modelling proposals. The console's Flutter build has no Estate page: the Estate and Data audit screens were removed from it, and its Intelligence overview has no Estate & reconciliation tab (`flutter/lib/features/intelligence/views/intelligence_overview_view.dart`). The per-connection **Test SQL access** (Settings › Integrations › Connections, and Intelligence › Storage) is a separate, read-only check through the SQL gateway. In the next release Intelligence gains a Sources page with a read-only SQL reader for every configured database.

> **Warning:** **Estate is the one place TIDDE dials a tenant source.** The only other dialer is the admin-only connectorsync probe, `POST /api/connectors/status/refresh`, which covers the connectors TIDDE publishes and never touches registry records. The agents (the data governance agent included) and `tidde connection register` dial **nothing**.

## The service

Its read RPCs are `ListSources`, `GetSourceDescription`, `GetAccessPatterns`, `GetEstateMap` and `GetReconciliation`. Its dialing RPCs, `TestSource`, `ExploreSource`, `ReadAccessPatterns` and `MapEstate`, are admin-write (`grpc/operators/tidde/internal/console/grpcweb.go`).

## Reads never dial

The read RPCs answer from what the last dialing action committed. Nothing dials on a read, a timer or a page load.

## The four dialing actions

Each is **admin-write**, restricted to the Intelligence admin list when one is set (`TIDDE_INTELLIGENCE_ADMINS`; unset means every identity the console admits). Each is audited with the outcome, including refusals.

| Action | Audit action | Budget | What it does |
| --- | --- | --- | --- |
| `TestSource` | `estate.test` | 20 s | Checks that the source answers with its credentials |
| `ExploreSource` | `estate.explore` | 90 s | Reads the catalogue: datasets, columns, types, declared keys, view dependencies, and profile statistics where the engine has them |
| `ReadAccessPatterns` | `estate.access` | 90 s | Reads the source's own access views over a window of `window_days`, 1 to 90 (default 30) |
| `MapEstate` | `estate.map` | 15 min per run, 30 s per source | Builds the estate domain map across sources. It returns at once and runs in the background, one run in flight per console |

A second map while one is running is refused: `map run … started by … at … is still in flight; one run at a time`.

**Credentials** are opened with the registry's audited `Credentials` read for **one** engine call and then dropped. They are never stored, returned on the wire, logged or handed to an agent. Engine errors are scrubbed before they are recorded.

## Choosing the runner

Every action first decides the **effective runner** from the request's optional `runner` field:

| `runner` on the request | Effective runner |
| --- | --- |
| absent (empty) | The connection's binding. An empty binding means `console` |
| `console` | **Runink managed**, explicitly, even for a connection bound to a self-hosted runner |
| a runner name | That registered runner |

A name must be a DNS label or `console`. **`console` dials in-process.** Actions run on `console`; a choice of any other runner is refused: no bundle is opened, the engine is not called, and there is no fallback to another runner. The refusal names the state it found:

| State found | Outcome |
| --- | --- |
| Not registered | `runner_unknown` |
| Revoked | `runner_revoked` |
| Pending (not enrolled yet) | `runner_offline` |
| Active, not connected | `runner_offline` |
| Active and connected | `runner_offline` ("connected; …": this never claims the runner is down) |
| Registry unreadable | `failed` ("runner registry unavailable"; never `runner_unknown`) |

In a map run, the `runner` routes every source, and a refused source becomes a gap in the map. Runners themselves are managed on **Settings › Integrations › Runners**.

## The values boundary

The estate adapter is the boundary where values stop. It copies structure and counts field by field into record types that have **no field** for a cell, MIN/MAX, a sample row, a principal name or a credential. Tests guard this boundary (`ui/estate` `boundary.go`).

| Kept | Never kept |
| --- | --- |
| Datasets, columns, types, nullability, declared keys | Sampled values, sample rows |
| Row counts, NULL counts, DISTINCT counts (with their basis) | MIN / MAX / mean (a customer cell) |
| Access counts: reads, writes, distinct principals | Principal names |
| Outcome, time and actor of each action | Credentials |

**Explore profiling limits.** Where the engine supports `statistics`, Explore computes per-column aggregates over **at most 25 datasets**. Only DISTINCT and NULL counts cross the boundary.

**No confidence number.** Domains carry an evidence class (declared, measured or weak) and every edge carries an evidence kind. A `GUESS` edge is never styled like a declared key.

## Storage

The documents are kept in the console's own encrypted store:

| Document | Contents | Budget |
| --- | --- | --- |
| `var/lib/estate` | Per-source last action, access counts, map runs | 512 KiB |
| `var/lib/estate-map` | The last committed map | 768 KiB |
| `var/lib/estate-desc-<h>` | One source's last Explore, with `h` = sha256(id)[:16] | 768 KiB |

## What Estate records as data lineage

When an Explore, ReadAccessPatterns or MapEstate **commits**, the console records what it observed as data lineage, in process (no HTTP hop, no ingest token), under the publisher `tidde-resolve`. The app ingest refuses that publisher name from anyone else with a 403.

| Edge kind | Between | From |
| --- | --- | --- |
| `DECLARED_FOREIGN_KEY` | dataset to dataset | Explore's declared keys, and the map's declared keys |
| `INFERRED_*` placement | dataset to domain | The map, **only** for domains whose members come from two or more sources |
| `OBSERVED_ACCESS` | dataset to principals | Access counts, only where a stated read or write count is above zero |
| `DECLARED_VIEW_DEPENDENCY` | base to view | The source's own catalogue: Postgres `pg_depend`, MySQL `VIEW_TABLE_USAGE` |

Not recorded: `GUESSED_COLUMN_OVERLAP` (a guess is not an observation) and catalogue containment. Each edge carries only qualified names, the kind, counts and provenance: no constraint or column name, no detail text and no admin identity.

Edges are deduplicated source to destination. Each commit **replaces** its own scope's claims (`explore:<id>`, `access:<id>`, `map`), and claims **expire after 30 days**. The estate lineage key is capped at 256 edges / 512 KiB, and the weakest edges are dropped first and counted (`grpc/operators/tidde/internal/console/datalineageresolve.go`).

## Refusals you will see

- On a console with no sign-in, a dialing action is refused: dialing a tenant source would be unattributable. Configure sign-in first.
- A `PermissionDenied` means your identity is not an Intelligence admin.

More in **Troubleshooting**.
