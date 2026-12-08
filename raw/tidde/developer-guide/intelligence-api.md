---
type: API Reference
title: "Intelligence API reference"
description: "This page is the reference for every API behind Intelligence"
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 15
resource: "https://docs.runink.org/tidde/docs/developer-guide/intelligence-api/"
---

# Intelligence API reference

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

This page is the reference for every API behind Intelligence:

- the gRPC-web services (`runink.ui.estate.v1` and `runink.core.ask.v1`);
- the policy class of each RPC;
- the Intelligence JSON routes.

## Transport

The Intelligence services and Ask are served as **gRPC-web inside the console process** (`grpc/operators/tidde/internal/console/grpcweb.go`):

- **Same origin and session.** They share the origin of the console and the session cookie of every `/api/*` call. There is no separate port for gRPC-web. (The Android app uses native gRPC on a listener of its own, through the same server and identity rules.)
- **No CORS.** A request whose `Origin` names another site gets **HTTP 403**: `cross-origin gRPC-web is not served by the console`.
- **Session.** With sign-in configured, a call without a valid session is `UNAUTHENTICATED` (`unauthorized — the console session is not valid; sign in again`).
- **Message cap.** One message may be up to 16 MiB.
- **Reading failures are not errors.** "We could not look" is a normal response whose `provenance.state` is `DATA_STATE_UNAVAILABLE`, with `complete = false` and a reason in `provenance.unmeasured[]`. The other states are `DATA_STATE_LIVE` (read from what the last action committed, which may still be empty: "we looked and found nothing") and `DATA_STATE_EMPTY` (the action was never run). Error statuses are reserved for bad requests (`INVALID_ARGUMENT`, `NOT_FOUND`, `FAILED_PRECONDITION`), refusals (`UNAUTHENTICATED`, `PERMISSION_DENIED`) and `UNIMPLEMENTED`.

Classes:

- **read**: any admitted identity.
- **attributable**: a session on a console with sign-in.
- **admin**: the Intelligence-admin list (`TIDDE_INTELLIGENCE_ADMINS`).

A method missing from the policy table is admin-write.

## EstateService (runink.ui.estate.v1)

| RPC | Class | Audit action |
|---|---|---|
| `ListSources` | read | |
| `GetSourceDescription` | read | |
| `GetAccessPatterns` | read | |
| `GetEstateMap` | read | |
| `GetReconciliation` | read | |
| `TestSource` | admin (dials) | `estate.test` |
| `ExploreSource` | admin (dials) | `estate.explore` |
| `ReadAccessPatterns` | admin (dials) | `estate.access` |
| `MapEstate` | admin (dials) | `estate.map` |

Only an explicit action dials a source: the four admin RPCs are the only ones that do. They carry an optional `runner` field. A source bound to a named runner is dialled by that runner only: when the runner cannot take the action, the action ends with a runner outcome and nothing is dialled anywhere, with no fallback to another runner. See [Estate](/tidde/user-guide/intelligence-estate).

## AskService (runink.core.ask.v1)

| RPC | Class |
|---|---|
| `Describe` | read |
| `Ask` (server stream) | attributable: a session on a console with sign-in; with no sign-in it is refused as unattributable |

The console serves two streaming RPCs, `AskService/Ask` and `VoiceService/Transcribe`. Any other stream is refused: `the console serves no streaming RPCs except AskService/Ask and VoiceService/Transcribe`.

## Intelligence HTTP routes

These routes return JSON. The GET reports answer **200 even when they could not read their source**, and say so in the body (`source: "unavailable"`, `complete: false`, and an `unmeasured[]` list).

| Route | Method | Auth | What it is |
|---|---|---|---|
| `/api/swarm` | GET | session | Agent swarm: fleet health, roster, run and latency rollup |
| `/api/swarm/run-reports` | POST, GET | app token and app claim (POST), session (GET) | An application's agent run, one run per record |
| `/api/swarm/coverage` | GET | session | Per application: whether it reports runs since a time, or counters only |
| `/api/swarm/personas` | GET | session | Application by persona: runs, verdicts, policy breaches, waiting |
| `/api/domains` | GET | session | Data domains clustered from the connection registry |
| `/api/governance` | GET | session | Estate governance: ownership, credential storage, namespace posture |
| `/api/data-lineage` | GET | session | Declared topology and observed flows |
| `/api/data-lineage/edges` | POST | bearer, the ingest credential | Applications' observed-lineage ingest |
| `/api/compliance` | GET | session | Per-control findings. Never a score, never a framework mapping |
| `/api/maturity` | GET | session | Five measured dimensions, plus a composite only when all five are measured |
| `/api/intelligence/crisp-dm` | GET | session | The CRISP-DM lifecycle per initiative, each phase read from evidence the console already stores |
| `/api/intelligence/dama` | GET | session | The eleven DAMA-DMBOK knowledge areas mapped to platform capabilities, with coverage computed from live stores |
| `/api/governance-runs` | GET `[?repo=]` | session | Run history for the governance-family agents |
| `/api/data-governance-findings` | GET, POST | session (GET), App token through `authorizeReporter` (POST) | The datagov findings |
| `/api/data-governance-estate` | GET | agent report token | The datagov agent's read door: structure and counts only |
| `/api/lineage` | GET `[?sha=]` | session | Deploy lineage per image |
| `/api/playbook-runs/step-report` | POST | App token (`authorizeReporter`) | A dispatched agent reports its step of a goal plan |
| `/api/playbook-runs/approval` | POST | session | A person decides a goal plan's approval step |

Token-door errors:

| Condition | Response |
|---|---|
| Wrong ingest token | 403: `bad ingest token` |
| App-token door with no bearer | 401: `missing bearer token` |
