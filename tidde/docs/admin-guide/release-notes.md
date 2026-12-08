---
type: Guide
title: "Release notes"
description: "How release notes are produced from merged changes: the curator's grounded notes in each repository, and the release question that shows the merged list to the accountable person."
tags: [tidde, admin, administration, release, curator]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 70
resource: "https://docs.runink.org/tidde/docs/admin-guide/release-notes/"
---

# Release notes

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Two different things are called release notes, and they are built differently on purpose.

| | Curator notes | The release question |
| --- | --- | --- |
| **What** | a narrative section in `docs/release-notes.md`, newest first | the list of every pull request merged since the last release tag |
| **Written by** | the curator agent, from the diff, with a sovereign model | nobody: it is read from GitHub, deterministically |
| **Reviewed by** | a person, in a pull request | the accountable person, who approves, declines or defers |
| **Where you see it** | the repository, and as a link from the question | the Needs-you queue and the Overview |

The curator's notes are linked from the question, not copied into it: they are model-drafted, so they are not the list a person approves (`grpc/operators/tidde/internal/console/release_question.go`).

## The curator's release notes

The curator is a scheduled knowledge agent. For each repository it pulls what changed since its last run, drafts several artifacts, checks each against the raw diff, and opens a pull request that a person reviews and merges, or closes to discard (`rust/crates/agent-curator/src/lib.rs`).

### What a run does

For each repository the tasks run in this order: `release-notes`, `docs`, `comments`, `tests`, `security`, `compliance`; `branches` is also in the default list. `CURATOR_TASKS` selects a subset.

For release notes the model is told to write a concise, factual section from the source (commits and file summaries): a short introduction, then bullets grouped under **Added**, **Changed** and **Fixed**, stating only changes the source evidences, with no marketing and no invented items (`rust/crates/agent-curator/src/tasks.rs`).

Each new section is **prepended** to the repository's notes file under a heading that carries the run id and the short commit, for example `## 20261204-150822 (efd1ea4)`, below the single `# Release notes` title. The file path is `docs/release-notes.md`, or `CURATOR_RELEASE_NOTES_PATH`.

### Grounding

Nothing is published because the model said it. Every artifact is **grounded**: checked against the raw diff, and anything the check cannot support is dropped. The grounding budget is `CURATOR_GROUND_BUDGET` (default 12000) and the minimum score is `CURATOR_GROUND_MIN` (default 0.8). What is published is also screened with the output rules. The run's grounding report is stored with the run's artifacts in the object store (bucket `OBJECTD_BUCKET`, default `core-curator`, under `CURATOR_PREFIX`, default `curator`).

If a run has no commits and no file changes, no notes are written.

### Control evidence

When the compliance task has produced control evidence, the notes end with a block, marked by `CONTROL-EVIDENCE-RELEASE` comments, that lists the technical controls whose implementation was located and read on a named commit. It is an index of evidence, not an audit opinion and not a claim of certification. Evidence older than 7 days is not attached: the run says so, because a stale block is not evidence for this release.

### When it runs

The workflow runs on a daily schedule across all repositories and on demand for one repository (`@curate` in a comment, or a manual dispatch). **A scheduled run is a dry run until you arm it**: it drafts and reports, and nothing reaches GitHub, until the repository variable `CURATOR_CRON_DRY_RUN` is set to `false` after you have reviewed a few dry runs. The console can also hold the agent (enabled, dry run), and the agent keeps its own limits: a run window of 55 minutes, 12 minutes per model call, and `CURATOR_MAX_REPOS` (default 50) repositories per run (`.github/workflows/tidde-curate.yml`, `rust/crates/agent-curator/src/run.rs`).

`CURATOR_DELIVER` (default `pr`) decides how the result is delivered. The pull request is review-gated, as the agent's own text says: review and merge, or close to discard.

## The release question

An unattended delivery ends with **one question to the accountable person**: "Release `<next version>`?", with every pull request merged into the default branch since the last release tag as the notes.

- `GET /api/release-question` returns the question as it stands (a signed-in session).
- `POST /api/release-question/decision` answers it with `approve`, `decline` or `defer` (identities on `CONSOLE_AGENT_ADMINS`).

### The list

The notes are deterministic: each pull request's own title, number, author, merge time and labels, **grouped by area**. The area is an `area:` label when the pull request has one, otherwise the prefix of its title (`console: ...`, `fix(payload): ...`), otherwise a general group. Each group says which of the three it used. No model writes them.

### The version

The proposed version is this month's tag when it is free and after the latest, otherwise the month's next `.N`. It is **never a tag that exists** and never one at or before the latest. Tags are permanent: they are never moved or reused.

### What an answer does

- **Approve** is written to the audit chain durably **before** anything is dispatched. If the repository has the release workflow, the console dispatches it. If it has none, the console records the decision and shows the exact command that the owner runs to cut a signed tag on the approved commit. The console never creates a tag through the API and never pushes.
- **Decline** sends it back: it is asked again when the list changes.
- **Defer** postpones the question by 24 hours.

An answer is refused with `409` if the list changed after the person read it, so you only ever approve what you saw. Every answer is audited, whether it succeeds, fails or is refused.

The console reads GitHub through its own App installation: the same token the playbooks use, with no new credential. The release repository is `TIDDE_RELEASE_REPO`. The question is cached for a short time so that every Overview load does not re-list the pull requests.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| No notes were added | no commits or files changed since the last run, the grounding dropped the draft, or the run was a dry run |
| The control-evidence block is missing | the compliance report was older than 7 days or absent; check that the compliance workflow is still running |
| The question says nothing to release | no pull request has merged since the last release tag |
| An approve is answered `409` | the list changed after it was read; read it again |
| An approve dispatched nothing | the repository has no release workflow; run the command the console shows |
