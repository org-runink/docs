---
type: Guide
title: "Birdseye: all instances"
description: "One page that lists every instance and app control plane you may see, with its health, readiness, version, plan, agent runs and open findings, each measured or marked unmeasured with the reason."
tags: [tidde, user, instances, overview]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/overview/birdseye-instances/"
---

# Birdseye: all instances

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The **Birdseye** section, titled **All instances**, is one list of every client instance and app control plane you are allowed to see, on one page. It is on the home page (**Overview**) for platform operators and on the subscriber home for members, so you do not have to open each instance to learn how it is doing. For choosing an instance and working in it, see [Overview](/tidde/user-guide/overview-ref); for the app consoles, see [Application consoles](/tidde/user-guide/devex-application-consoles).

## Who sees which rows

The server decides which rows you get, not the page (`rust/crates/tidde-console/src/s04_overview_status/instances.rs`):

| You are | You see |
| --- | --- |
| an installation admin | every instance and every app control plane on the installation. The line under the title says so |
| anyone else | only the instances where you hold a live role (admin, editor or viewer), and no control plane. The line says "The instances you are a member of." |

If the list of installation admins cannot be read, nobody counts as an installation admin for that request. If you are a member of nothing, the page says so rather than showing an empty list.

## What each row shows

A row is titled with the product, the instance name and the tenant, with a **Control plane** badge when it is an app's control plane, and your role: **Installation admin**, or your instance role. Then six measures:

| Measure | What it is |
| --- | --- |
| **Health** | the instance's phase, and "suspended" when it is |
| **Readiness** | ready or not ready, with the detail |
| **Version** | the declared image tag or digest; hover for the full image reference |
| **Plan** | tier, subscription status and seats |
| **Agent runs** | the latest agent run and its outcome, the repository the runs are on, and the count of failed runs. Agents run against an app's code, not one tenant's, so this is the app's run history |
| **Open findings** | the number of failing conditions on the instance other than Ready, with the first two as type and reason, or "none" |

**Every measure is either measured or shown as "unmeasured: <reason>".** A value that could not be read is never drawn as empty or zero. An instance whose operator has reported no conditions at all is unmeasured, not "no findings".

If a whole source could not be read, a warning above the list names it and the reason ("Could not read ..."). The answer's `source` is `live` when everything was listed, `partial` when a source could not be read, and `unavailable` when nothing could.

## Buttons

- **Open** (members only, not on control planes) opens that instance's own application in a new tab through `GET /api/instances/open?instance=<namespace>/<name>`.
- **Admin** (instance admins only) drills down to that instance's Admin page.

"See all instances" on the subscriber home and "Choose an instance" on the platform home both scroll to this list.

## The API

`GET /api/instances/overview` returns `generatedAt`, `source`, `scope` (`installation` or `granted`), `rows` and `unmeasured`. Each row carries `id` (`<namespace>/<name>`), `kind` (`instance` or `controlplane`), `app`, `tenant`, `viewerRole`, and the six measures above, each with a `state` of `measured` or `unmeasured` and, when unmeasured, a `reason`. The page is `flutter/lib/features/instances/birdseye_view.dart`.

Related: **Tenant agents** (the agents that run on an instance), **Console map**.
