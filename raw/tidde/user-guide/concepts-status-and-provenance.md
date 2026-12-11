---
type: Concepts
title: "Status and provenance"
description: "The console is built around one rule: it never shows a health or a number that nobody measured. This page explains how that rule appears on screen and in the API, so you can tell h."
tags: [tidde, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 5
resource: "https://docs.runink.org/tidde/user-guide/concepts-status-and-provenance/"
---

# Status and provenance

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The console is built around one rule: **it never shows a health or a number that nobody measured.**
This page explains how that rule appears on screen and in the API, so you can tell *healthy* from
*not measured*, and a *measured* figure from a *derived* one.

## Three kinds of value

Each value on a page carries a provenance, drawn next to its source
(`ui/foundation/flutter/lib/src/kit/provenance.dart`):

| Provenance | Meaning | Example |
| --- | --- | --- |
| **measured** | read from a live source on this request | the Overview header's `kube-api` source when the dashboard read succeeded |
| **derived** | real inputs, computed output: an estimate, a cached answer, a value the platform declares rather than observes | a figure computed from measured values |
| **absent** | not available; the reason is shown instead of a value | the header's source when the dashboard read failed |

An absent value is never drawn as zero, empty or green.

## Verdicts

A status indicator shows one dot, one headline, the source and the time, and an explicit absent form with the reason. Tones run from ok, info and neutral to warn and danger.

**Green is earned.** An empty list has nothing to judge, so it is neutral, not a pass. For example,
the **Client instances** tile on Overview is neutral when there are no instances, green only when every instance
is ready, and amber otherwise. The **Workloads** tile counts ready of *required*: idle-by-design workloads are named, never counted as not ready, and an unreadable namespace keeps it from reading green (`flutter/lib/features/dashboard/views/dashboard_view.dart`).

## Time

Timestamps belong to the data, not to your browser. A page header's "as of" time is parsed from the payload (for example `generated` in the dashboard read), not stamped with the current time.

## Not measured is a real answer

Many endpoints distinguish *nothing found* from *could not look*. Read the difference, because the fix is different:

| Where | Not measured looks like | It does not mean |
| --- | --- | --- |
| Report endpoints (for example `/api/compliance`) | `source: "unavailable"`, `complete: false`, entries in `unmeasured[]` | an empty estate |
| Clusters (GitOps section) | `drift: null` when it could not be decided; `driftBasis` says what was compared | no drift |
| Live CPU and memory | a node that did not answer is listed under `utilisation.unmeasured` | 0% usage |
| Connector probe (`/api/connectors/status`) | "NOT MEASURED": no probe exists for that connector type | down |
| Data governance agent | a source nobody explored is **UNASSESSABLE** | compliant |
| Judge | **unable to judge**, with the reason | agreement |
| Ask | `COULD_NOT_LOOK` (the source could not be read) | `FOUND_NOTHING` (it was read and holds nothing that matches) |
| Workloads | `complete: false` with `unreadable` naming each namespace not read | "0 degraded" |

## The API convention behind it

- A report `GET` that could not read its source answers **200** with `source: "unavailable"` and `complete: false`; it does not answer 503.
- A **503**, then, means the console (or the edge in front of it) did not answer, or a write store was unavailable. That is a different fact.
- **401** sends you back to sign in.

## Process and workload metrics

`GET /api/metrics` (session-gated) reports only what the console can measure:

- **process**: `goroutines`, `heapBytes`, `sysBytes`, `gcCycles`, `cpus`, `gomaxprocs`, `uptimeSecs`, `goVersion`, and on Linux `openFDs` and `rssBytes` (`source: "runtime"`);
- **workloads**: items with `ready`, `desired`, `state` (ready, idle, notReady), plus `total`, `degraded`, `required`, `complete` and `unreadable` (`source: "kube-api"`);
- **utilisation**: live CPU and memory from `metrics.k8s.io` when it exists, else from the kubelet Summary API through the API server's node proxy.

It lists what it does **not** measure in `unmeasured`: an availability SLO (needs a Prometheus time series), network throughput (needs node interface counters) and per-tenant ClientInstance workloads (it covers the platform namespaces only). There is no uptime percentage, because nothing measures one (`grpc/operators/tidde/internal/console/procmetrics.go`).
