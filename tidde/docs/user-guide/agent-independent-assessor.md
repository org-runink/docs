---
type: Concepts
title: "Independent Assessor"
description: "The Independent Assessor reads the evidence behind a finding from another assessment platform itself and says whether it agrees, disagrees or could not judge."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/independent-assessor/"
---

# Independent Assessor

The **Independent Assessor** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `judge`. Its docket is the Judgements section of its page on **Swarm › Agents**; the verdicts are listed under **Improve › Verdicts**.

## What it does

Before you act on a finding from another assessment platform, it reads the evidence itself and says whether it agrees, disagrees, or could not judge.

- Judges findings that an external platform submitted to TIDDE through its own intake. It has no client for that platform and does not call it back (`grpc/operators/tidde/internal/console/agents.go`).
- Is the same judging ladder that runs as a **plan check** on the Fix Drafter's patches, the CI Doctor's diagnoses, the Issue Triager's labels and the Build planner's steps, before any of them acts (`.github/inference-snapshot/judgement/`).
- Runs daily, on an `@tidde_judgement` comment, by hand, or as a goal-plan step (`.github/workflows/tidde-agent-judge.yml`), and per customer instance in tenant mode (`rust/crates/agent-judge/src/tenant.rs`).

## What it reads

For each finding: the claim, and the evidence it relied on, such as excerpts, records and measured values. A reranker model first narrows long evidence to the passages that bear on the claim.

## What it produces

One verdict per finding, with a reason: **concur**, **dissent** or **unable to judge**. Separately, the console marks a finding about a subject TIDDE has no standing over as **out of scope**. Verdicts appear on the console's Judgements page and in the living "Judgement status" issue.

## Human oversight

A person decides what to do with each verdict. A verdict does not change the finding's owner system, and TIDDE does not call the external platform back.

## Model

- Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier), for the qualitative part of a judgement only. Where a claim is a measured figure, the verdict is arithmetic on the evidence, not a model's opinion.
- Evidence narrowing: Qwen3-Reranker-0.6B, by Qwen, licensed Apache-2.0 (the reranker tier) (`grpc/infrastructure/apps/_shared/inference/reranker/deployment.yaml`).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. Findings and evidence go to that model plane and to no third-party AI service. Findings arrive through TIDDE's own intake: a ConfigMap on Runink's side, and the instance's own docket in tenant mode.

## Guardrails

- Never agreement by default: when it cannot judge, it says so and gives the reason.
- Verdicts are never averaged into a score or an agreement rate.
- Submitted claims and evidence are untrusted data. A guard model screens them, and the reason is screened by the output rules. A hit for human review, or content that could not be assessed, is "unable to judge", never a verdict.

## Scope

- It judges the evidence submitted, without fetching more.
- Subjects TIDDE has no standing over are marked out of scope by the console, not judged.
- The docket fills once a submitting platform is configured: the intake endpoint refuses everything until its token is set.

## Illustrative example

*Invented figures.* A platform claims "the null rate of `customer_id` is at most 2%" with evidence of 310 nulls in 10,000 rows. TIDDE recomputes 3.1% from those two counts and answers **dissent**: "The evidence shows a null rate of 3.1%, above the 2% claimed." A second claim arrives with no evidence: **unable to judge**, "no evidence was submitted."
