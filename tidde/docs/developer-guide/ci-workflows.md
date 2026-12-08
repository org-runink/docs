---
type: Guide
title: "CI workflows"
description: "Runink TIDDE's agents run as CI jobs on your Git host. This page lists each one, what starts it, and what it does, then the central review, merge, delivery and guard workflows. Schedules are in UTC."
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 15
resource: "https://docs.runink.org/tidde/docs/developer-guide/ci-workflows/"
---

# CI workflows

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Runink TIDDE's agents run as CI jobs on your Git host. This page lists each one, what starts it, and what it does. Schedules are in UTC. A comment tag goes in an issue or pull-request comment. Every workflow named here is a file in `.github/workflows/`.

All jobs run on self-hosted runners: no workflow uses a GitHub-hosted runner, and a test enforces it (`TestNoWorkflowUsesAGitHubHostedRunner`).

## Agents

| Agent | Starts on | Purpose |
| --- | --- | --- |
| Code review (`tidde-code-review.yml`) | a pull request opened or updated; a `@tidde_review`, `@tidde_check`, `@code_review` or `@review` comment; the hourly review sweep (`tidde-review-sweep.yml`, minute 7 of every hour), which reviews open, non-draft pull requests updated in the last 7 days across the org | sovereign code review (reviewer, with the fixer inline) |
| Fixer (`tidde-agent-fixer.yml`) | a `@tidde_fix` comment, or a manual run for one pull request | draft a fix from review findings |
| Resolver (`tidde-agent-resolver.yml`) | dispatched by code review when the fixer could not open a fix, or a manual run (repo and pull request). It has no schedule | resolve findings the fixer could not, with a multi-turn `tidde session` on the pull request's branch; it opens a draft pull request onto it and retries up to a chain limit |
| Triage (`tidde-agent-triage.yml`) | an issue opened | categorize and label new issues |
| Self-heal (`tidde-agent-selfheal.yml`) | a failed run of a build, deploy, apply, images or gatekeeper workflow | diagnose failing CI with one root-cause comment |
| Dependency risk (`tidde-agent-risk.yml`) | daily at 05:23, a manual run, or a plan step | proactive dependency-vulnerability scan |
| Compliance (`tidde-agent-compliance.yml`) | daily at 01:13, a manual run, or a plan step | verify framework alignment: evidence and gaps, never a certification verdict |
| Curator (`tidde-curate.yml`) | daily at 06:17, a `@curate` or `tidde @curate` comment, a manual run, or a plan step | release notes, docs, thread replies and per-change security and compliance audits |
| Backlog hunter (`tidde-agent-hunter.yml`) | daily at 10:41, a manual run, or a plan step | read comments on closed pull requests and report unresolved vulnerability mentions and lingering work; it closes an issue only on proof |
| Doctor (`tidde-agent-doctor.yml`) | 02:41, 06:41, 11:41 and 22:41, or a manual run (`pass`: `both`, `run` or `verify`) | normalize scan findings, open pull requests for known-safe fix classes, and file approval cards for the rest; it never merges |
| Task deployer (`tidde-agent-deployer.yml`) | a `@tidde_deploy` comment | execute a task issue on the sovereign model and deliver the result as release notes in a pull request a person reviews |
| Data governance (`tidde-agent-datagov.yml`) | daily at 07:11, a `@tidde_datagov` comment, a manual run, or a plan step | assess the connected data sources, from structure and counts, never row values |
| Independent assessor (`tidde-agent-judge.yml`) | daily at 08:29, a `@tidde_judgement` comment, a manual run, or a plan step | independently judge findings an external platform submitted |
| Users (`tidde-agent-users.yml`) | an `add-users` issue opened, labelled, edited, closed or reopened; a daily expiry pass at 06:23 | `tidde @add_users`: grant or revoke access on any target |
| Forger (`tidde-forge-run.yml`) | 03:51, 07:51, 11:51 and 23:51, or a manual run | build the oldest open `forge` issue with a `tidde session` and open a draft pull request. Disarmed by default |
| Developer loop (`tidde-agent-develop.yml`) | a `tidde-develop` dispatch from the console | one approved developer-loop step as a `tidde session` |
| Agent evaluation, harness-edit proposals (`tidde-agent-eval.yml`, `tidde-agent-judge-propose.yml`) | dispatched from the console | replay an agent under one definition; propose one harness edit from the self-improvement memory |
| Inference bench (`tidde-inference-bench.yml`) | a manual run | time to first token and decode tokens per second of the engine itself, the number every agent budget is written against |
| Tag help (`tidde-tag-help.yml`) | a comment with an unrecognised agent tag | answer with the tags that work |

