---
type: Guide
title: "Command"
description: "AGENTS › Command (?tab=plans) is where you tell TIDDE what to do and follow the work. The What should TIDDE do? box on the Overview page sends its goal here."
tags: [tidde, user, agents-swarm]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/command/"
---

# Command

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**AGENTS › Command** (`?tab=plans`) is where you tell TIDDE what to do and follow the work. The
**What should TIDDE do?** box on the Overview page sends its goal here.

## Sections

| Section | What it shows | What you can do |
| --- | --- | --- |
| **A goal for TIDDE** | the goal box | type a goal and choose **Plan it** |
| **Working now** | what is running at this moment (read from `/api/activity`); up to five, then "N more on Agent runs" | **Open Agent runs** to follow a step |
| **Goals waiting for a plan** | goals TIDDE raised itself, for example from a failing finding | **Plan** or **Dismiss** |
| **Plans** | every plan, its steps, budget, judge tally and state | **Approve**, **Reject**, **Run**, **Cancel**, **Refresh** |
| **Developer goals** | goals that change code | **Develop it**, **Approve**, **Stop** |

If what is running cannot be read, the page says so; it never shows "nothing running" for an unread source.

## How a plan runs

1. You set a goal. TIDDE picks a pattern, drafts a plan with its own model, and every step must be one of four capabilities the console already has: **dispatch an agent**, **wait for a person's approval**, **post a comment on an issue**, or **run one harness action on a live finding** (`internal/console/planner.go`). A draft that names anything else is refused.
2. The judge reviews the plan step by step. **Dissent blocks approval**, and a step the judge could not judge is never counted as agreement.
3. A plan runs once it is approved. A person approves it: an agent admin, and never the person who set the goal or asked for the plan. Or, when **Autonomy** is **Armed**, the policy approves it, and only if the judge concurred on every step, the planner loop is not paused, it is at level L2 or higher, and its loop contract is met (`planner_exec.go`, `planPolicy`).
4. The approval sets the plan's **budget** (model calls and dispatches), never above the ceiling.
5. In **Dry run**, an approved plan is recorded and nothing is executed.
6. **Cancel** stops a plan. Pausing the planner loop on **Loops** stops every running plan.

Plan states: Planning, Awaiting approval, Blocked by the judge, Refused, No plan, Approved, Running, Dry run, Succeeded, Failed, Cancelled, Rejected, Replanned, Budget spent.

Goals TIDDE raises on its own are only ever proposed: they wait under **Goals waiting for a plan**
until a person plans or dismisses them.

## Developer goals

A goal about code ends in a **draft pull request**. TIDDE records the goal, weighs options, picks one and may ask you questions once. The executor never merges: its only GitHub write is the dispatch that starts a coding session, and a guard test fails if a merge path is added (`internal/console/devloop_exec.go`).

Whether a developer goal sends anything is set by **Autonomy**. With unattended execution **Off** or **Dry run**, every session is recorded and none is sent. **Armed** lets an approved goal start its sessions, each opening a pull request that only a person merges. Armed never skips the goal's approval. A goal that needs several sessions runs them one after another, each against the default branch, so pull requests are never stacked. **Stop** works at any state.
