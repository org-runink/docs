---
type: Concepts
title: "Release Curator"
description: "The Release Curator daily drafts release notes, a documentation report, an audit and test scenarios from what merged, and drops any draft the changes do not support."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/release-curator/"
---

# Release Curator

The **Release Curator** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster name: `curator`.

## What it does

Every day it reads what merged since its last run and drafts the release notes, a documentation report, an audit of those changes and test scenarios, then drops any draft the changes do not support. It runs in every repository the Runink GitHub App reaches.

- **Release notes:** a short introduction and Added / Changed / Fixed bullets.
- **Stale documentation:** the sections a change made wrong or incomplete, with what to change and why.
- **Change security audit:** security issues the change introduces, with severity, CWE or OWASP mapping where clear, and a fix.
- **Change compliance audit:** control-relevant changes mapped to SOC 2, ISO/IEC 27001 and ISO/IEC 42001 criteria, each marked Satisfied, Gap or Needs-evidence.
- **Thread replies and test scenarios:** a short status note on related issues and pull requests (at most five per run), and a checklist of up to six user-test scenarios.

## What it reads

The commits and file summaries since its last run (up to 40 files per repository), the raw diff, and the current README and documentation (`rust/crates/agent-curator/src/tasks.rs`). What it has covered is memoised per repository.

## What it produces

A pull request carrying the release notes (`docs/release-notes.md` by default), the documentation report and the two audits, plus short comments on open issues and pull requests that the organisation's own owners, members or collaborators opened. Test scenarios and thread replies are kept with the run's records in the object store, not in the pull request. When the compliance agent's customer-safe control-evidence block exists, it is spliced into the release notes with no model call.

It also tidies branches (`rust/crates/agent-curator/src/branches.rs`): it deletes a branch whose pull request merged more than seven days ago (at most ten per repository per run, never `main`, `master`, `develop` or `gh-pages`), and comments on a pull request closed without merging to record why, leaving that branch in place. A branch that is open or has no pull request is never touched.

It starts on a daily schedule, on a `tidde @curate` comment (add `fleet` or `dry`), or as a goal-plan step (`.github/workflows/tidde-curate.yml`).

## Human oversight

A person reviews and merges the curator's pull request. It never merges its own work. A scheduled run stays dry, publishing, commenting and deleting nothing, until an administrator turns that off in the console; an unconfigured dry run counts as a failure, so it is never mistaken for a clean run. A dry run does not count as curated: the next armed run covers the same changes.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. Diffs and documents go to that model plane and to no third-party AI service. Its records are stored in the platform's own object store.

## Guardrails

- Grounded or dropped: a strict verifier checks each draft against the raw diff, and a draft that is not grounded is dropped; nothing is published from it.
- Checked before it is public: everything it publishes (release notes, reports, audits, thread replies, closed-pull-request explanations) passes the OpenBias output rules, and a fired rule withholds that item.
- Its input is first-party merged commits and threads opened by the organisation's own members, fenced as untrusted data; the guard model is not run over it.
- A "Satisfied" in the change audit is a reading of one change, not a certification.

## Scope

- It works from what merged, without testing the code.
- Known vulnerabilities in dependencies are **Dependency Risk**'s job.
- A green dry run published nothing.

## Illustrative example

*Invented changes.* Nine pull requests merged. The draft release notes have seven bullets. The grounding pass finds that "adds single sign-on" has no supporting change (the diff only renames a field) and judges the draft not grounded, so the release notes are left out of this run's pull request and the run's log says why.
