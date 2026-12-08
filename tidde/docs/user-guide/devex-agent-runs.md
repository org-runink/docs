---
type: Concepts
title: "Agent runs"
description: "DevEx › Agent runs is one history of every autonomous agent run, whatever started it, with its coding-session queue, doctor, CI runners, reviews, deploy lineage and evidence."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/agent-runs/"
---

# Agent runs

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**DevEx › Agent runs** (`?tab=runs`) is one history of every autonomous agent run, whatever started
it. The agents themselves (what each does, its model, its schedule and arming) are on
**AGENTS › Fleet**; the tab strip links there (`flutter/lib/features/agents/runs/agent_runs_history_screen.dart`).

| Sub-tab | `?tab=` | What it shows |
| --- | --- | --- |
| Runs | `runs` | every run: tiles (Runs, Failed, Delivered, Commit shipped), filters, the timeline, **Load log**; a run's panel carries its audit-chain records and the chain verdict |
| Coding sessions | none | the coding-session queue and reports; see [Coding sessions](/tidde/user-guide/devex-coding-sessions) |
| Doctor | `doctor` | the ops doctor's diagnoses; **Approve repair** (agent admins) deletes only the crash-looping runner pods it lists |
| CI runners | none | the CI runner pools and queues, read-only |
| Reviews | `reviews` | what the review agents found, per review; see [Reviews](/tidde/user-guide/devex-reviews) |
| Deploy lineage | `deployLineage` | *did my commit ship?*, read-only; see [Audit chain and lineage](/tidde/user-guide/devex-audit-chain) |
| Evidence | `evidence` | **Run harness**, then **Publish…** with a preview of exactly what will be published, and a confirm step |

The sign-ins and the session-admin list (who may read the audit chain) are on the **All audit events** page that a run's panel opens.

> **Regrouped rail:** these tabs also get rail rows: **Fleet › Runs**, **Fleet › Runners** (CI runners), **Improve › Doctor**, **Build › Repos & reviews** and **Build › Deploy lineage**. Coding sessions and Evidence have no rail row of their own there.

## Runs

The page answers two questions, in this order: *what did TIDDE's agents do* (a rollup by agent, then
the timeline), and *did it land*. **Delivered** (did a person get something) and **lineage** (did the
commit ship) are kept apart; a green run whose delivery is unknown says so, never "success".

| Kind | Source |
| --- | --- |
| workflow agents | the console's run store, topped up from GitHub Actions |
| pipelines | the run store's pipeline runs |
| CLI sessions | `tidde session` reports, and your own command queue |
| CronJobs | the ops doctor and the platform's maintenance CronJobs (certificate and DNS sync, image sync) |
| app agents | the apps' latest agent-health reports (the latest only: the apps replace their report, so there is no history to list) |

A reload of this page costs no GitHub call: the run store is read without a refresh. A CronJob row has no log to open, and says so (`grpc/operators/tidde/internal/console/runs.go`).

## Coding sessions

The queue of commands for `tidde session` runs: you hand a command to a machine running
`tidde session serve`, and its runs appear on Runs. See [Coding sessions](/tidde/user-guide/devex-coding-sessions).

## Doctor

The ops doctor (`doctor ops`) runs as a Kubernetes CronJob rather than a workflow, so it keeps
working when the runner pool it watches is down. The tab shows the CronJob's state (present,
suspended, schedule, last runs), its recent Jobs and its tracking issue. A repair it proposes, such
as deleting a wedged runner pod, waits for an agent admin's **Approve repair** here. An approval
covers only a crash-looping runner pod the preview lists right now, is single-use, and expires after
an hour; a dry run deletes nothing, approved or not (`grpc/operators/tidde/internal/console/doctor_approvals.go`).

## CI runners

TIDDE's GitHub Actions runner pools as its own controller manages them: pools, replicas, minimum and
maximum, busy and idle runners, the queue per `runs-on` label set with its oldest wait, the last
scaling decisions with their reasons, and the recycled runners. These are CI runners, not the
data-access runners on **Integrations › Runners**.
