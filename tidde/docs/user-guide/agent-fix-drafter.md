---
type: Concepts
title: "Fix Drafter"
description: "The Fix Drafter drafts the smallest correction for a defect the Code Reviewer found, as a draft pull request, and leaves the merge to a person."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/fix-drafter/"
---

# Fix Drafter

The **Fix Drafter** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster names: `fixer` and `resolver`.

## What it does

When the **Code Reviewer** finds a defect, it drafts the smallest correction as a draft pull request and leaves the merge to a person.

- **Fixer:** a one-shot patch for every review finding, of any severity. It runs inline in the review workflow (`.github/workflows/tidde-code-review.yml`), on an `@tidde_fix` comment on the pull request, or by manual dispatch with a pull request number (`.github/workflows/tidde-agent-fixer.yml`).
- **Resolver:** when the fixer opens no fix, or the pull request is itself an agent draft, a multi-turn `tidde session` on a real clone of the branch: it reads and edits files, compiles and vets its own work, and opens a further draft pull request onto that branch. It retries, each attempt with a larger turn and time budget and the previous failure in its goal, up to three attempts on one pull request. Past that it stops and says so on the pull request. It has no schedule (`.github/workflows/tidde-agent-resolver.yml`).

## What it reads

- **Fixer:** the pull request's diff (the first 12 KB), the reviewer's findings (newest 8 KB, from the reviewer's own comments only), the current content of up to six of the files the pull request changes (up to 40 KB each, numbered, and fitted to the coder model's context), and the repository's `AGENTS.md` when it has one (first 4 KB) (`rust/crates/agent-fixer/src/prompt.rs`, `ctxfit.rs`).
- **Resolver:** the files of the branch it works on, and the findings of every pull request in the chain, resolved on the human pull request at the root of the chain.

## What it produces

- A **draft** pull request onto the reviewed branch, carrying a minimal unified diff.
- When it does not produce a patch (the model answers "no change", the patch does not apply, or the plan check dissents), a comment on the pull request saying the findings are unresolved. From the automatic review path they then go to the resolver.
- A draft titled `... [not verified by the judge]` when the independent check could not decide, and a note in the body when the check was switched off (`rust/crates/agent-fixer/src/plan.rs`).
- From the resolver: a draft pull request that closes the agent drafts it supersedes.

## Human oversight

A person reviews the draft and decides whether to merge it. Merging re-runs the review, so a finding counts as resolved only when the reviewer agrees: the `review:findings-open` label clears only on a clean review. Neither agent ever merges.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the coder tier). The plan check that judges each patch runs on the general tier, which is the same model.

## Where it runs and data handling

On your TIDDE deployment's own inference plane. The code goes to that model plane and to no third-party AI service. The resolver's builds run on your own CI runners; the fixer opens its pull request itself over the Git host's API.

## Guardrails

- Minimal by instruction: it changes only what the findings require. It never writes to CI or trust configuration: `.github/`, `scripts/`, `CODEOWNERS`, `Makefile`, `Dockerfile`, shell scripts, action definitions and similar paths are refused unless an operator lists them in `FIXER_ALLOW_PATHS` (`rust/crates/agent-fixer/src/pathpolicy.rs`).
- It only adds to tests: a patch that removes or changes lines of a test file is refused (`weaken.rs`).
- Checked before it acts: the plan check judges each file's change (up to three steps) against the findings and the diff. A dissent, or a guard-model block, means nothing is pushed.
- The diff, findings and file content are untrusted data: text in them that asks for changes elsewhere is ignored. A guard model screens them, and the patch's added lines pass the output rules.
- The resolver's session runs with a build check, and with a test run only when the runner can sandbox it.

## Scope

- It works from review findings.
- CI and build configuration stay with people.
- After its retries, an unresolved finding stays open for a person.

## Illustrative example

*Invented finding.* `high, client/put.go, 88: the response body is never closed.` The fixer reads the file and drafts one added line, `defer resp.Body.Close()`. The plan check concurs, TIDDE opens the draft pull request, and the developer merges it.
