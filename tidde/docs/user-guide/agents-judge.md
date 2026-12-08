---
type: Guide
title: "Judge"
description: "AGENTS › Judge (?tab=judgements) is the independent assessor's output."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/judge/"
---

# Judge

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS › Judge** (`?tab=judgements`) is everything TIDDE's judging produces, in four sub-tabs.

| Sub-tab | What it shows |
| --- | --- |
| **Verdicts** | each finding the judge assessed and its verdict: **concur**, **dissent**, **unable to judge** or **out of scope**, with the reason. Four lines, never a score. Unable to judge is never shown as agreement. Read-only. |
| **Harness proposals** | harness changes the judge proposed from capabilities the platform already has. Nothing runs until an agent admin who did not propose it approves it, or the stored policy approves its risk level |
| **Evaluations** | the eval harness's results for one agent you pick, with a dry replay |
| **Lessons & routing** | for the agent you pick: lessons, and measured routing advice |

The judge reviews findings that an external assessment platform submitted, the steps of a plan on **Command**, and each run an app agent reports (see [Swarm](/tidde/user-guide/agents-swarm)). Its docket is filled only by a platform that holds an ingest credential; until then it reports *unable to judge* rather than guess. The page also says whether reports are reaching the console, and why they are refused when they are (no credential configured, bad token, malformed body).
