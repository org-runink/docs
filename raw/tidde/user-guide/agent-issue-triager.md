---
type: Concepts
title: "Issue Triager"
description: "The Issue Triager gives each new issue a one-line summary, category, priority and labels, and applies labels only when an independent check agrees."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/issue-triager/"
---

# Issue Triager

The **Issue Triager** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `triage`.

## What it does

Each new issue gets a one-line summary, a category, a priority and labels, and the labels go on only when an independent check agrees. It runs when an issue is opened (`.github/workflows/tidde-agent-triage.yml`).

- Classifies a new issue as bug, feature, question, docs, security or chore.
- Sets a priority of critical, high, medium or low. The prompt reserves critical for security and data-loss issues.
- Notes what information is missing.

## What it reads

The new issue's title and body (`rust/crates/agent-triage/src/triage.rs`).

## What it produces

- A triage comment: summary, category, priority, and what is missing.
- Up to four labels, each copied from a fixed list: `bug`, `enhancement`, `question`, `documentation`, `security`, `performance`, `ci`, `infrastructure`, `dependencies`, `compliance`, `governance`, `runners`, `oom`, `good first issue`, `help wanted`, `app:face`, `app:pulse`, `app:luna`, `app:forge`. Any other label is discarded.
- The comment with the labels withheld, when the independent check dissents, when the guard model flags the issue for human review, or when an output rule fires. When the check could not decide, the labels go on and the comment says they are NOT VERIFIED BY THE JUDGE.
- A "did not run" notice, rather than a silent pass, when the model cannot be reached. When it answers in the wrong shape, the comment says nothing could be read from the answer and no label is applied.

## Human oversight

Applying labels is a deliberate exception to "a person approves every change": the triager applies its labels itself. The list contains no label that starts an agent, a workflow or a merge, the labels are withheld when the independent check dissents or the issue is flagged for review, and the comment says what was applied so anyone with triage rights can change it. A person decides everything else: who works on the issue, and whether it is closed or solved. The triager does not assign, close or solve anything.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. The issue text goes to that model plane and to no third-party AI service.

## Guardrails

- Fixed vocabulary: only the allowed labels are applied.
- Checked before it acts: the label set is judged first (the plan check).
- The issue is untrusted data: instructions inside it are ignored, so an issue cannot set its own priority or labels.

## Scope

- It classifies; investigating and reproducing stay with people.
- It reads the issue as opened.

## Illustrative example

*Invented issue.* "The console shows 'Cannot reach the console API' after an upgrade; the runners page is blank." Triage comment: category bug, priority high, labels `bug`, `runners`; missing: the console's log from the upgrade window and the previous version.
