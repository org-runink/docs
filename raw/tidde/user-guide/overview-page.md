---
type: Guide
title: "The Overview page"
description: "Overview is the first page of the TIDDE console: what needs you, what is running, the verdict, your instances, the domains and the audit verdicts. Ask TIDDE is described here too."
tags: [tidde, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/user-guide/overview-page/"
---

# The Overview page

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**Overview** is the first page of the TIDDE console and the first row of its rail. It answers one question: *is anything wrong, and where do I go next?* It is a summary: each line links to the page that owns the subject.

## What the Overview page shows

From top to bottom (`flutter/lib/features/dashboard/views/dashboard_view.dart`). A section with nothing to show draws nothing; what could not be read is listed on the page's **Needs setup** line, which only admins see.

| Section | What it is |
| --- | --- |
| **Header** | The page title with the health pill (workloads ready of those required) and a refresh button |
| **What should TIDDE do?** | The goal box: type a goal and TIDDE plans it on **AGENTS › Command** |
| **Working now** | What is running right now, from the agent runs. "Nothing is running right now." when idle |
| **Needs you** | The one list of what waits for a person: harness findings, plan runs, the doctor's repairs and loop hand-offs, grouped so that items asking the same decision are one row. Each group has one action: open the page that owns the decision. Nothing is decided here |
| **Verdict** | **On track**, **Needs attention** or **Unmeasured** for the last 24 hours. A read that has not answered is said to be reading, and one that failed is shown as unmeasured |
| **Bird's-eye** | Every instance and application control plane you may see, at once. This is where you choose an instance: there is no instance switcher |
| **Start here** | A checklist for a new installation: *Connect a data source* and *Invite a member*. Each step is derived from what the platform already serves (the connection registry, the instance's member list), never ticked by hand, and links to where it is done. It shows until every step that is yours to do is done, and can then be dismissed (per browser) |
| **Autonomy across the swarm, last 24 hours** | What the agents did on their own, what is proposed and waiting on you, and what was refused or blocked, with the policy |
| **Risks, ranked by impact** | The open harness findings, worst first |
| **Outcomes for the apps and the data estate** | Per application and for the data estate, from runs and findings |
| **Not measured** | What the page could not measure, and the page that fixes it |
| **Domains** | One card per domain (Overview, Recall, Intelligence, Data Platform, Forge, Blueprints, Registry, Fleet, Network, Observe, Swarm, Improve, DevSecOps, Govern, FinOps, Settings): its promise, how it is proven, and a reading **only where the console already has a source**. Otherwise the card says **Not measured** (with why), **Not built yet** (a gap, not a zero) or **Could not be read**. A card opens the domain's page where one exists |
| **Audit verdicts** | The Platform audit and the Agents & models tile. **Details** opens the full panel (see [Data audit & lineage](/tidde/user-guide/intelligence-audits-lineage) lineage](/tidde/user-guide/intelligence-audits-lineage)) |
| **Recent agent runs** | The newest runs from DEVEX › Agent runs, each opening its steps |
| **KPI strip** | Client instances ready, and platform workloads ready of those required |
| **Platform** | One line each for workloads, instances, data sources and model tiers, each linking to its page |

The page refreshes itself while it is on screen, and reloads at once when you come back to it. How often is set by the console's application metadata (`flutter/lib/features/dashboard/models/cockpit_meta.dart`).

A **subscriber** (someone who uses an instance but does not run the platform) sees a shorter console: their own home with the bird's-eye of their instances, and Admin when they administer one.

> **Regrouped rail:** the Overview becomes an executive summary with one KPI card per domain, in a regrouped rail. This page describes the console as it is today.

## Ask TIDDE

**Ask TIDDE** is the assistant in the corner of every page. Ask it about what the console shows. Each answer can show its reasoning steps. The panel opens empty on every session; each turn is saved, and **Settings › Chat history** lists, opens and continues earlier chats. Saved turns are also the chat's memory (`grpc/operators/tidde/internal/console/assistant_chat.go`).

Ask TIDDE runs read tools at once. A tool that changes something, such as creating a client instance, is **proposed, not run**: you get the exact action and arguments back with a one-time code, and nothing happens until you confirm it by sending `confirm <code>`. The code is single-use, bound to you, and expires; the role is checked again at confirmation (`grpc/operators/tidde/internal/console/chat_confirm.go`). On the studio page the same assistant speaks the studio's commands.

What you type and what the model answers pass through the console's guardrail, and a reply that cites a source it did not read is not shown. The speaker and microphone buttons appear only when the installation has voice configured. If the connection to the console is cut, a question can be answered by an on-device model that reads text only.
