---
type: Guide
title: "DevEx"
description: "DevEx is the console section for the people who build and run the platform: what runs, whether the cluster runs what was delivered, what the agents did, and whether the record is intact."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/"
---

# DevEx

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**DevEx** is the console section for the people who build and run the platform: what runs, whether the
cluster runs what was delivered, what the agents did, and whether the record of every action, delivery
and finding is intact. The `tidde` CLI and TIDDE's coding agent are covered here too.

## The DevEx rows, in rail order

| Row | `?tab=` | What it answers |
| --- | --- | --- |
| **Clusters** | `namespaces` | Is the cluster healthy, what runs per namespace and node, which instances exist, what routes and trust material the cluster carries, and is it running what was delivered? |
| **Agent runs** | `runs` | What did the agents run, did it ship, what did the reviews find, what did TIDDE test, and is the record intact? |

Other pages are sections of these two, and their `?tab=` links still land on them:
`gitops` and `appConsoles` open sections of Clusters; `doctor`, `reviews`, `deployLineage`,
`evidence` and `sessionAdmins` open tabs of Agent runs (`flutter/lib/core/widgets/nav.dart`,
`navLinkOnlyTabs`).

> **Regrouped rail:** the rail is regrouped into Fleet, Intelligence, Swarm, Improve, Build, Govern
> and Observe, and the DevEx heading goes away. The rows that open the Agent runs page become
> **Fleet › Runs**, **Fleet › Runners** (the CI runners tab), **Improve › Doctor**,
> **Build › Repos & reviews** and **Build › Deploy lineage**. The Clusters page gains a **Fleet ›
> Clusters** row, and its PKI and capacity sections open from **Govern › Secrets** and
> **Swarm › Models**.

## The CLI and the coding agent

- **CLI quickstart**: run the apps locally, sign in to GitHub, and run a first coding session.
- **CLI reference**: every tidde command.
- **Coding sessions**: `tidde session`, TIDDE's own coding agent.
- **CI workflows**: what starts each agent, and when.
- The tools the agents and Ask TIDDE may call are listed in [TIDDE Studio API reference](/tidde/developer-guide/studio-api).
- **Troubleshooting**: CLI and DevEx page errors.
