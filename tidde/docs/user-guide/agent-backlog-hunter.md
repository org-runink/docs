---
type: Concepts
title: "Backlog Hunter"
description: "The Backlog Hunter rereads review conversations on recently closed pull requests and reports unresolved security concerns and unclaimed follow-ups."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/backlog-hunter/"
---

# Backlog Hunter

The **Backlog Hunter** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `hunter`.

## What it does

It rereads the review conversations on recently closed pull requests and reports the security concerns nobody resolved and the follow-ups nobody picked up.

- Finds vulnerability mentions with no later fix, and promised follow-ups with no issue or pull request that tracks them.
- Flags lingering work: open issues older than 60 days, open pull requests older than 21 days, work carried through more than two milestones, and a `review:findings-open` label that has stood for more than 7 days. It also flags pull requests merged while that label was still on (`rust/crates/agent-hunter/src/backlog.rs`, `report.rs`).
- Closes an issue only when it can prove the work is done.

It runs daily and can be run by hand or as a goal-plan step (`.github/workflows/tidde-agent-hunter.yml`).

## What it reads

- Every comment, review and reviewer finding on the pull requests closed since its last run, in every repository the Runink GitHub App reaches. Each repository has its own watermark, derived from the hunter's stored runs; a repository with no earlier run (or whose watermark cannot be read) is looked at over the last 14 days.
- The open issues and pull requests with their timelines.
- Facts from your Git host, such as links, dates and merged commits.

## What it produces

- One run report per run, shown in the console. It is sent even on a dry run.
- Once armed, a living "Backlog hunter report" issue with a section per repository. A dry run reports to the console only.
- An evidence comment before any issue it closes.

## Human oversight

A person decides what to act on. The hunter is dry until an administrator arms it in the console. Once armed it acts only on proof, at most five writes per run:

- It closes an issue when a merged pull request closes it with a closing keyword, or when an owner, member or collaborator of the repository marked it a duplicate of an issue closed as completed. The evidence comment comes first.
- It removes a stale `review:findings-open` label from a pull request only behind a clean review of the reviewer agent that is newer than the pull request's last commit.

Everything it cannot prove is reported as needing a person (`rust/crates/agent-hunter/src/closer.rs`).

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier). The model answers one narrow question: is this comment a vulnerability mention, a follow-up or noise. Every other decision comes from facts on the Git host.

## Where it runs and data handling

On your TIDDE deployment's own inference plane. Review comments go to that model plane and to no third-party AI service.

## Guardrails

- It never closes an issue that reads as security-related (security labels or title) without a merged fix.
- It never merges or closes a pull request.
- Comments are untrusted data, screened by a guard model before the classifier sees them; the answer is screened by the output rules. A hit for human review, or comments that could not be assessed, leaves the batch as "unable to classify".
- Comments it could not classify are reported as unclassified, never hidden.

## Scope

- Each run covers the pull requests closed since its previous run.
- It reads the conversation held on the Git host.
- It reports; a person decides the fix.

## Illustrative example

*Invented comment.* On a closed pull request a reviewer wrote: "this export endpoint skips the permission check for service accounts, we should revisit." No later merged change touches it. The report lists it as an **unresolved vulnerability mention** with a link to the comment.
