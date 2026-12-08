---
type: Guide
title: "Reviews"
description: "Every pull request in the org is reviewed on the platform's own model, and no review finding is left as a bare comment: a fixer drafts a correction, and a resolver works on what the fixer cannot."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/reviews/"
---

# Reviews

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**DevEx › Agent runs › Reviews** (`?tab=reviews`) shows the findings per review type. Every pull request in the org is reviewed on the platform's own model, and **no review finding is left as a bare comment** (`.github/workflows/tidde-agent-resolver.yml`, header).

> **Regrouped rail:** this tab opens from **Build › Repos & reviews**.

## How a review runs

1. **Review.** A pull request is reviewed when it opens or changes, or when someone asks with a tag such as `@tidde_review`. If findings remain, the pull request gets the label **`review:findings-open`**; only a **clean** review clears it. A review that could not run fails its check and says why on the pull request.
2. **Fix.** The fixer opens a **draft** correction pull request onto the reviewed branch. It never merges. You can also ask for it with an `@tidde_fix` comment.
3. **Resolve.** When the fixer cannot fix a finding, the resolver works on the branch in a coding session (compiling and vetting its own work) and opens a further draft onto the pull request's own branch. A failed attempt retries with a bigger turn and time budget, up to a fixed number of attempts back to back; past that it stops and says so on the pull request. If it cannot resolve it, the finding stays open for a person.

Merging a draft onto the pull request branch re-triggers the review, and a clean review clears the
label. "Resolved" therefore means the reviewer agrees, not that an agent said so. The resolver has no schedule: a new push re-reviews the PR and starts the ladder again, or someone re-runs it by hand.

A repository does not need its own review workflow. An hourly sweep dispatches a review for every open, non-draft pull request across the organisation that was updated in the last seven days and has no review on its head commit yet, and marks it pending with the commit status `core/review` at once so the next sweep does not repeat it (`.github/workflows/tidde-review-sweep.yml`). The CI counterpart for TIDDE Studio and forged repos is central verification, which reports the commit status `core/ci`. See [Central verification](/tidde/user-guide/studio-deployment-guide).

## Comment tags

The tag-help agent answers any comment that looks aimed at TIDDE but carries no recognised tag, by listing the tags that work (`grpc/internal/agenttags/agenttags.go`):

| Tag | What it starts |
| --- | --- |
| `@tidde_review` (also `@tidde_check`, `@code_review`, `@review`) | sovereign code review of this PR |
| `@tidde_fix` | a draft correction PR for this PR's findings |
| `@tidde_deploy` | the deployer agent on a task issue |
| `@tidde_ship [images]` | build image(s) and roll what runs them (default `tidde-operator`) |
| `tidde @build` (or `@build`) | an on-demand build and vet check: builds and vets the operator modules, runs the operator's unit tests and builds the agents, then reports pass or fail on the PR (`.github/workflows/tidde-build.yml`) |
| `tidde @curate` (or `@curate`) | the curator, over the docs and release notes |
| `@tidde_datagov` | assess the connected data sources |
| `@tidde_judgement` | judge the findings submitted to TIDDE |

`@tidde_review` and `@tidde_fix` only work on a **pull request**; on an issue there is no diff to read.

> **Warning:** `@tidde_ship` and `@tidde_deploy` are different commands: `@tidde_deploy` belongs to the deployer.

## Where you see it in the console

**Agent runs › Reviews** (`?tab=reviews`, `GET /api/reviews`) shows, per review type, what is running, the history, and the findings.

| Type | Runs from | Findings from |
| --- | --- | --- |
| `code` | reviewer, fixer, resolver | open PRs labelled `review:findings-open` |
| `risk` | risk | the "🛡️ Dependency risk report" issue |
| `compliance` | compliance | the compliance findings and the "📋 Compliance status" issue |
| `dataQuality` | datagov runs | the data governance findings |
| `aiMaturity`, `dataMaturity` | none, computed on read | the maturity assessment |

A run whose findings were not recorded says so, never a zero count that would read as a clean
review. A source with no severity of its own is shown as `unrated`, never re-graded. A run's detail adds what the agents posted on GitHub (`grpc/operators/tidde/internal/console/reviews.go`).
