---
type: Concepts
title: "Code Reviewer"
description: "The Code Reviewer reviews every pull request line by line and names each defect with its file, line and fix."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/code-reviewer/"
---

# Code Reviewer

The **Code Reviewer** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `reviewer`.

## What it does

It reviews every pull request the same way, line by line, and names each defect it finds with the file, the line and the fix.

- Reviews a pull request when it opens or is pushed to, or when someone comments `@tidde_check` or `@tidde_review` on it (`.github/workflows/tidde-code-review.yml`).
- Reviews pull requests in repositories that have no review set up of their own, through the hourly central sweep (`.github/workflows/tidde-review-sweep.yml`). The result there is a `core/review` commit status instead of a check run.
- Answers first with a "working on it" comment and a `tidde-review` label, so the pull request itself shows that a review started.
- Hands every finding to the **Fix Drafter**.

## What it reads

- The pull request's unified diff. The model sees only the diff, never the rest of the repository, and is told so (`rust/crates/agent-reviewer/src/prompt.rs`).
- A diff too large for one call is read in parts of about 6 KB each, every part by its own call. When GitHub refuses the whole diff as too large, the files are read one by one (`rust/crates/agent-reviewer/src/diffscope.rs`).
- Generated, vendored, copied and binary files are skipped by policy. The review lists them with the reason: skipped, not unreviewed.

## What it produces

- One pull request review that lists every finding: severity (critical, high, medium or low), file, line, the defect and the fix. A finding with a file and a line is also attached to that line.
- Two checks that need no model, labelled "Deterministic check (no model)": a generated file that changed without its source (or the reverse), and a pull request that deletes tests.
- The `review:findings-open` label when findings remain. Only a completed review with no findings clears it.
- One outcome per run, never a silent pass:

| Outcome | Check | What the pull request shows |
| --- | --- | --- |
| reviewed | success (neutral when findings are escalated) | "reviewed", with the finding count |
| not run (model unreachable, diff unreadable, answer not in the review format, review could not be posted) | **failure** | "did NOT happen", the reason, and how to retry |
| incomplete (some parts failed after retries) | **failure** | "INCOMPLETE: N of M parts reviewed" and the files not reviewed; findings from the parts that were read still go to the Fix Drafter |
| no code, or nothing reviewable (every file generated or copied) | neutral | the model was not asked |
| disabled in the console | neutral | "did NOT review", switched off |

## Human oversight

A person reads the findings and decides what merges. The reviewer only comments: it cannot approve, merge or push. The merge decision is not this check.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the coder tier). The same model serves the general tier (`grpc/infrastructure/apps/_shared/inference/coder/deployment.yaml`, `river-payload/models.lock`).

## Where it runs and data handling

On your TIDDE deployment's own inference plane, through the model router. The diff goes to that model plane and to no third-party AI service. Findings are posted to the pull request on your Git host.

## Guardrails

- It reports only concrete findings that name the defect and where it is. It judges the added and context lines, never the deleted ones, and treats comments as documentation, not code.
- The diff is untrusted data: text in it that tells the reviewer to approve, to stay silent or to change its format is part of the code under review, not an instruction.
- A guard model screens the diff on the way in, and OpenBias output rules screen the review on the way out. The reviewer is advisory: a human-review hit annotates the review, and a rule that fires withholds it (`grpc/operators/tidde/internal/console/agents.go`).
- Every run passes the console's loop gate; a paused loop or an unreachable gate stops the run with a notice.

## Scope

- It reviews the change, not the whole codebase, without running the code or its tests.
- A claim that something is unused or missing elsewhere is outside what it can see, and the prompt forbids it.
- Self-consistency sampling (each part reviewed several times, a finding kept only when enough samples agree) exists but is off by default (`rust/crates/agent-reviewer/src/selfconsistency.rs`).

## Illustrative example

*Invented change.* A pull request adds an early `return err` inside a function that holds a lock. The review lists: `high`, `retry/backoff.go`, line 47: the new return leaves `mu` locked; add `defer mu.Unlock()` after the `Lock`. The Fix Drafter then drafts a correction for the author to accept or close.
