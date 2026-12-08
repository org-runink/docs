---
type: Guide
title: "Data audit & lineage"
description: "The audit verdicts on Overview, and how to read data lineage and deploy lineage."
tags: [tidde, user, intelligence]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Intelligence"
x-runink-order: 55
resource: "https://docs.runink.org/tidde/docs/user-guide/intelligence/audits-lineage/"
---

# Data audit & lineage

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Three views answer "what happened" questions:

- **Audit verdicts** on the Overview assess the platform and the agents' models.
- **Lineage** shows how data moves. It is the Functional Lineage section of Intelligence overview's Overview tab (`?tab=lineage`).
- **Deploy lineage** shows whether a commit shipped. Despite the name, it is about the CD pipeline, not data. It is a tab of Agent runs (`?tab=deployLineage`).

## Audit verdicts

The Overview's **Audit verdicts** strip has two tiles in this build: the **Platform audit** and **Agents & models**. There is no data audit tile or `?tab=dataAudit` link in the console today; the earlier data audit panel was removed (`flutter/lib/features/audits/audit_verdict_strip.dart`).

The **Platform audit** is an assessment, not the audit log. Each of its checks is the latest result an existing endpoint serves, and each read fails on its own, so one unreadable check does not hide the others. **Details** opens the full panel (`?tab=platformAudit`). Its one action is re-verifying the audit chain (`GET /api/audit/verify`). The audit chain itself is read in the Agent runs panel.

**Agents & models** says whether every agent that calls a model resolves a complete model chain, and counts the agents with a gap. **Details** opens the agent page in Fleet.

## Lineage

The lineage page reads `GET /api/data-lineage` (session-gated, GET only). It combines:

- the **declared** topology from the connection registry;
- the **observed** flows that apps have published.

Observations come from two origins, and the page never mixes them. Every edge and publisher carries `origin: "app"` or `origin: "resolve"`:

- **App edges** carry movements and rows. Graph links are drawn from app edges only.
- **Resolve edges** carry structure. They come from the estate service when an Explore, access read or map commits (see [Estate](/tidde/user-guide/intelligence-estate)). `DECLARED_VIEW_DEPENDENCY` edges record which datasets a view reads.

The structural half can be observed by TIDDE itself. The movement half needs an app to publish. With no app publishing, the gap is named in `unmeasured[]` as `app flow lineage`.

### How apps publish: POST /api/data-lineage/edges

Apps **push** their lineage. The console never reaches into an app pod. The body is a bounded rollup of the distinct source to destination pairs the app observed, with movement and row counts, plus the publisher's own status: whether capture is durable, and how many records it observed and dropped.

| Case | Response |
| --- | --- |
| no ingest credential configured | 503: `observed lineage ingest is not configured (…)` |
| wrong bearer token | 403: `bad ingest token` |
| `app` missing | 400: `app is required` |
| `app` is `tidde-resolve` | 403. That name is reserved for the console's own observations |
| no observations and no edges | 400. A publisher with nothing to say must stay silent |

The credential is the same agent-health ingest credential the applications already hold; TIDDE issues it (`grpc/operators/tidde/internal/console/datalineageingest.go`).

## Deploy lineage (?tab=deployLineage)

`GET /api/lineage` (session-gated) answers "did my change ship?" from measurements. Per image, it follows six stages: merged, agents saw it, built, landed in the registry, rolled, running.

- The delivery workflow records what it rolled, and the console reads it back.
- The build leg comes from the image build's registry probe of `/v2/<repo>/tags/list`.
- Each stage is `ok`, `warn`, `failed` or **unmeasured**. Unmeasured is used freely: a build leg with no digest record, a commit older than the run store's retention, or a workload whose pods could not be read.

Add `?sha=<commit>` to ask about one commit. The answer starts from `found: false` and state unmeasured, and fills in only what it could measure (`grpc/operators/tidde/internal/console/lineage.go`).

> **Note:** Deploy lineage is **not** data lineage. It tracks container images through CI/CD. Lineage above tracks data between sources.
