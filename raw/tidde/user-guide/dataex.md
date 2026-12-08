---
type: Guide
title: "DataEx › Harness"
description: "The DataEx row is the Harness: the trust posture over the data and the platform. It shows what TIDDE found, what it can do about each finding, and who may do what."
tags: [tidde, user, dataex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DataEx"
x-runink-order: 35
resource: "https://docs.runink.org/tidde/docs/user-guide/dataex/"
---

# DataEx › Harness

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**DataEx** is one rail row: the **Harness** (`?tab=harness`). It is the trust posture over the data and
the platform: what TIDDE found, what it can do about each finding, and who may do what
(`flutter/lib/features/trust/views/harness_screen.dart`).

> **Regrouped rail:** The Harness page opens from **Improve › Findings**
>. The `?tab=harness` link keeps working.

## The page

| Part | What it shows |
| --- | --- |
| **Findings** | the failing measures and compliance controls, by severity (High, Medium, Low, Not measured), each with its **Proposed remedy** and the actions TIDDE can really take. See [Harness findings](/tidde/user-guide/dataex-trust). |
| **Access** | the console's allowlists: whether each is set, its size, and whether **you** are on it. It never lists other people. Below it, the instance personas (admin, writer, reader) are counted per tenant instance, never listed (`grpc/operators/tidde/internal/console/access.go`). |
| **Relationship-based access** | how far relationship-based access (ReBAC) reaches. It decides the console's instance doors and nothing else; every agent, app and other route stays on the allowlists. The page says so rather than showing a bare tick. |

## Acting on a finding

Each finding offers only actions TIDDE can take: **dispatch an agent**, **file a tracking issue**, or
**acknowledge** (it needs a human). Every action asks **Confirm: {action}**. An action TIDDE cannot
take is shown disabled with **Unavailable: {reason}**, never hidden, and a page you may only read
says **Read-only — {reason}**. TIDDE records the intent in the audit chain *before* it acts; if that
record cannot be written, nothing happens.

Other pages that used to sit under DataEx now live elsewhere: the agents are under **AGENTS** (Fleet,
Autonomy, Judge), the estate under **Intelligence overview**, and connections and runners under
**Settings › Integrations**.

- **Harness findings**: what TIDDE found and what it can do about each finding.
- **Data governance**: the data governance agent's controls, verdicts and what it never reads.
- **Troubleshooting**: error messages, with cause and fix.

## Three rules that hold across DataEx

- **Reads never dial.** No page load contacts a data source. Only an admin's confirmed action on Intelligence overview (Test, Explore, Access patterns, Map estate) dials a registered source. Every dial is read-only and budgeted, and keeps metadata (structure, counts, aggregate measurements), never cells or sample rows (`ui/estate`, estate component text).
- **Credentials are write-only.** A credential goes in and never comes back out: list and get return a credential reference, never material (`grpc/operators/tidde/internal/console/connections.go`).
- **Unread is never empty.** When the console cannot read a source it says so, with the reason. It does not report "none".
