---
type: Guide
title: "Fleet"
description: "AGENTS › Fleet (?tab=agents) lists every agent TIDDE knows. It has three sub-tabs: Agents, Skills and Catalogue."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/fleet/"
---

# Fleet

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS › Fleet** (`?tab=agents`) lists every agent TIDDE knows. It has three sub-tabs:
**Agents**, **Skills** and **Catalogue**.

## Agents

- **TIDDE agents**: one row per agent in the console's roster: how it is delivered, its domains, whether it is enabled and deployed, the model that answers it and its dispatch autonomy. An agent can show as *scheduled, but disabled or dry*: it is triggered and does nothing outward. Filters: App, Family, Domain, **Needs attention** (disarmed, an open Harness finding offers it, or a gap in its model chain). Agents silent for more than seven days are grouped.
- **App agents**: one card per agent of an application (FACE, PULSE, LUNA) that reports to TIDDE: whether it is reporting, health and report age, model, counters and last error, and the OpenBias rules that apply to it. App agents do not report to the same plane as TIDDE's own, so they are a different population.

Two agents can also run for one customer instance: **data governance** and **judge** (`internal/tenantagent/runnow.go`). The rest run on Runink's own repositories.

## One agent's page

A row opens the agent's page (`?agent=<name>`), which holds every fact about it once:

| Section | What it shows | What you can do |
| --- | --- | --- |
| **Overview** | purpose, delivery, trigger, gate, state | |
| **Definition** | the versioned definition (system prompt, guardrails, harness, tools, model tier, context, memory, loop contract, escalation, owner) and its history | save a new version, activate, roll back, compare |
| **Model** | what it sends, resolved through the model router to the server that answers | |
| **Harness actions** | whether the console can start it and the findings that offer it | |
| **Autonomy** | the dispatch level per domain | change levels on **Autonomy** |
| **Access** | who may arm or disarm it | |
| **Judgements** | independent verdicts naming it | |
| **Schedule & runs** | when it runs and what its last run delivered | arm or disarm |
| **Loop** | how it runs as a loop, scored against a design checklist; an item TIDDE cannot evidence is not satisfied and says why | |
| **Evaluations** | the eval harness's scores, each with its basis | **Replay against the current definition (dry)** |
| **Domains** | the harness domains it serves | |
| **Lessons** | what failed and what fixed it, written by a fixed rule from completed runs; no model writes a lesson | |
| **Measured routing** | what each model tier cost this agent; advice only, a person changes the tier | |
| **Per-instance controls** | for the two instance agents: enable per instance, schedule, **Run now**, that instance's runs | |

Its runs are also on **Agent runs**.

## Skills and Catalogue

**Skills** are named recipes made only of the platform's own capabilities. Runink ships some; an agent admin registers the rest, and every change and use is recorded. **Catalogue** lists what a plan or skill may be made of (Runink's own models, harnesses and tools), including what is available now.
