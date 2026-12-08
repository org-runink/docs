---
type: Troubleshooting
title: "Troubleshooting Intelligence and Estate"
description: "Console messages for Intelligence, Estate, Ask, plan runs and lineage ingest: the exact text, the cause and the fix."
tags: [tidde, user, intelligence]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Intelligence"
x-runink-order: 55
resource: "https://docs.runink.org/tidde/docs/user-guide/intelligence/troubleshooting/"
---

# Troubleshooting Intelligence and Estate

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Each entry below quotes a message as the console returns it, then gives the cause and the fix. The pages draw these messages verbatim, so what you see on screen is the text you can search for here. `…` marks a value filled in at runtime.

## Every write is refused

> this console has no sign-in configured, so dialing a tenant source would be unattributable — …

**Cause:** the console has no sign-in, so nobody can be attributed. The estate, Ask and studio refusals have the same shape, each naming its own subject.
**Fix:** configure sign-in (the Google sign-in client or the break-glass password). Reads keep working in the meantime.

## PERMISSION_DENIED on a write

**Cause:** your identity is not in the Intelligence-admin list. That setting is optional: unset means every identity the console admits, set narrows the admins to the list. In the console, the first `PermissionDenied` disables the writes on that page and shows the reason.
**Fix:** ask an admin to add your email, or have a listed admin perform the action.

## UNAUTHENTICATED

> unauthorized — the console session is not valid; sign in again

**Cause:** the session cookie expired or was revoked. **Fix:** sign in again.

## HTTP 403 "cross-origin gRPC-web is not served by the console"

**Cause:** the request's `Origin` names another site. gRPC-web is served same-origin only, with no CORS.
**Fix:** call the console from its own origin.

## Estate

| Message / outcome | Meaning |
| --- | --- |
| `runner_unknown` | The binding or choice names no runner registered in TIDDE (Settings › Integrations › Runners); nothing was dialled. Choose `console` or add the runner |
| `runner_offline` with "connected; …" | The runner is connected. Estate actions run on the Runink managed runner. Choose `console` |
| `runner_offline` (not yet connected) | Finish setting up the runner, or check that it is reachable |
| `runner_revoked` | An admin revoked it. Choose another runner or `console` |
| `failed` — `runner registry unavailable: …` | The runner registry could not be read. Nothing was dialled |
| `runner … is not a runner name (a DNS label, or "console" for the Runink managed runner)` | The runner field is neither a DNS label nor `console` |
| `map run … started by … at … is still in flight; one run at a time` | Wait for the current map run to finish |
| `no source is registered, so there is nothing to map; connect a data source first` | Register a connection under Settings › Integrations |
| `no registered source has a connector runtime, so there is nothing to map` | No registered source type is supported by the engine |
| `window_days must be 1..90, got …` | Access patterns take a window of 1 to 90 days |

## Plan runs

| Message | Meaning |
| --- | --- |
| `four eyes: … started … and may not decide its approval` | The run's initiator cannot approve it |
| A step ends `TIMED_OUT` | The agent's step report never arrived. Check the agent's workflow run and its step-report step |

Step-report door (`POST /api/playbook-runs/step-report`): 401 `missing bearer token`, 404 for an unknown run or step, 409 `step … of … is not awaiting a report …`.

## Ask

| Status / message | Fix |
| --- | --- |
| `UNAVAILABLE` `inference not configured (INFERENCE_REMOTE_URL unset) — no model was called` | Point the console at the model router |
| `UNAVAILABLE` `the sovereign model could not be reached, so this Ask stopped: …` | Check the inference plane (Clusters, serving tiers) |
| `PERMISSION_DENIED` (the guardrail's own wording) | The question or the answer was blocked by the console's guardrails |
| `INVALID_ARGUMENT` `question is … bytes; the limit is 2000` | Shorten the question |
| `INVALID_ARGUMENT` `scope must be INTELLIGENCE or DATAEX` | Set the scope |
| Answer `STOPPED` with a `stop_reason` | A step, token or deadline limit was hit. Ask a narrower question |

## Lineage ingest

| Response | Fix |
| --- | --- |
| 503 `observed lineage ingest is not configured (…)` | The ingest credential is not configured on the console |
| 403 `bad ingest token` | The caller holds a different token |

## An empty page is not an error

An `EMPTY` provenance means nothing has been uploaded or explored, and the page says so. An `UNAVAILABLE` provenance means the store could not be read, and the page gives the store's reason. Neither is drawn as zero.
