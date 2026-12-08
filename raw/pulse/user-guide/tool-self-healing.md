---
type: Guide
title: "Self-healing operations agent"
description: "AI tool card for the Self-healing operations agent: the agent that keeps PULSE's own services running, acts only on those services and never on your accounts or marketing data, and can be turned off by an operator."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/self-healing/"
---

# Self-healing operations agent

The **Self-healing operations agent** is the PULSE agent that watches PULSE's own services and chooses a remedy when one is under pressure or unreachable.

**Status:** Built. It acts only on PULSE's own services, never on your accounts, and an operator can turn it off.

## What it does

It keeps PULSE's own services running. When PULSE detects that one of its
components is under pressure or unreachable, this agent chooses a remedy and
PULSE applies it. It never writes for customers and never touches your
marketing data.

## Human oversight

- **Automatic by default, with an off switch.** An operator can turn automatic remediation off with one setting. Plans are then still recorded, but nothing is applied.
- **Unsure means notify.** When the agent is unsure, it changes nothing and records the event for an operator.
- Every event and its outcome are shown in the system health view and the logs.

## Where it runs and data handling

Inside the deployment, on the deployment's own inference server. It reads
PULSE's own health signals only. No third-party AI service is used.

## Guardrails

- **Never destructive.** It deletes no data and rolls back no release.
- **Never touches security controls.**
- It acts on PULSE's own components. Anything beyond its scope goes to an operator.
