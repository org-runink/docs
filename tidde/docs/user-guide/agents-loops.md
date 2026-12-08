---
type: Guide
title: "Loops"
description: "AGENTS › Loops (?tab=loops) shows each agent loop and how independent it is allowed to be."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/loops/"
---

# Loops

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS › Loops** (`?tab=loops`) shows each agent loop and how independent it is allowed to be.

| Level | Meaning |
| --- | --- |
| L0 · Draft | the loop drafts; nothing leaves it |
| L1 · Report only | it reports; a person acts |
| L2 · Assisted | it acts with a person's approval |
| L3 · Unattended | it acts without a person, within the limits set on **Autonomy** |

The page has a **Registry** (every loop's declared level, effective level, readiness, cadence and red flags), **Runs** (the last 7 days of run records; item keys are digests and details are masked) and **Open handoffs** (runs a loop stopped and handed to a person).

## What you can do

**Pause** or **Resume** one loop, **Pause all loops** or **Resume all loops**, **Lower to report only**, **Clear level override**, and **Resolve** a handoff. A level can only be lowered to report only or cleared here; raising a level is a change to the loop's declaration in code (`internal/console/loops_api.go`). Pausing the planner loop stops every running plan. These are admin actions.
