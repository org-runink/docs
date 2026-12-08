---
type: Guide
title: "Tenant agents"
description: "Agents that run inside a customer instance, on that instance's own namespace and credential: what runs today, how to switch one on, set its schedule and press Run now."
tags: [tidde, user, agents, tenant-agents]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agents & Swarm"
x-runink-order: 27
resource: "https://docs.runink.org/tidde/docs/user-guide/agents/tenant-agents/"
---

# Tenant agents

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A **tenant agent** is a TIDDE agent that runs where a customer instance runs, against that instance's own estate, with a credential minted for that instance alone. The roster of agents the console shows (see **Agents**) is one list; a tenant agent is an entry in it whose delivery is the instance (`docs/design/tenant-agents.md`). The reason it exists: a customer's data never arrives on Runink's machines, so an assessment of their estate must not run on Runink's CI.

## What runs today

Two agents can be put on an instance in this release (`grpc/operators/tidde/internal/tenantagent/runnow.go`):

| Agent | What it does there | Default schedule (UTC) |
| --- | --- | --- |
| `datagov` | the data governance checker, over the connections bound to that instance; deterministic, calls no model | `11 7 * * *` |
| `judge` | judges findings on that instance's own docket; one narrow model call | `29 8 * * *` |

The compliance and risk agents and the doctor's read-only cards per instance are designed, not built. The doctor and the delivery-family agents (reviewer, fixer, triage and the rest) stay on Runink's own development and are never tenant agents. For what each agent does, see [Agent cards](/tidde/user-guide/agent-cards).

## Which data an instance's agent sees

A registry connection belongs to an instance when its property `runink.instance` is `<namespace>/<name>`. A connection without it belongs to no instance and no tenant agent sees it. The estate map spans every instance's sources, so it is withheld from a tenant agent, and the agent says so. Findings are written into the instance's own store, and a finding on a connection that is not bound to the instance is refused (`docs/design/tenant-agents.md`).

The `judge` agent reads only the instance's own docket. Nothing writes an instance's docket yet, so a run today reports that there are no instance submissions. Its model calls run on the inference router's spot lane and are not metered per instance.

## The credential: `tat1.`

Each instance gets its own bearer token, minted by the provisioner and stored in a Secret named `<instance>-tenant-agent` under the key `token`. It is an HMAC-SHA256 over a small claim set (namespace, name, UID, issued-at, expires-at), prefixed `tat1.`, signed with the key in `TIDDE_TENANT_AGENT_KEY` (at least 32 bytes). It lives 30 days and is replaced when fewer than 10 days remain, or when it cannot be read, was signed by another key, or names another instance or UID (`rust/crates/tidde-tenantagent/src/lib.rs`, `grpc/operators/tidde/internal/tenantagent/token.go`).

The token opens only the tenant-agent doors, each scoped to the instance in the token:

| Door | Method | Use |
| --- | --- | --- |
| `/api/tenant-agent/whoami` | GET | which instance the token is for |
| `/api/tenant-agent/estate` | GET | the instance's bound connections |
| `/api/tenant-agent/data-governance-findings` | POST | findings into the instance's own store |
| `/api/tenant-agent/judgement-docket` | GET | the instance's own docket |
| `/api/tenant-agent/judgements` | POST | verdicts onto that docket only |

A signed-in member with a read on the instance reads the results from `/api/instance-agents/data-governance-findings?instance=<namespace>/<name>` and `/api/instance-agents/judgements?instance=...`.

## Switch an agent on, set its schedule, Run now

On the agent's page, a tenant agent shows its settings per instance: a switch, a schedule and an autonomy level. These are written by platform operators listed in `CONSOLE_AGENT_ADMINS`; every change, refusal and failure is audited. Anyone with a read on the instance sees the settings, whether the agent may run and why not, the last Run now outcome and the agent's last 20 Jobs.

| Setting | Values |
| --- | --- |
| Enabled | on or off |
| Schedule | five cron fields, in UTC; no seconds field, no `@` shortcuts |
| Autonomy | `off`, `hitl` or `auto` |

The API behind it:

```sh
# settings (one agent on one instance; send only what changes)
curl -X POST "$CONSOLE/api/instance-agents/settings" \
  -H 'Content-Type: application/json' \
  -d '{"instance":"<namespace>/<name>","agent":"datagov","enabled":true,"schedule":"11 7 * * *"}'

# Run now
curl -X POST "$CONSOLE/api/instance-agents/run-now" \
  -H 'Content-Type: application/json' \
  -d '{"instance":"<namespace>/<name>","agent":"datagov"}'
```

Both calls need a console session. **Run now** records a fresh request on the instance; the instance's controller makes exactly one Job for it, or refuses and records why. The console never creates a Job itself (`grpc/operators/tidde/internal/console/tenant_agent_controls.go`).

## When an agent does not run

The agent runs as one scheduled CronJob per enabled agent in the instance's own namespace, with the instance's token as its only Secret, no service-account token, the restricted security profile, one try and a 15-minute deadline. It is **held**, never deleted, when:

- the agent is not enabled;
- the instance is suspended or being deleted;
- the instance's token has not been issued yet.

An enabled agent with no image yet is named in the instance's `TenantAgentsScheduled` condition. A suspended subscription caps an agent at reader, exactly as it caps a member.

Related: **Agent cards**, **Autonomy**, **Judge**.
