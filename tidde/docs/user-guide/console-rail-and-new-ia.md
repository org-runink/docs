---
type: Guide
title: "The new console rail"
description: "The next release replaces the console rail with nine entries: Overview, Fleet, Intelligence, Swarm, Improve, Build, Govern, Observe and Settings."
tags: [tidde, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 11
resource: "https://docs.runink.org/tidde/docs/user-guide/console-rail-and-new-ia/"
---

# The new console rail

> **Next release.** Everything on this page describes the console shell that is not on the main branch yet. The rail you have today is described in **Console map**. When the shell ships it replaces the current rail outright, with no compatibility layer.

The rail is organised by the job you are doing, not by how the pages were built: **Overview, Fleet, Intelligence, Swarm, Improve, Build, Govern, Observe**, with **Settings** pinned at the bottom. Build is the group the console used to call Forge.

## What you see

- A dark rail with orange accents and a **TIDDE / Control plane** header.
- A breadcrumb above every page, for example `TIDDE > Build > Canvas`. The group name is left out for a one-row group such as Overview.
- A **Studio** badge on **Build > Canvas**.
- **Settings** and the signed-in user at the bottom of the rail; **Admin** sits above Settings and is shown to administrators only.
- A **Log out** entry.

The look, every label and every sentence below come from Barn application metadata (`appmeta/seed/nav.toml`), not from code, so a label can change without a console release.

## The groups

| Group | Rows |
| --- | --- |
| **Overview** | Overview |
| **Fleet** | Cloud tenants, Clusters, Runners, Runs, Capacity, DevSecOps, Blueprints, Registry |
| **Intelligence** | Sources, Estate, Graph, Data models, Data products, Lineage (CRISP-DM), DMBOK coverage, Catalog, Quality, Classification |
| **Swarm** | Agents, Harnesses, Skills, MCPs, Models, Knowledge, Prompts, Guardrails, Memory, Sessions, Budgets |
| **Improve** | Findings, Verdicts, Model training, Proposals, Experiments, Evaluations, Lessons, Doctor, Routing, Datasets, Regressions, Feedback |
| **Build** | Sessions, Canvas, Data modeling, Deploy lineage, Repos & reviews, Pipelines, Environments, Templates, Releases |
| **Govern** | Policies, Compliance, Ontology, Taxonomy, Risk, Identity, Secrets, Audit |
| **Observe** | Alerts & incidents, Service health, SLOs, Logs, traces & metrics, FinOps |
| **Settings** | one page, pinned at the bottom |

Improve also has a landing page that opens when you choose the group heading. It shows each stage of the improvement loop with what the console has recorded for it. It has no row of its own.

## Rows that open a page you already know

Most rows open a page that exists today, sometimes on a particular sub-tab. For example Fleet > Runs opens Agent runs, Intelligence > Estate and Graph open the Intelligence overview, Swarm > Agents opens the agent roster, Improve > Verdicts opens the judge's verdicts, and Build > Canvas opens the Studio. Old `?tab=` links keep landing on the page that owns their subject. **Console map** lists the names.

Settings is one page. The old user settings, plans and guardrails pages are embedded inside it as tabs, so they stay reachable.

## Rows that are new

A row whose backend is not built yet opens a page that says three things and nothing else:

1. **Its purpose**, in one sentence: who it is for, the promise, and how the promise is proved.
2. **What feeds this**: the sources the page will read.
3. **What the console can already count**: the real figures it can get today, or a plain statement that nothing is counted yet.

It never shows an invented number, a sample row or a demo value. A later release replaces one placeholder with its real view without touching the rail.

## The Overview

Overview is an executive summary with one card per domain. Each card opens the row that owns the domain: for example the Swarm card opens Swarm > Agents, the Observe card opens Observe > Service health, the Govern card opens Govern > Policies and the FinOps card opens Observe > FinOps. The cards are read from `GET /api/overview/domains`.

## Intelligence > Sources

Sources is the row for a read-only SQL reader over every configured database connection. The page states its promise: you read a database with a read-only query and see rows, every query leaves an audit entry, and the gateway refuses every write. The per-connection **Test SQL access** check exists today; the reader itself is in the next release.

## Where this is documented in more depth

- **Console map**: every rail row of the current console and its `?tab=` name.
- **Overview**: what the Overview page holds today.