The CI-plane doctor is not a workflow: Kubernetes CronJobs run it, a diagnosis every 30 minutes and a janitor pass every 2 minutes (`grpc/operators/tidde/internal/console/agents.go`). Agents that can schedule or arm themselves are listed with their state on `GET /api/agents` and `GET /api/agent-schedules`.

## On-demand commands

| Comment | What it does |
| --- | --- |
| `@build` or `tidde @build` | a quick build and vet check (`tidde-build.yml`) |
| `@tidde_ship [image…]` | build the named image(s) and roll what runs them; with none named, `tidde-operator` (`tidde-deploy-comment.yml`) |

## Central review, verification and merge

TIDDE runs these centrally because private repositories on the org's GitHub plan get no branch protection, no native auto-merge and no org-level secrets.

| Workflow | Starts on | What it does |
| --- | --- | --- |
| `tidde-pr-gate.yml` | a pull request | the one check branch protection can require: it waits for whichever path-filtered checks apply and always runs the operator tests |
| `gatekeeper.yml` | a pull request, a push to `main` | the org-wide security gate: secret scan, workflow lint, credential checks and dependency review, reported as one check |
| `tidde-compliance-gate.yml` | a pull request | deterministic control checks, no model and no network. It checks controls and reports; it certifies nothing |
| `tidde-merge-gate.yml` | every 10 minutes, a dispatch, or a manual run | merge each pull request labelled `automerge` once every check has passed. Never a draft, never with a conflict, never without a passing `gatekeeper / gatekeeper` on the head commit, never with a failed, cancelled or timed-out check, and only at the exact head commit evaluated. The decision is `rust/crates/mergegate`; a refused pull request gets one comment per head commit naming the red checks |
| `tidde-automerge-docs.yml` | a pull request | enable GitHub auto-merge for documentation-only pull requests |
| `tidde-verify-sweep.yml`, `tidde-verify.yml` | hourly (minute 37); a dispatch or manual run | verify every Build (Forge) project and forged-app commit centrally and post one `core/ci` commit status |

## Delivery

| Workflow | Starts on | What it does |
| --- | --- | --- |
| `tidde-images-build.yml` | a call or a manual run | build images with werf and buildah in an ephemeral in-cluster Job and push them to the node-local registry |
| `tidde-cd.yml` | a push to `main`, or a manual run | rebuild and roll what the merge actually changed, digest-pinned |
| `tidde-nightly-rebuild.yml` | daily at 06:23 | re-sync the UI snapshot, then rebuild and roll, because a merge to the shared UI library raises no event in its consumers |
| `tidde-apply-onhost.yml` | a push to `main`, or a manual run | apply the on-host manifests; it always diffs first, and `dry_run` diffs without applying |
| `tidde-deploy.yml` | a manual run or a tag matching `deploy-*` or `v*` | the human-promoted production pipeline: build, mesh CA, deploy, edge, verify |
| `tidde-redeploy-base.yml` | a manual run | roll a base-stack app to its freshly built image |
| `tidde-images-scan.yml` | daily at 04:47, or a manual run | SBOM and CVE scan over the node-local registry, reporting only |
| `tidde-docs-publish.yml` | a push to the docs trees, a `docs-publish` dispatch, a manual run, or daily at 06:41 | build every product's docs site and publish all or nothing |

## Guards

| Workflow | What it guards |
| --- | --- |
| `sovereignty.yml` | no external AI SDK and none of the removed dependencies enter the tree |
| `tidde-security-sast.yml` | weekly, Sunday 04:17: gosec ratchet and govulncheck across every repo |
| `tidde-license-policy.yml`, `tidde-terraform-guard.yml`, `tidde-lint-guards.yml` | licence policy, Terraform only as the Marketplace package format, repository lints |
| `tidde-snapshot-guard.yml`, `tidde-vendor-guard.yml`, `tidde-snapshot-drift.yml`, `tidde-vendor-drift.yml` | the committed sibling snapshots and the vendor tree: complete and buildable offline, and compared against their upstream on a schedule |
| `tidde-manifest-validate.yml`, `tidde-webui-flutter.yml`, `tidde-rust.yml`, `tidde-agents-build.yml`, `tidde-ci.yml` | path-filtered build and test checks (manifests, the Flutter console, the Rust workspace, the agent modules, the Go modules) |

## Rolling a workload onto new images

After a delivery roll, workloads are pinned to an image digest. A bare restart comes back on the same digest. To move a workload onto new images, run the delivery workflow for that image. See [Clusters](/tidde/user-guide/devex-cluster).
