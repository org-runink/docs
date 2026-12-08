---
type: Guide
title: "What TIDDE knows"
description: "AGENTS › What TIDDE knows (?tab=selfKnowledge) shows what TIDDE knows about itself: what it can do and what it has learned to avoid."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/what-tidde-knows/"
---

# What TIDDE knows

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS › What TIDDE knows** (`?tab=selfKnowledge`) shows what TIDDE knows about itself, and it is consulted before each new goal is planned.

| Section | What it holds |
| --- | --- |
| **Facts** | what TIDDE learned about its repos, services and hosts from merged pull requests and CI. Stale facts lose confidence; a contradiction keeps both sides |
| **Capabilities** | things TIDDE has done successfully, with the pull requests and runs that prove it |
| **Pitfalls** | mistakes TIDDE made and how they were corrected |
| **Open questions** | what TIDDE knows it does not know; a fact on the same subject answers one |

Every entry cites its sources and shows a confidence, a state (Active, Contested, Answered, Retired) and how often it was seen. Read access is open to signed-in operators.

## What you can do

Agent admins can **Correct** an entry or **Retire** it, giving a reason. Both are recorded in the audit chain. How entries are built is in **Conscience, memory and swarm reports**.
