---
type: Guide
title: "Autonomy"
description: "AGENTS › Autonomy (?tab=guardrails) decides what TIDDE may do without a person."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/autonomy/"
---

# Autonomy

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS › Autonomy** (`?tab=guardrails`) decides what TIDDE may do without a person.

| Section | What it holds |
| --- | --- |
| **Unattended execution** | **Off**, **Dry run** or **Armed**, who set it and when |
| **Default level** | the level every action class starts at |
| **Per-domain overrides** | a different level for one domain |
| **Dispatchable agents** | the agents the console can start; others only address a domain |
| **Hard guardrails** | limits no level can lift |
| **Recent activity — from the audit chain** | what was done, by whom |
| **Guardrail changes** | every change to this page |

## Levels

Each action class (**Dispatch an agent**, **File a tracking issue**, **Acknowledge — needs a human**)
has a level: **Off** (refused), **Human in the loop** (a person clicks) or **Auto**.
**Everything defaults to human in the loop.** Changing a level asks you to confirm, and the change is written to the audit chain before it is stored; if that record cannot be made durable, nothing changes (`internal/console/guardrails.go`).

## Unattended execution

- **Off** is the default when nothing is chosen.
- **Dry run** walks the findings an Auto level would act on, logs each one and acts on nothing.
- **Armed** is available only after a dry run (the console refuses to arm straight from Off). Armed executes Auto actions as the system actor, through the same guardrails, audit-before-act and idempotency as a click, at most **3 actions a tick and 20 a day**, never on *Acknowledge — needs a human* and never on an action shown unavailable (`harness_auto.go`).
- The installation can cap the mode with `TIDDE_HARNESS_AUTO` (`off` or `dry`); the page then says "This installation caps it at …" and a higher choice is refused.
- Armed also lets approved plans and developer goals run within policy (see [Command](/tidde/user-guide/agents-command)).

## Hard guardrails

Platform rules that override every level, each citing where it lives:

- **Secrets, keys and the CA stay human**: a finding whose remedy touches secret material is capped at human in the loop.
- **Audit before act**: if the audit record cannot be made durable, the action is refused.
- **Agents never merge**: no harness action merges, approves or pushes.
- **No deletion**: no harness action deletes data.
- **Never into a public repo**: the harness refuses if GitHub reports the target repository public.
- **Auto executes only once armed.**

Only agent admins may change this page.
