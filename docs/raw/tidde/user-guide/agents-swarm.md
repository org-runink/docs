---
type: Guide
title: "Swarm"
description: "AGENTS › Swarm (?tab=swarm) shows the agents of every Runink application working as one fleet: how they cover each app's personas, and what each run reported. It is read-only, with."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/swarm/"
---

# Swarm

**AGENTS › Swarm** (`?tab=swarm`) shows the agents of every Runink application working as one
fleet: how TIDDE covers each app's personas, and what each run reported. It is read-only, with an
app filter. Where the reports come from is in **Conscience, memory and swarm reports**.

| Section | What it shows |
| --- | --- |
| **Coverage per app** | for FACE, PULSE and LUNA, whether TIDDE sees the app's runs (**run reports**), only cumulative counters (**counters only**), nothing (**silent**), or could not tell (**not measured**) |
| **App × persona** | each persona's runs, TIDDE's verdicts, policy breaches and what waits for a person |
| **Recent run reports** | the last 7 days, newest first; FACE and PULSE per run, LUNA as hourly counts only, never a run or a person |

A run an app executed without an approver below L3, or after its own policy said needs-approval or refuse, is a policy breach and appears as a Harness finding.
