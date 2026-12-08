---
type: Guide
title: "Strategy planner"
description: "Retired AI tool: the Strategy planner kept a 30-day plan realistic from weekly check-ins until the 90-day plan replaced it on 2026-11-06. This page records what the agent did."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/strategy-planner/"
---

# Strategy planner

The **Strategy planner** was the PULSE agent that kept a 30-day plan realistic from your weekly check-ins.

> **Warning:** Retired on 2026-11-06 with the 30-day follow-up cycle: the **90-day plan**
> replaces both. Its targets are reasoned per business from public
> benchmarks, and its weekly review keeps your earlier check-ins.

## What it did

It kept your 30-day plan realistic: when you ask, it recalculates the route
from how your weekly check-ins have moved.

- Reviews the check-in history of a follow-up cycle week over week.
- Says what is working, what to change, and what to drop, and why.
- Adjusts the content mix, the effort per channel, and the KPI targets to your actual trajectory.

The first plan of a cycle comes from the
**diagnostic analyst**. This agent revises it. See
**Your plan**.

## What it reads

- The follow-up cycle and its planner tasks, with their status.
- Your weekly check-ins: new followers, posts, engagements, leads, satisfaction, and your notes on what worked and what did not.
- Your latest diagnosis, including its brand overview.

## What it produces

A revised plan, shown once it has passed the brand and output checks: weekly themes and goals, daily
tasks with a channel, type, time estimate, and priority, KPI targets with an
optimistic and a conservative figure, and the adjustments it made, each tied
to the check-in numbers that triggered it.

## Human oversight

- The revised plan is a recommendation. You decide what to change.
- It cannot write or publish posts, run a diagnosis, or move budget.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server. No outside AI service is used.

## Guardrails

- Refuses requests to invent KPI results or check-in data. It works from the numbers you entered.
- Will not endorse unsustainable work patterns. Plans include rest days. It does not know your calendar, so tell it in a check-in note if your time is limited.
- Planning only. Requests to publish or run a diagnosis are out of its scope.
- Follows the shared value-first brand rule.

## Getting good results

- Log your check-ins: each recalculation works from them, so regular check-ins give a sharper route.
- Targets are planning aids, not forecasts.
