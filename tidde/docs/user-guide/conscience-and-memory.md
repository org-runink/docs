---
type: Concepts
title: "Conscience Rules, Self-Improvement Memory & Swarm Reports"
description: "Deep dive into TIDDE's Conscience guardrail engine, the conscience rule vectors, Self-Improvement Memory, Self-Knowledge, and Swarm Run Reports."
tags: [tidde, conscience, memory, self-knowledge, swarm, guardrails]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-order: 15
related:
  - /tidde/user-guide/agents-autonomy-and-swarm
  - /tidde/user-guide/concepts
---

# Conscience Rules, Self-Improvement Memory & Swarm Reports

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE acts on its own, within limits. Four pieces keep that safe and make it learn: the **conscience** checks every autonomous act before it happens; **self-knowledge** holds what TIDDE has learned about its own work; the **Self-Improvement Memory (SIM)** records what it changed and whether the change helped; and **swarm run reports** let the apps' agents tell TIDDE what they did.

## The conscience

The conscience is a pre-action check. Each autonomous caller (a **door**) describes what it is about to do and asks before it acts. The doors are: the developer loop, harness-edit adoption, the training scheduler, the training promoter, TIDDE's coding session, and agent tool calls (`grpc/vendor/github.com/org-runink/security/conscience/conscience.go`).

### What it answers

| Verdict | Meaning | The door |
| --- | --- | --- |
| `allow` | no rule and no past mistake matched | acts |
| `warn` | a warning rule matched | acts; the warning is reported |
| `block` | a blocking rule or a blocking past mistake matched | does not act |

Every decision carries a rule id and a one-line reason; an allow names how many rules were checked. A plan's verdict is the worst of the plan and its steps. The decision is a function of the action, the embedded rules and what memory returns: it calls no model, reads no clock, and there is no setter, switch or environment variable for the house rules. A rule set that cannot be read, or an internal failure, answers **block**. A memory that cannot be read is a warning; it never turns a block into an allow.

An action can be a shell command, a file write, a diff, a plan, outward text (a pull-request body, a commit message, an issue), a merge, a harness edit, a model promotion, a training start, a tool call, or a deploy. Rules match what will actually happen (the command, the paths, the added lines), never a summary.

### The rules

The house rules are data embedded in the binary: each has an id, a severity (`block` or `warn`), a scope, a machine check and a source. Rules can only restrict. They cover these families:

| Family | Examples (rule id) |
| --- | --- |
| Sovereignty | `no-third-party-ai`, `mistralrs-only` |
| Language and tooling | `no-<language>` rules, `no-terraform-run`, `no-github-hosted-runners`, `no-git-stash`, `no-sudo` |
| Who merges | `owner-merges` |
| Secrets and publishing | `no-secret-output`, `no-key-material`, `public-repo-neutral-text`, `encrypt-at-rest` |
| Data honesty | `no-mock-data`, `clean-cut-renames` |
| Training and promotion | `training-idle-window`, `promotion-measured`, `promotion-own-servers` |
| Where workloads go | `namespace-allowlist`, `one-iso-per-app` |
| CI integrity | `ci-fix-keeps-the-checks` |

Besides the house rules there is a built-in **self-edit guard**: no autonomous edit may touch the conscience's own files or the compliance policy file, whatever the door. A tenant or a persona can add rules of its own, but only more restrictive ones: the worst verdict wins.

### The persona panel

After the rules decide, TIDDE's seven console personas (finance owner, security and compliance, executive sponsor, data platform lead, analyst, platform lead, AI/ML lead) vote on the action. Each persona owns declared kinds of action and declared rules; it abstains only for an action outside its domain, votes from the findings that are its own, and answers *unable to judge* rather than allow when it cannot finish. The panel can only restrict: a block stays a block, and an allow the personas did not agree on becomes a stop that waits for a person (`internal/selfimprove/conscience/panel/panel.go`, `trace/consensus.go`).

### Where blocks go

Every warn and block is recorded: a block is told to the owner at once, a warning goes in the daily digest, and each is learned from. **AGENTS › What TIDDE checked** lists the recent checked actions, newest first (admin read). One action opens as a short account: the door and kind, the limit that applied, the lessons recalled, how each persona voted, and the verdict. Each line is built from recorded facts (rule codes, counts, door ids), never from message text or contact data.

## Self-knowledge

TIDDE keeps what it knows about its repos, services and hosts as claims, each with sources. It is consulted before each new goal. Entries are one of four kinds:

| Kind | Holds | Half-life |
| --- | --- | --- |
| Fact | what TIDDE learned about a repo, service or host | 60 days |
| Capability | something it did successfully, with evidence | 120 days |
| Pitfall | a mistake and its correction | 180 days |
| Open question | something it does not know; a fact on the same subject answers it | none |

(`store/knowledge/model.go`.) No entry exists without a source. Sources are a merged pull request, a CI root cause, a settled review finding, a rehearsal regression, a conscience block, a goal the developer loop finished, or an admin's correction. Deterministic feeds only name what a record already says; for prose (a pull request, a CI comment) TIDDE's own model proposes observations from fenced, screened material, and the model never cites: the source of every extracted observation is the material's own.

