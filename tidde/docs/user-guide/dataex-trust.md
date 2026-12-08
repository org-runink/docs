---
type: Guide
title: "Harness findings"
description: "The harness findings on DataEx › Harness are what TIDDE found about the platform and what it can do about each finding."
tags: [tidde, user, dataex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DataEx"
x-runink-order: 35
resource: "https://docs.runink.org/tidde/docs/user-guide/dataex/trust/"
---

# Harness findings

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The **harness findings** on DataEx › Harness (`?tab=harness`) are what TIDDE found about the platform
and what it can do about each finding.

`GET /api/harness` joins the platform's self-assessment (`/api/measures`) and the per-control
compliance findings (`/api/compliance`) into one list. It also adds findings from the ecosystem
status, from app entitlement files that could not be written, and from app agents that acted without
the person TIDDE's policy requires (`grpc/operators/tidde/internal/console/harness.go`). Each
finding offers **only actions TIDDE can really take**:

| Action | What happens |
| --- | --- |
| `dispatch_agent` | a `repository_dispatch` to the named agent's workflow, with the console's GitHub App token |
| `file_issue` | a tracking issue in the agents repository carrying the evidence and the proposed remedy |
| `needs_human` | an acknowledgement that a named admin has seen the finding and owns it, recorded; nothing else happens |

An agent that addresses a domain but that the console cannot start is shown as an **unavailable**
action with the reason, never hidden.

Acting on a finding (`POST /api/harness/{id}/act`) runs in this order:

1. a session, and the agent-admin list;
2. the finding must be live now, with that action available on it;
3. the guardrail for the action class in that domain must not be `off`;
4. a repeat of the same finding, action and agent within 15 minutes replays the earlier result instead of acting twice;
5. **audit before act**: if the intent record is not durable in the audit chain, nothing happens and the answer is 503;
6. act, then record the outcome.

> **Note:** An act is taken by a signed-in admin. The one exception is unattended execution: it is not
> armed by default, and an agent admin arms it on the Autonomy page (a dry run first). When armed,
> an action at level `auto` runs as the system actor through the same guardrails, audit-before-act and
> idempotency as a click. It is bounded to 3 actions a tick and 20 a day, never acts on
> `needs_human`, and never acts on an action shown unavailable
> (`grpc/operators/tidde/internal/console/guardrails.go`).

The open findings, worst first, also feed the **Needs you** card on the **Overview**
(`flutter/lib/features/dashboard/views/needs_you_card.dart`).
