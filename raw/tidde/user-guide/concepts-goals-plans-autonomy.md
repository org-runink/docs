---
type: Concepts
title: "Goals, plans and autonomy"
description: "A goal is what you want done, in your words, typed on the Overview's goal box or on AGENTS › Command. TIDDE answers a goal with a plan: the steps, the agent that does each one, and."
tags: [tidde, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 5
resource: "https://docs.runink.org/tidde/user-guide/concepts-goals-plans-autonomy/"
---

# Goals, plans and autonomy

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

## Goals and plans

A **goal** is what you want done, in your words, typed on the Overview's **What should TIDDE do?**
box or on **AGENTS › Command**. TIDDE answers a goal with a **plan**: the steps, the pattern they follow, and a **budget** of model calls and dispatches. Every step is one of four capabilities the console already has: dispatch an agent, wait for a person's approval, post a comment on an issue, or run one harness action on a live finding. A plan does nothing until it is approved.

TIDDE may also propose goals itself, for example from a failing harness finding. Those are only ever proposals: a person plans or dismisses them. Before planning, TIDDE consults **What TIDDE knows**.

## Approval

A plan is approved by an agent admin who is not the person who set the goal. Or, when unattended execution is **Armed**, by policy, which requires that the judge concurred on every step, the planner loop is not paused and is at L2 or above, and the loop's contract is met. A plan the judge dissented from cannot be approved at all.

## Autonomy

Every kind of action TIDDE can take has a level: **off**, **human in the loop** or **auto**, and
everything starts at human in the loop. Unattended execution has three modes: **Off**, **Dry run**
(record what would be done, do nothing) and **Armed** (available only after a dry run; at most 3 actions a tick and 20 a day). An installation can cap the mode.

Each agent loop also has a level, from **L0 · Draft** to **L3 · Unattended**. A person can lower or pause a loop at any time, and can only lower it, never raise it. See [Loops](/tidde/user-guide/agents-loops).

## Guardrails

The judge reviews each step before approval. Hard guardrails hold at every level: secrets, keys and the CA stay with a person, every action is audited before it is taken, agents never merge, and nothing is deleted.

## Learning

TIDDE keeps what it learns on **What TIDDE knows**. Changes it makes to itself are listed on **Improvements**, and an agent admin can request a revert. What it checked before acting is on **What TIDDE checked**.
