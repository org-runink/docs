---
type: Concepts
title: "CI Doctor"
description: "The CI Doctor posts a root-cause comment with a proposed fix when a build fails, and reports and bounded-repairs the build machines when they stop working."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/ci-doctor/"
---

# CI Doctor

The **CI Doctor** is an agent of Runink TIDDE, the platform console under the Runink apps; an agent is a TIDDE process that does one bounded job and leaves decisions to a person. Roster names: `self-heal` and `opsdoctor`.

## What it does

When a build fails, it posts one root-cause comment with a proposed fix. When the build machines themselves stop working, it reports why and makes bounded repairs.

- **Self-heal:** diagnoses a CI run that ran and failed. It starts when one of the platform's named workflows completes red, and on a `tidde-selfheal` dispatch for a failed run in any organisation repository, or by hand with a run id (`.github/workflows/tidde-agent-selfheal.yml`).
- **Opsdoctor:** checks the self-hosted build plane every 30 minutes for runners and jobs that are stuck or failing. A second, faster pass every two minutes (the janitor) reports node pressure, blocked runners, evictions and a full runner quota (`grpc/agents/doctor/ops.go`, `ops_janitor.go`).

## What it reads

- **Self-heal:** the names of the failing jobs and the tail of each job's log, fetched through the Git host's API by run id.
- **Opsdoctor:** the state of the runner pods and the CI job queue, the last log lines of a crash-looping pod in the namespaces it watches, and, for inference engines that report Ready, the engine's own log. It reads no CI job logs.

## What it produces

- **Self-heal:** one comment that cites the job and the log lines, names the root cause and gives a short proposed diff. It goes on the pull request when the run has one, and otherwise on a tracking issue for that workflow. If the independent check dissents, a "Self-heal withheld its diagnosis" notice posts instead. If it could not decide, the comment says NOT VERIFIED.
- **Opsdoctor:** comments on one tracking issue, deduplicated by fingerprint, with the most likely cause and the next action, and the crash evidence it read, including log tails.
- A "did not diagnose" notice, rather than a silent pass, when the model cannot be reached or returns nothing usable.

## Human oversight

A person applies any code fix. Self-heal itself never pushes code; when it finds a real cause on a pull request, the workflow can hand the diagnosis to the **Fix Drafter**'s resolver, which opens a draft pull request for a person to review.

Opsdoctor's repairs to the build plane are few and bounded:

- Deleting a crash-looping runner pod so its deployment recreates it, only for a pod an agent administrator approved in the console. An unapproved one is reported as awaiting approval and left alone.
- Restarting an inference engine that is Ready but has stopped completing requests, with no approval. It is the one documented exemption from "a person approves": it is behind the runtime self-heal switch (`SELF_HEAL_AUTONOMOUS`), rate-limited per tier, and escalates to a person instead of looping.
- Force-completing a pod deletion that something else ordered and that never finished, in the runner namespace, with no approval, never past a finalizer, and always also reported (`OPSDOCTOR_REAP_STUCK_PODS`).
- The janitor deletes only what is provably unused (finished or evicted pods past a grace period, old job and replica-set history, orphan services TIDDE manages, dead runner registrations, idle runners under disk pressure) in the namespaces it is configured to clean, never inference or system namespaces.

Anything bigger goes to a person.

## Model

- Self-heal: Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the coder tier).
- Opsdoctor: Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier). The janitor pass uses no model.

## Where it runs and data handling

Self-heal runs on a self-hosted runner against your TIDDE deployment's own inference plane. Opsdoctor runs as Kubernetes CronJobs outside CI so it can still report when CI is down; its console controls are read from the cluster when the console is unreachable. Build logs go to that model plane and to no third-party AI service.

## Guardrails

- One comment per failure, checked first: a dissent or a guard block withholds it.
- Logs are untrusted data: a guard model screens the log tail, and the diagnosis passes the output rules. Opsdoctor's model read passes the output rules and is withheld on a hit.
- Repairs to the build plane are small and bounded; anything bigger goes to a person.
- A failure that is only an account billing or quota stop is skipped, not diagnosed.

## Scope

- Self-heal works on a job that ran and failed. Jobs that never started are opsdoctor's.
- It diagnoses the build. Application code and delivery metrics are outside its scope.

## Illustrative example

*Invented failure.* A test fails with `want "degraded", got "healthy"`. Self-heal comments: "Root cause: the new order checks readiness before restarts, so a crash-looping pod reads as healthy. Fix: move the restart check first (diff attached)." The author applies it.
