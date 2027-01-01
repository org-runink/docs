---
type: Guide
title: "FAQ"
description: "Questions that cut across the sections of the TIDDE guide. Each answer links to the page with the detail."
tags: [tidde, user, overview]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 65
resource: "https://docs.runink.org/tidde/user-guide/faq/"
---

# FAQ

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Questions that cut across the sections. Each answer links to the page with the detail.

## General

**Is Runink TIDDE the same as Kubernetes?**
No. TIDDE runs on **k0s** and deploys with kustomize; Helm is not used. It adds its own operators, the
`ClientInstance` tenant API, the security services, the agent fleet and the console
(`grpc/internal/cli/deploy.go`). See [Architecture](/tidde/developer-guide/architecture).

**Do the apps depend on TIDDE?**
No. FACE, PULSE and LUNA do not import TIDDE; each carries a test that fails if it does. Code more
than one of them runs lives in shared libraries.

**How do I get access, and how do I sign in?**
Sign-in is for approved accounts only. Creating an account on the sign-in page does not give access: your address must be on the approved list, and an empty list refuses everyone. An approved address signs in with Google at your installation's
console URL. See [Sign in](/tidde/user-guide/sign-in) and
**Access and roles**.

**Which models does TIDDE use? Does it call a hosted AI service?**
It calls no third-party AI. Inference is Runink's own model plane, served on Runink's inference servers or on your cluster. See
**Models and inference**.

**Does TIDDE send my data anywhere?**
TIDDE reads a data source only when an admin runs one of its actions on Intelligence overview (Test,
Explore, Access patterns, Map estate), or when a runner you connected runs an approved job.
Reads of the console never dial a source, and every dial keeps metadata only: structure, counts and aggregate measurements, never cells or sample rows. See
**Intelligence overview**.

**Where are prices and plans?**
On the [Runink TIDDE product page](https://runink.org/products/tidde/), not in this guide. What an
admin needs to know about the trial is on
**Trial and subscription**.

**Is TIDDE on Android?**
The console builds as an Android app (application id `org.runink.tidde`), and Google Play is the only Android channel. One app serves every installation: the first screen asks for your TIDDE's https address. Paid checkout is hidden in the Play build, so the Billing page shows the plan and seats but no prices. Google sign-in on a phone needs an Android OAuth client that the installer creates (`docs/android.md`). Whether a Play listing is live is not something the code can say: see the product page.

## AGENTS

**Can TIDDE act on its own?**
Unattended execution runs only inside an **armed** policy, with budgets, and with a stop. Autonomy has three levels: Off, Dry run and Armed. For harness findings, unattended execution is not armed by default, is bounded to 3 actions a tick and 20 a day, and never acts on a finding that needs a human. See [Autonomy](/tidde/user-guide/agents-autonomy),
**Harness findings** and **Goals, plans and autonomy**.

**Does TIDDE change its own code or models?**
Its self-improvement loop is built: harness edits, training rounds and memory consolidations are recorded on AGENTS › Improvements with what changed, why, what TIDDE predicted and what it measured. An agent admin can request a revert of an action. You are told at once about a rollback or a failure, and about everything else in one daily digest. The training scheduler's switch is on by default, and an agent admin can turn it off. Developer goals end in a draft pull request, and merging stays with a person. See
**Improvements** (`grpc/operators/tidde/internal/console/selfimprove_inform.go`, `selfimprove_training.go`).

**Why does the judge report "unable to judge"?**
Its docket is filled by an external assessment platform that an admin has given an ingest
credential (`TIDDE_JUDGEMENT_INGEST_TOKEN`). Until then nothing arrives and the judge says so rather than guessing.
Unable-to-judge is never shown as agreement. See [Judge](/tidde/user-guide/agents-judge).

## DEVEX

**How long does a coding session take?**
Budget in decode time. The help text puts a 40-turn session at roughly an hour on a CPU-only coder tier. See
**Coding sessions**.

**Where did Argo CD go?**
It was removed. Delivery is a workflow in Runink's own CI, and DEVEX › Clusters compares what it
delivered with what is running (`grpc/infrastructure/gitops/README.md`). See [Clusters](/tidde/user-guide/devex-cluster).

**Why are reviews slow and one at a time?**
The coder tier serves one request at a time, and the model router admits the agents' requests in turn, so reviews queue at the model rather than at GitHub (`.github/workflows/tidde-agent-resolver.yml`, `tidde-code-review.yml`). See
**Reviews**.

## DataEx and Intelligence

**Does TIDDE scan my data every day?**
The data governance agent runs daily, but it reads no rows and no values. It assesses quality and
personal-data exposure only from the structure and counts that Explore recorded. A source nobody
explored is reported **unable to assess**, with the reason. See
**Data governance**.

**What is the difference between findings and judgements?**
A finding is a claim made by an agent or an assessment platform. A judgement is TIDDE's own verdict
on a finding an **external** platform submitted: concur, dissent, unable to judge, or out of scope.

## TIDDE Studio

**Is TIDDE Studio a separate site?**
No. TIDDE Studio is a section of the TIDDE console under TIDDE's sign-in. It has no domain, login, namespace or image of its own. See
**TIDDE Studio**.

> **Regrouped rail:** the Studio canvas is **Build › Canvas**, marked with a "Studio" badge.

**Who runs CI for a forged repository?**
TIDDE does, centrally. Forged repositories carry no CI of their own and no App credentials. TIDDE
posts the result as the `core/ci` commit status (`.github/workflows/tidde-verify.yml`). See
**Central verification**.
