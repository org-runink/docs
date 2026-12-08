---
type: Guide
title: "Self-improvement memory"
description: "How TIDDE records what it changed about its own agents and whether the change helped: the memory store, the observations door, consolidation, the casebook, promotion and how you are told."
tags: [tidde, user, agents, self-improvement, memory]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 28
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/self-improvement-memory/"
---

# Self-improvement memory

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE improves its own agents by changing their **harness** (the prompt, sampling, budget or threshold an agent runs with), not by guessing. The **Self-Improvement Memory (SIM)** is the record that makes that safe: every change, why it was made, what it predicted, and what was observed afterwards. This page is the task view. The rules that sit around it are in **Conscience, memory and swarm reports**; what the Improvements tab shows is in **Improvements**; what TIDDE knows about its repos and hosts is in **What TIDDE knows**. The design is `docs/design/self-improvement-memory.md`.

> **Status.** The store, the observations door, the adoption engine, the consolidation pass, the casebook, the inform store and the training scheduler are code on main in Go (`grpc/operators/tidde/internal/selfimprove/`). The Rust ports (`rust/crates/tidde-selfimprove`, `tidde-selfimprove-inform`, `tidde-selfimprove-training`) are proven against recorded Go output; the Go is what the console runs today. The design marks the evaluation workflow and the model-training phase as not finished: until evaluation reports are posted for an edit, it ends as "no measured gain" and is not adopted. Nothing is adopted unmeasured.

## What the memory holds

SIM is one append-only table. It holds three things (`grpc/operators/tidde/internal/selfimprove/memory.go`):

| Record | Contents |
| --- | --- |
| **Edit** | the agent, the problem cluster, the field changed (`system-prompt`, `skill`, `budget`, `config`, `guardrail` or `sampling`), what changes, why, the predicted outcome, where it was evaluated, who proposed it |
| **Status change** | `proposed`, `kept`, `reverted` or `revised` (a later edit supersedes it). Rows are appended; nothing is rewritten |
| **Observation** | what was predicted, what was observed, a verdict of `held`, `missed` or `undecided`, and the basis |

No field is a model-written score. Confidence is the lower bound of a 95% Wilson interval over held and missed observations. Subjects are digests and texts are bounded: a finding's comment, a path or a prompt never enters the table. Two observations are comparable only when their evaluation context (tier, model, fixture, agent version) is.

## Where observations come from

An agent reports observed outcomes with `POST /api/sim/observations`, using the application token. The console sets the reporter from the verified token, never from the body, and audits every report (`grpc/operators/tidde/internal/console/sim_memory.go`). The live feed is the code reviewer's findings and what the fixer then did with each. Read the memory with `GET /api/sim/memory` (any session): without a cluster it lists problem clusters, and with `&cluster=` it returns that cluster's edits with their status trail and its newest observations, predicted against observed.

```sh
curl -s "$CONSOLE/api/sim/memory"                  # clusters
curl -s "$CONSOLE/api/sim/memory?cluster=<id>"     # one cluster, predicted vs observed
```

## From an edit to an adopted change

The judge proposes one edit for one problem cluster. The adoption engine (`internal/selfimprove/adopt`) builds the candidate as a new, **inactive** definition version and asks for evaluation replays of baseline and candidate. It adopts the edit only on a measured gain of at least 0.02 over at least 3 cases with no case going from pass to fail, and only if the plan gate agrees. Otherwise the edit is recorded as reverted and the candidate stays inactive; a missing report within 72 hours counts as no gain. An adopted edit is then **watched** against live observations, and a regression beyond 0.05 re-activates the previous version. Only the system prompt (an append of at most 400 characters), sampling, budget and threshold may change autonomously; any other edit waits for a person. The conscience is asked before the candidate is built and again before it is activated.

An agent admin sets adoption to on, **dry** (decide and log, change nothing) or **off** with `PUT /api/sim/adoption`, and anyone with that right can revert an adopted edit with `/api/sim/adoption/revert` (`console/sim_adopt.go`).

## Consolidation (sleep)

Off-hours, and only while the model router is idle, TIDDE runs a pass that changes no model weights (`internal/selfimprove/sleep`). It clusters problems, merges and prunes duplicate or stale edits by appending a mark (nothing is deleted), keeps a regression set with one case per settled subject, replays that set against each agent's current definition, and files one run report. It has the same on, dry and off switch and stops the moment a request is waiting. In the design its case source and replay endpoints are noted as not wired yet.

## The casebook

SIM holds digests only. Training and evaluation need the text, so a second sealed table, the **casebook** (`internal/selfimprove/casebook`), keeps what an agent was asked and what its model answered, and joins it back to SIM outcomes by subject digest. It is read only under the tenant it was deposited for. From it come the settled cases for training, the stored evaluation set grown from held-out cases, and the live outcome score per adapter. A finding posted in the review body only (no file and line) can never be observed, so its case never settles.

## Training and promotion

A trained-model round starts only when the self-monitoring signals call it warranted and the training host is idle. The dataset comes from accepted and corrected cases, never from the evaluation or guard sets. The candidate is staged and scored beside production on the same stored cases, and is **promoted only if** the pass rate gains at least 0.02 and no guard case regresses; otherwise it is discarded. After promotion production is watched, and a measured drop rolls it back automatically.

Promotion serves the adapter through a runtime lock signed with TIDDE's own promotion key. A customer or Marketplace install keeps that switch off, so its pins stay signed by Runink's release key and nothing here can change what a customer serves (`internal/selfimprove/promote/promote.go`). An admin reads the key's public id and can rotate it at `/api/selfimprove/promotion-key` and `/api/selfimprove/promotion-key/rotate`.

## Inform, don't ask

TIDDE acts without asking and tells you afterwards (`internal/selfimprove/inform`). Every autonomous action is recorded once with what changed, why, the predicted and observed outcome, and how to revert it. You are told:

- **immediately** for a rollback, for any failed action and for an act the conscience blocked;
- in **one daily digest** for everything else.

The timeline is `GET /api/selfimprove/actions`. An admin asks for a revert with `/api/selfimprove/reverts`; the door that took the action carries it out and records the revert as its own action, which is announced at once. Notification settings are at `/api/selfimprove/settings`. Notices carry identifiers and numbers only, never model output or a pull request's text.

Related: **Judge**, **Autonomy**, **What TIDDE knows**.
