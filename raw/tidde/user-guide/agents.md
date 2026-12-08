---
type: Guide
title: "AGENTS"
description: "AGENTS is the rail section directly under Overview. It is where you give TIDDE work, see which agents act and under what limits, and read what they decided and learned."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/"
---

# AGENTS

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS** is the rail section directly under Overview. It is where you give TIDDE work, see which
agents act and under what limits, and read what they decided and learned
(`flutter/lib/core/widgets/nav.dart`, `navGroups`).

| Row | `?tab=` | What it answers |
| --- | --- | --- |
| **Command** | `plans` | What should TIDDE do, what is it working on now, and which plans wait for approval? |
| **Fleet** | `agents` | Which agents exist, what each one is, which model answers it, and is it armed? |
| **Judge** | `judgements` | What did the judge conclude, what harness changes does it propose, and how do the agents score? |
| **Autonomy** | `guardrails` | What may TIDDE do without a person? |
| **Swarm** | `swarm` | How do the agents of every app cover their personas, run by run? |
| **Loops** | `loops` | How independent is each agent loop? |
| **Improvements** | `improvements` | What did TIDDE change about itself? |
| **What TIDDE knows** | `selfKnowledge` | What does TIDDE know about itself? |
| **What TIDDE checked** | `conscienceTrace` | What did the conscience look at before each action TIDDE took on its own? |
| **Partner agents** | `partnerAgents` | Which agents run at your data partners, and which task is waiting for a person's approval before it is sent? |
| **Ecosystem** | `ecosystem` | Which repositories, pull requests and runner pools are red, which are waiting, and what merges without a person? Read-only. |

Two rules hold across the section:

- **Every write is an agent-admin action, and it is audited.** Reading is open to signed-in operators, with exceptions: What TIDDE checked, Partner agents and the conscience trace are admin reads (`grpc/operators/tidde/internal/console/conscience_trace.go`, `a2a_partners.go`). See [Access and roles](/tidde/admin-guide/access-and-roles).
- **Approvals are separate.** The person who asked for something never approves it (four eyes: `planner_exec.go`).

**Regrouped rail:** The new console rail spreads these rows across the **Swarm** and **Improve**
groups (Agents, Skills, Knowledge, Guardrails and Sessions under Swarm; Verdicts, Proposals,
Evaluations, Lessons, Experiments and Feedback under Improve). Every `?tab=` name above keeps
working. See [Console map](/tidde/user-guide/console-map).

The ideas behind the section are in **Goals, plans and autonomy**.
