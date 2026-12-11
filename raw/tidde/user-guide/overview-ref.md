---
type: Guide
title: "Overview"
description: "What Runink TIDDE is, who uses it, the console rail at a glance, and how access works."
tags: [tidde, user, overview]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/tidde/user-guide/overview-ref/"
---

# Overview

**Runink TIDDE** (Trusted Intelligence for Developer & Data Experience) is the console and platform that runs the Runink applications and governs the work around them: the clusters and servers they run on, the data sources they read, the agents that review, fix, audit and plan, and the record of everything those agents did. **TIDDE Studio**, the studio that turns an approved chat into a web app or a data pipeline, is part of TIDDE: a section of the same console, under the same sign-in. In the console's rail the studio's section is labelled FORGE.

## Who uses it

| Reader | What they do in TIDDE | Start with |
| --- | --- | --- |
| **Users** (engineers, data and platform teams) | read what needs attention, give TIDDE a goal, follow agent runs, check what shipped, explore the data estate, build with TIDDE Studio | **User guide** |
| **Admins** (a customer's TIDDE administrators) | decide who may sign in and with which role, connect data sources and runners, set the platform settings | **Admin guide** |
| **Developers** | call the console's APIs, script it with the `tidde` CLI, use the MCP tools, build on the agent contracts | **Developer guide** |

The ideas the guides rely on (goals and plans, autonomy and guardrails, the judge, the harness, the knowledge graph, how a verdict is read) are in **Concepts**. How the parts fit together is in **Architecture**.

## The console at a glance

The rail, from top to bottom (`flutter/lib/core/widgets/nav.dart`, `navGroups`):

| Section | Rows |
| --- | --- |
| **Overview** | the goal box, what is running and what needs you, the verdict, the bird's-eye of your instances, the domains, the audit verdicts |
| **AGENTS** | Command, Fleet, Judge, Autonomy, Swarm, Loops, Improvements, What TIDDE knows, What TIDDE checked, Partner agents, Ecosystem |
| **DEVEX** | Clusters, Agent runs |
| **DATAEX** | Harness |
| **Intelligence** | Intelligence overview (with the knowledge graph) |
| **FORGE** | New chat (the studio) |
| Footer | Admin (instance admins only); Settings is the gear beside the account |

The **console map** lists every row, its sections and its `?tab=` link.

> The console rail groups pages by the job you are doing: **Overview, Fleet, Intelligence, Swarm, Improve, Build, Govern, Observe**. The account sits in the rail footer: avatar, e-mail, a **Settings** gear and a sign-out button. Settings is a gear next to the account, not a rail row. The table above lists the page families those groups open.

## What a page can and cannot tell you

TIDDE draws what it measured. A figure it cannot compute is shown as absent with the reason, never as zero, and a check that could not be read is listed as not measured, never counted as a pass. Pages that depend on something not yet set up say what is missing and link to where it is set up.

## Access

TIDDE is not open to the public. Sign-in is for approved accounts only: the sign-in page says "Access is by approval only. Ask your Runink administrator to add you." The console fails closed: with no approved list configured it admits nobody (`grpc/operators/tidde/internal/console/auth.go`). An approved address then signs in with Google. See [Sign in](/tidde/user-guide/sign-in) and **Access and roles**. A trial lasts 14 days (`grpc/operators/tidde/internal/marketplace/trial.go`); to continue after it, contact Runink. Prices and plans are on [runink.org](https://runink.org/products/tidde/), not in this guide.
