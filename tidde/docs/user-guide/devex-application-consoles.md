---
type: Guide
title: "Clusters (Overview section)"
description: "The first answers on DevEx › Clusters: the health headline and, for each app and agent plane, whether it is being served."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/application-consoles/"
---

# Clusters (Overview section)

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The top of **DevEx › Clusters** (`?tab=namespaces`) answers one question first: are the apps and the agent planes being served? Two sections do it, each with its own read, refresh and age (`flutter/lib/features/cluster/views/cluster_screen.dart`). The link `?tab=appConsoles` opens the page at the top; `?tab=metrics` opens it at Capacity.

> **A card grid of tools is not part of the page today.** An earlier version showed one card per tool you could reach. The console no longer draws it; the page leads with the plane health below instead.

## Health

One line: how many required platform workloads are ready (`GET /api/metrics`). A read that failed says so, with the reason. It never shows "0 of 0".

## Apps and agent planes

One row per plane, graded from its required platform workloads (`GET /api/dashboard`, `flutter/lib/features/cluster/models/cluster_cockpit.dart`):

| Plane kind | Which planes |
| --- | --- |
| **app** | FACE, PULSE, LUNA |
| **agent plane** | TIDDE, CI |
| **inference plane** | INFERENCE |
| **platform** | any other tracked group |

Each row shows a verdict and the evidence behind it:

| Verdict | Rule |
| --- | --- |
| **Healthy** | every required workload is ready, or the plane has only workloads that are idle by design |
| **Degraded** | some required workloads are ready |
| **Down** | no required workload is ready |

The row reads `<n> of <m> required workloads ready`, adds `<k> idle by design` when workloads are scaled to zero on purpose, and names each workload that is not ready with its ready and desired counts. A group that could not be read says `Unreadable, so not graded` with what was missing; if no platform workload was read at all, the section says no plane can be graded. It does not report healthy.

Below these sections the page goes on to **Capacity**, **Namespaces and workloads** and the rest; see [Clusters](/tidde/user-guide/devex-cluster).