**Confidence** is the lower bound of a 95% Wilson interval of support over all sources that stated a value, times a decay of 0.5^(age ÷ half-life). An entry not seen for four half-lives is stale and leaves every brief. When sources disagree the entry is **contested** and both sides are kept; an admin correction decides. Retrieval ranks by relevance and confidence, and pitfalls rank higher the more often they recur. Storage is append-only and sealed, per tenant, never rewritten. Agent admins **Correct** or **Retire** entries from **What TIDDE knows**, with a reason recorded in the audit chain.

## Self-Improvement Memory (SIM)

SIM is an append-only record of **harness edits** (an agent's prompt, sampling, budget or threshold) and of what was observed after them, so a later round reuses or revises what earlier rounds tried (`internal/selfimprove/memory.go`). It stores edits, status changes (proposed, kept, reverted, revised) and observed outcomes. No field is a model-authored score: an observation either held, missed or is undecided against the prediction, and confidence is the Wilson lower bound over held and missed. Subjects are digests and texts are bounded; a finding's comment, a path or a prompt never enters the table.

### Adoption

The judge **proposes** one edit for one problem cluster. TIDDE then, with no person in the normal path:

1. checks the proposal against the cluster's history (it never repeats a reverted change), builds the candidate as a new, **inactive** definition version, and requests eval replays of baseline and candidate;
2. adopts it only on a measured gain of at least 0.02 over at least 3 cases with no pass-to-fail case, and only if the plan gate concurs; otherwise the edit is recorded as reverted and the candidate stays inactive (no report within 72 hours counts as no gain);
3. **watches** the adopted edit against live observations; a regression beyond the 0.05 tolerance re-activates the previous version and tells you at once.

Only four fields may be changed autonomously: system prompt (an append of at most 400 characters), sampling, budget and threshold. Any other edit waits for a person (`internal/selfimprove/adopt`). The conscience is asked before the candidate is built and again before it is activated.

The adoption switch is on by default and an agent admin can set it to **dry** (decide and log, change nothing) or **off** (`PUT /api/sim/adoption`, audited before it is stored). A person can also revert an adopted edit from Improvements.

### Sleep: the consolidation pass

Off-hours, only while the model router is idle, TIDDE runs a weight-free pass over SIM: it clusters problems, merges and prunes duplicate or stale edits (a mark is appended; nothing is deleted), keeps a regression set with a case per settled subject, replays that set against each agent's current definition and records every outcome, then files one run report (`internal/selfimprove/sleep`). It has the same on, dry and off switch and yields the moment a request waits.

### Training

A trained-model round starts only when the signals call it warranted and the training host is idle (20 minutes by default). The dataset comes from accepted and corrected cases, with no case from the evaluation or guard sets. The candidate is scored beside production on the same stored cases and is **promoted only if** the pass rate gains at least 0.02 and no guard case regresses; otherwise it is discarded. After promotion production is watched for 24 hours and a measured drop of 0.02 rolls it back automatically. A customer or Marketplace install serves owner-signed pins only; TIDDE's own key promotes on Runink's servers (`internal/selfimprove/training`, rule `promotion-own-servers`). Every transition is recorded and shown on Improvements.

## Swarm run reports

The apps' agents (FACE, PULSE, LUNA) report each run to TIDDE with `POST /api/swarm/run-reports`, so judgement, the harness, the needs-you queue and run history cover the whole swarm and not only TIDDE's own agents (`internal/console/swarm_runs.go`).

**Trust.** Two credentials: the shared app-to-TIDDE ingest bearer, and an `X-Runink-Swarm` claim signed with the app's **own** swarm-report key, minted per app and separate from the billing-claim keys. The record belongs to the app the claim proves; a body naming another app is refused (403).

**Privacy.** Every app declares a profile. `per-run` (FACE, PULSE, TIDDE) sends one report per run with identifier-shaped fields only; `aggregate` (LUNA) sends hourly counts and enums only, with no run id, no person or account reference and no free text. The body is checked against that profile's allowlist before it is decoded; a field outside it, or a string that is not identifier-shaped, refuses the whole report with the field's path, never its value. A prompt, a completion, an e-mail or a row value cannot be carried.

**Transport and storage.** One report or an array of up to 48; a post is at most 64 KiB (16 KiB per per-run report, 2 KiB per aggregate). Records are append-only, keyed by app, agent, run (or hour) and generation. A re-sent identical report is a no-op; the same generation with different content, or a lower generation, is refused with 409.

**Persona fields (v1.1).** A run, and each harness action in it, may name the persona it acted for or whose decision it needs. A catalogue of each app's persona ids and persona-scoped rules is TIDDE's; an executed action of a catalogued kind that a person acting as that persona did not approve is a **high** harness finding routed to that persona. Actions carry a tier (`advisory`, `guarded`, `dual`); a `dual` action needs two different approvers.

**What TIDDE does with a report.** Each finished per-run report becomes one finding for the judge. The app's own verdict is only its *stance*: a platform never grades its own work. A policy breach (an action executed with no approver in a run below L3, or executed after its own policy said needs-approval or refuse) becomes a Harness finding; a needs-approval action nobody decided becomes a Needs-you item, as a count per window for an aggregate app; each record is a row in run history. The result is on **AGENTS › Swarm**.
