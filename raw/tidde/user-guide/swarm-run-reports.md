---
type: Guide
title: "Swarm run reports"
description: "How FACE, PULSE and LUNA tell TIDDE what their agents did: one metadata-only record per run, or hourly counts, that the console reads, judges and scores."
tags: [tidde, user, swarm, run-reports]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 26
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/swarm-run-reports/"
---

# Swarm run reports

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A run report is the record an application writes after one of its agents runs. FACE, PULSE and LUNA write them; TIDDE reads, judges and audits them, so judgement, the harness, the needs-you queue and run history cover the whole swarm and not only TIDDE's own agents. The result is shown on **AGENTS › Swarm** (see [Swarm](/tidde/user-guide/agents-swarm)). For the short version of how reports fit with the conscience, see [Conscience, memory and swarm reports](/tidde/user-guide/conscience-and-memory). The contract is `docs/design/swarm-run-reports.md`; the server side is `grpc/operators/tidde/internal/console/swarm_runs.go`.

## Two privacy profiles

Each app has one profile, and the console refuses a report whose profile is not its app's.

| App | Profile | What TIDDE receives |
| --- | --- | --- |
| FACE | `per-run` | one record per run |
| PULSE | `per-run` | one record per run |
| LUNA | `aggregate` | counts per agent per hour, never a run |
| TIDDE | `per-run` | its own runs, recorded in process; it never posts reports |

Both profiles are allowlists. The console checks the body against the allowlist before it decodes it. A field that is not listed, a string outside its enum or identifier pattern, a number out of range, or a wrong type refuses the whole report with a 400 that names the field's path, never its value; nothing is stored. The string patterns allow identifiers only (no space, `@`, `?`, `=` or `%`), so a prompt, a completion, an e-mail address or a customer row value cannot ride in an allowed field.

**Per-run** reports (up to 16 KiB each) carry: the agent, the run id, a generation, start and end time, the trigger (`schedule`, `event`, `person`, `agent`, `api`), the autonomy level (`L0_DRAFT` to `L3_UNATTENDED`), the outcome (`running`, `ran`, `blocked-by-policy`, `error`), the plan and steps, every harness action with its decision (`allowed`, `refused`, `needs-approval`), the rule that decided it and whether it was executed, the app's own judgement (`pass`, `fail`, `unable`), the model tier, and evidence references that point at a record without carrying its content. A person who approved an action appears only as the app's own salted hex key, never an address.

**Aggregate** reports (up to 2 KiB each) carry one hour per agent: run counts by outcome, the subset that ran on the device, judgement counts, harness-decision counts, and per-persona counts for LUNA's declared aspects. They have no run id, no person or account reference and no free text. Runs made offline are counted into the hour they ran in and sent when the device is next online.

## Sending a report

`POST /api/swarm/run-reports` takes one report or an array of up to 48, at most 64 KiB in all. Two credentials are required:

| Header | Proves |
| --- | --- |
| `Authorization: Bearer <token>` | the caller is a platform app |
| `X-Runink-Swarm` | which app: an `sr1` claim signed with that app's own swarm-report key |

The swarm-report keys are separate from the billing-claim keys, so a leaked billing key cannot write reports and rotating one does not stop reporting. The claim carries only `aud` (`swarm-run-report`), `app`, `iat` and `exp`, and may live at most 5 minutes (`grpc/operators/tidde/internal/console/swarm_claim.go`, `grpc/operators/tidde/internal/provisioner/swarmkeys.go`). Records belong to the app the claim proves: a body naming another app is refused with 403.

| Status | Meaning | The app should |
| --- | --- | --- |
| 200 | stored, or already stored | do nothing more |
| 400 | refused by the allowlist or a rule | fix the producer; never retry the same body |
| 401, 403 | missing or bad credential, or another app's record | log loudly; never retry silently |
| 409 | same generation with different content, or an older generation | raise `generation` |
| 413 | the post is over 64 KiB | split it |
| 503, 5xx | ingest or keys not provisioned, or a store failure | retry with backoff |

An app keeps a report until it gets a 200 and shows every failure in its own health, so a report that never reaches TIDDE is itself visible.

## Generations and storage

A record is keyed by app, agent and run (per-run) or by app, agent and hour (aggregate). `generation` starts at 1 and only rises: a run can post when it starts and again when it ends. Re-sending an identical report is a no-op. Storage is append-only, one sealed row per key and generation, never rewritten; readers take the highest generation. `GET /api/swarm/run-reports?app=&since=&limit=` returns the stored records for a signed-in session.

The schema is `runink.swarm.run-report/v1`; v1.1 adds optional persona and authority-tier fields and accepts v1 reports unchanged.

## What TIDDE does with a record

| Surface | What appears |
| --- | --- |
| **Runs** and the activity feed | one row per record, with TIDDE's verdict beside it once judged. Apps that send counters only are named as unmeasured |
| **Judgement** | each finished per-run report becomes one finding. The app's own verdict is only its stance; TIDDE's ladder decides. Aggregate reports are not judged: a count has no claim to judge |
| **Harness** | a policy breach (below) is a finding |
| **Needs you** | a `needs-approval` action nobody decided. For an aggregate app it is one count per agent and hour |
| **Coverage** (`/api/swarm/coverage`) | per app: run reports, counters only, or silent |
| **App × persona** (`/api/swarm/personas`) | runs, outcomes, verdicts, breaches and waiting items per app and persona |

### What is a breach

TIDDE applies the autonomy levels of the loops: only `L3_UNATTENDED` acts with no person in the path.

- An action executed with no approver in a run below L3 is a breach (medium).
- An action executed with no approver after the app's own rule said `needs-approval` or `refused` is a breach at any level (high).
- Persona-scoped rules: an executed action of a rule's kind that a person acting as that persona did not approve is a high breach, routed to that persona.
- Authority tiers: an `advisory` action that was executed, a `guarded` action with no approver, a `dual` action with fewer than two different approvers, or a `dual` action whose two approvers are the same, is a high breach.

## Personas

TIDDE holds one versioned catalogue of each app's persona ids and persona-scoped rules (`docs/design/swarm-personas.v1.json`). An id is an enum, never a person. FACE declares `ops`, `cfo`, `cro`, `cmo`, `ceo` and `supplier`; PULSE its five marketing personas; LUNA its six aspects (counts only); TIDDE its console personas. FACE and TIDDE instances may add `custom.<token>` personas.

## The Swarm pages

The console's rail gains a **Swarm** group with five read-only pages, built on the same records and configuration:

| Page | Shows |
| --- | --- |
| **Prompts** | each agent's active system prompt and its versions, who set them and when. Which run used which version is not recorded yet |
| **Guardrails** | approval gates, each agent's tool allowlist, hard guardrails, per-agent gates and screens, and output filter rules, read from live configuration |
| **Memory** | each agent's memory scope and retention, and the entries the swarm remembers, with where each came from and its confidence. Correct or retire entries on **What TIDDE knows** |
| **Sessions** | live and past conscience traces, and loop runs of the last 7 days with their iterations and stop reasons |
| **Budgets** | measured tokens per run, loop ceilings and runs a budget stopped, and the unattended-execution caps. No per-team quota is stored |

Related: **Judge**, **Autonomy**, **Loops**, **Fleet**.
