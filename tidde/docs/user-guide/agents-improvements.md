---
type: Guide
title: "Improvements"
description: "AGENTS › Improvements (?tab=improvements) is where TIDDE tells you what it changed about itself, and lets you ask for it to be undone."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/improvements/"
---

# Improvements

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS › Improvements** (`?tab=improvements`) is where TIDDE tells you what it changed about
itself, and lets you ask for it to be undone. Until TIDDE has acted on its own the timeline is empty and says so.

| Section | What it shows |
| --- | --- |
| **What TIDDE did on its own** | newest first: harness edits adopted or reverted, training rounds started, promoted, discarded or rolled back, memory consolidation runs. Each says what changed, why, what TIDDE predicted, what it measured, and how to take it back |
| **Self-improvement memory** | held, missed and undecided tallies behind those predictions |
| **Recent notices** | the notices TIDDE sent about those actions |
| **How you are told** | rollbacks and failures are sent at once; everything else goes in one daily digest |

## What you can do

- **Request a revert** of an action (agent admins). TIDDE records the request; the part that made the change carries it out.
- **Save** how you are told: the instance whose contact list holds you, and the digest hour (UTC). Notices are always shown in the console; a phone message is used when a carrier is configured, and an unsent notice says so (`internal/console/selfimprove_inform.go`).

Self-improvement is on by default and has agent-admin kill switches (on, dry, off) for adoption and for the consolidation pass; the console API is `/api/sim/adoption`. See [Conscience, memory and swarm reports](/tidde/user-guide/conscience-and-memory).
