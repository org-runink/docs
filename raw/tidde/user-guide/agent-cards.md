---
type: Concepts
title: "Agent model cards"
description: "A model card says, in plain words, what one of Runink TIDDE's agents does, what it reads, what it produces, what a person still decides, which model it runs on, and its scope. Ther."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 39
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/"
---

# Agent model cards

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A **model card** says, in plain words, what one of TIDDE's agents does, what it reads, what it produces, what a person still decides, which model it runs on, and its scope. There is one card for each agent you meet in the console, in a pull request or in an issue. Agents that work as a pair share a card.

Every card has the same eight parts: what it does, what it reads, what it produces, human oversight, model, where it runs and data handling, guardrails, and scope.

## Four things true of every card

- **Agents propose; people decide.** No TIDDE agent merges a pull request or sends anything outside your organisation by itself. The exceptions are small and named on the card that has them: the Issue Triager applies labels from a fixed list, the Backlog Hunter closes an issue only on proof once armed, and the CI Doctor restarts a wedged inference engine and force-completes a stuck pod deletion.
- **Where they run.** Two agents run per customer instance today: the Data Governance Checker and the Independent Assessor. The others run on Runink's own repositories and CI (`docs/design/tenant-agents.md`).
- **Sovereign inference.** Every agent that calls a model calls a Runink model plane, your installation's own. No third-party AI service is called. See [Models & inference](/tidde/developer-guide/architecture-models-inference) inference](/tidde/developer-guide/architecture-models-inference).
- **Open base models.** Agents run on open base models, listed below.

## The base models

| Tier | Model | Maker | Licence | Used by |
| --- | --- | --- | --- | --- |
| coder | Qwen3.8-27B | Qwen | Apache-2.0 | Code Reviewer, Fix Drafter (fixer and resolver), CI Doctor (self-heal, failed-build diagnosis), the TIDDE Studio forger |
| general | Qwen3.8-27B | Qwen | Apache-2.0 | every other agent that calls a model |
| guard | Qwen3Guard-Gen-0.6B | Qwen | Apache-2.0 | input screening for the agents marked guarded on their cards |
| reranker | Qwen3-Reranker-0.6B | Qwen | Apache-2.0 | the Independent Assessor, to narrow long evidence |

One base model, Qwen3.8-27B, serves both the coder and the general tier (`grpc/infrastructure/apps/_shared/inference/coder/deployment.yaml`, `river-payload/models.lock`). The Data Governance Checker uses no model at all.

The tier each agent asks for is in the agent roster (`grpc/operators/tidde/internal/console/agents.go`) and in the **Model** section of the agent's page on **Swarm › Agents**.

## The cards

| Card | Agent | Model | What a person decides |
| --- | --- | --- | --- |
| **Code Reviewer** | `reviewer` | coder | which findings matter and what merges |
| **Fix Drafter** | `fixer`, `resolver` | coder | whether to merge the draft correction |
| **CI Doctor** | `self-heal`, `opsdoctor` | coder (self-heal), general (opsdoctor) | whether to apply the proposed fix; approval of a runner-pod repair |
| **Autonomous Doctor** | `doctor` | general | whether to approve each card; whether to merge a verified fix |
| **Issue Triager** | `triage` | general | who works on the issue and whether labels stay |
| **Backlog Hunter** | `hunter` | general | what to do about each reported item |
| **Dependency Risk** | `risk` | general | which upgrades to schedule |
| **Compliance Evidence** | `compliance` | general | how to close a gap; any claim of compliance |
| **Release Curator** | `curator` | general | whether to merge the curator's pull request |
| **Independent Assessor** | `judge` | general, reranker | what to do with each verdict |
| **Data Governance Checker** | `datagov` | **no model** | owners, credentials and masking |
| **Task Deployer** | `deployer` | general | whether to merge the release-notes pull request |
| **Ask TIDDE** | console Ask and chat | general | what to do with an answer; every provisioning action |
| **TIDDE Studio** | TIDDE Studio planner, `forger` | general (planner), coder (forger) | every planned step, and every merge |

The roster names in the second column are the ones the **Swarm › Agents** page uses.

## Not given a card

- **`eval`** is a harness that scores recorded agent runs against golden fixtures and gates regressions, not an agent you meet. Its trace-scoring step uses the general model (`rust/crates/agent-eval`).
- **`users`** applies access grants and revocations from an `add-users` issue (`@add_users`). It uses no model (`.github/workflows/tidde-agent-users.yml`).
- **`session`** is the `tidde session` coding agent, which you drive yourself (the coder tier). See [Coding Sessions](/tidde/user-guide/devex-coding-sessions). The Fix Drafter's resolver and TIDDE Studio's forger use it.
