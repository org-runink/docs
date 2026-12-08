---
type: API Reference
title: "DataEx API reference"
description: "The console's HTTP routes and in-process gRPC-web services, with the auth class of each. Every route is registered in registerRoutes and served on the same origin as the Flutter console."
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 15
resource: "https://docs.runink.org/tidde/docs/developer-guide/dataex-api/"
---

# DataEx API reference

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Every route below is registered in `registerRoutes` (`grpc/operators/tidde/internal/console/console.go`) and served by the console on the same origin as the Flutter app. The auth class of each was read from its handler. This page covers the platform, agent, connection, runner and trust routes; the knowledge graph, estate, modelling and machine-learning routes are on **Intelligence API**.

**Auth classes**

- **session**: a console session cookie (`requireSession`). Without one the answer is `401 {"error":"unauthorized"}`.
- **admin (list)**: a session plus `adminRefusal` against the named allowlist. The answer is 403 with the refusal sentence. An unset list admits every identity the console admits, except `CONSOLE_SESSION_ADMINS`, where unset means nobody. With no sign-in configured, an admin write is refused outright (`grpc/operators/tidde/internal/console/auth.go`). See [Access and roles](/tidde/admin-guide/access-and-roles). The lists: `CONSOLE_AGENT_ADMINS` (agents, schedules, guardrails, harness), `TIDDE_CONNECTION_ADMINS` (connections, providers, connectors), `TIDDE_RUNNER_ADMINS` (runners), `TIDDE_INTELLIGENCE_ADMINS` (dialling a source, discovery, model stages), `CONSOLE_SESSION_ADMINS` (the audit trail, ending others' sessions).
- **App token**: a bearer GitHub App token carrying the App's rights for the console's org (`authorizeReporter`). A missing bearer is `401 {"error":"missing bearer token"}`.
- **ingest token**: a shared machine secret (`TIDDE_HEALTH_INGEST_TOKEN`). Unset means the door refuses everything.
- **tenant-agent token**, **host-reporter token** (`TIDDE_HOST_REPORTER_TOKEN`): credentials minted for one tenant agent or one managed host.

**Tenancy.** Every route has one class: platform (operators only), instance (the handler checks membership of the instance named), self (the caller's own record) or public. A route nobody classified is platform. A subscriber session gets 403 on platform routes (`grpc/operators/tidde/internal/console/tenancy.go`).

Most report GETs answer **200 even when their source is unreadable**, and say so in the body (`source:"unavailable"`, `complete:false`, `unmeasured[]`). `GET /api/connections` and `GET /api/runners` are the exceptions. Both answer 503 with the report in the body.

## Models, agents, inference

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/models` | GET | session | model cards joined with live tier state, a health verdict, token use |
| `/api/inference` | GET | session | the inference plane as deployed (engine, model, quantization, context, memory, OOM history) plus the persisted benchmark |
| `/api/inference/hosts` | GET | session | host, tiers and model, live |
| `/api/model-readiness` | GET | session | the router's health and the engine health of the general, guard and reranker tiers; never calls an engine |
| `/api/dataex/tasks` | GET | session | the tiers' measured decode rate and the router's queues |
| `/api/agents` | GET | session | the 18-entry agent roster and the inference tiers, including the `inference.router` block |
| `/api/agent-config` | GET | session | app agents' ini settings and bias rules, read from each repo's HEAD |
| `/api/agent-models` | GET | session | each agent's resolved model: setting, router tier, backend, adapter, card, server |
| `/api/swarm` | GET | session | fleet health, roster and run/latency rollup across apps |
| `/api/swarm/run-reports` | GET | session | stored app run reports, newest generation per run |
| `/api/swarm/run-reports` | POST | ingest token plus the app's signed claim | one app run per record; 1 to a batch limit per POST |
| `/api/swarm/coverage`, `/api/swarm/personas` | GET | session | per app: reports or counters since a time; app by persona: runs, verdicts, policy breaches |
| `/api/agent-schedules` | GET | session | each agent's cadence and arming |
| `/api/agent-schedules/{name}` | PUT | admin (`CONSOLE_AGENT_ADMINS`) | arm or disarm an agent, or change its schedule. Send at least one of `enabled`, `dryRun`, `schedule` |
| `/api/agent-health` | POST | ingest token | app agents' rolled-up health |

## Connections and connectors

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/connection-types` | GET | session | the connector catalog: settings and credential keys per type |
| `/api/connections` | GET | session | list registry records |
| `/api/connections` | POST | admin (`TIDDE_CONNECTION_ADMINS`) | create |
| `/api/connections/{id}` | GET | session | one record |
| `/api/connections/{id}` | PUT, DELETE | admin (`TIDDE_CONNECTION_ADMINS`) | update or delete. Omitting `credentials` keeps the stored bundle |
| `/api/connection-manifests` | GET, POST | admin (`TIDDE_CONNECTION_ADMINS`) | the last declarative reconcile (`tidde connection register`); POST adopts a drift |
| `/api/providers` | GET | session | cloud-provider config (GCP, AWS, Azure) and the connectors Runink TIDDE publishes |
| `/api/providers` | POST | admin (`TIDDE_CONNECTION_ADMINS`) | merge by section: an absent or `null` key keeps what is stored |
| `/api/providers/gcp/status` | GET | session | the live GCP fleet link (opt-in) |
| `/api/connectors/status` | GET | session | the cached connector probe. **Never dials** |
| `/api/connectors/status/refresh` | POST | admin (`TIDDE_CONNECTION_ADMINS`) | the one path that dials a published connector |
| `/api/a2a/partners`, `/sync`, `/domains`, `/spawn`, `/approvals/{id}` | GET, POST | admin (`TIDDE_CONNECTION_ADMINS`) | the partner agents (Databricks, Snowflake, Google Cloud) reachable over A2A. Every task needs a person's approval before anything is sent |

A connection response carries a credential reference, never credential material. The JSON connection and runner routes are **deprecated aliases** kept for one release. The pages use the gRPC services below.

## Data-access runners

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/runners` | GET | session | the registry, with per-runner health measured on TIDDE's own connection. **Never dials** |
| `/api/runners` | POST | admin (`TIDDE_RUNNER_ADMINS`) | create a PENDING runner. Returns `{runner, ticket, command}` |
| `/api/runners/{id}` | PATCH | admin (`TIDDE_RUNNER_ADMINS`) | change address, zone or labels |
| `/api/runners/{id}/token` | POST | admin (`TIDDE_RUNNER_ADMINS`) | issue a new ticket for a PENDING runner |
| `/api/runners/{id}/connect` | POST | admin (`TIDDE_RUNNER_ADMINS`) | dial now |
| `/api/runners/{id}/revoke` | POST | admin (`TIDDE_RUNNER_ADMINS`) | revoke. TIDDE never dials the runner again |
| `/api/runner-tokens/{id}` | DELETE | admin (`TIDDE_RUNNER_ADMINS`) | revoke an unused ticket |
| `/api/ci-runners` | GET | session | the CI runner pools: replicas, busy and idle, queue, decisions, recycles |

## Trust

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/access` | GET | session | the allowlists (set?, size, your membership) and instance grants |
| `/api/harness` | GET | session | measures and compliance joined into actionable findings |
| `/api/harness/{id}/act` | POST | admin (`CONSOLE_AGENT_ADMINS`) | run `dispatch_agent`, `file_issue` or `needs_human`. Audited before it acts, and idempotent |
| `/api/harness-proposals` | GET | session | harness-edit proposals |
| `/api/guardrails` | GET | session | autonomy per action class, hard guardrails and `modelGuardrails` |
| `/api/guardrails` | PUT | admin (`CONSOLE_AGENT_ADMINS`) | change an autonomy level |
| `/api/measures` | GET | session | the platform self-assessment |
| `/api/compliance` | GET | session | per-control findings. Never a score, never a framework mapping |
| `/api/security` | GET | session | the mesh CA per namespace, and the model-guardrails rail |
| `/api/audit` | GET | session, and `CONSOLE_SESSION_ADMINS` | newest-first page of the audit chain with filters `actor`, `action`, `outcome`, `since` |
| `/api/audit/{seq}` | GET | session, and `CONSOLE_SESSION_ADMINS` | one record in full |
| `/api/audit/verify` | GET | session | walk the persisted chain and name the first break |
| `/api/audit-runs` | POST, GET | session | run one audit end to end under one deadline; GET `?audit=` returns its latest run |
| `/api/session-admins` | GET, PUT | session; PUT needs a session admin | who may read the audit trail and end others' sessions |
| `/api/sessions/revoke-all` | POST | session; another person's sessions need a session admin | end every session of a subject (default: the caller) |
| `/api/signins` | GET | session | the sign-in log, for the platform admin and session admins |
| `/identity/signin-events` | POST | the app's signing key | an app's signed batch of sign-in events |

## Governance and judgement

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/data-governance-findings` | GET | session | the datagov findings store |
| `/api/data-governance-findings` | POST | App token | the datagov agent's findings in |
| `/api/data-governance-estate` | GET | App token | Resolve descriptions projected to structure and counts, for the datagov agent |
| `/api/judgement` | GET | session | the docket and TIDDE's verdicts |
| `/api/judgement/submissions` | POST | ingest token | findings in from an external platform. Verdicts on the wire are discarded |
| `/api/judgements` | GET | session | the judge agent's runs |
| `/api/judgements` | POST | App token | verdicts in from TIDDE's judge agent. The ingest token is refused by name |
| `/api/hunter-runs` | GET | session | the backlog hunter's runs |
| `/api/hunter-runs`, `/api/hunter-runs/watermarks` | POST, GET | App token | the hunter's run report and per-repo watermarks |

## Agent control and loops

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/agent-definitions` | GET | session | versioned agent definitions |
| `/api/agent-definitions`, `/activate` | POST | agent admin | a new version; activation (four eyes) |
| `/api/agent-definitions/active` | GET | App token | an agent reads its active definition at run start |
| `/api/loops`, `/api/loops/runs`, `/api/loops/handoffs` | GET | session | the loop registry, run log and handoff cards (`?app=pulse` reads PULSE's) |
| `/api/loops/handoffs/resolve`, `/api/loops/controls` | POST | admin controls | resolve a handoff; pause or resume loops |
| `/api/loop-gate/begin`, `/call`, `/act`, `/end`, `/record` | POST | App token | the agents' gate: every model call and action is checked against the loop controls |
| `/api/goals`, `/api/goal-plans`, `/api/devloop` | GET, POST | session; writes agent admin | goals, their plans and developer goals; plans are approved, rejected, run or cancelled by an agent admin |
| `/api/playbook-runs/step-report` | POST | App token | a dispatched agent reports its step |
| `/api/playbook-runs/approval` | POST | session | a person decides a plan step's approval |
| `/api/agent-evals`, `/api/agent-evals/replay` | GET, POST | session; POST App token, replay agent admin | agent evaluations and replay |
| `/api/skills` | GET, POST | session; writes `TIDDE_SKILL_ADMINS` | skills; writes are audited |
| `/api/sim/memory`, `/api/sim/observations`, `/api/sim/cases` | GET, POST | session; POSTs App token | the self-improvement memory: clusters, edits, predicted against observed outcomes |
| `/api/activity`, `/api/needs-you`, `/api/lessons`, `/api/agent-routing` | GET | session | what TIDDE is doing, what waits for a person, lessons from completed runs, measured cost and outcome per agent and tier |
| `/api/release-question`, `/api/release-question/decision` | GET, POST | session; decision agent admin | the release question and its answer |

## Tenant agents

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/tenant-agent/whoami`, `/estate`, `/judgement-docket` | GET | tenant-agent token | which instance the token is for; its bound connections; its own docket |
| `/api/tenant-agent/data-governance-findings`, `/judgements` | POST | tenant-agent token | findings and verdicts into that instance's own store only |
| `/api/instance-agents/data-governance-findings`, `/judgements` | GET | session and a read on that instance | the tenant agents' findings and judgements |
| `/api/instance-agents/runs` | GET | session and a read on that instance | the tenant agent settings and Jobs |
| `/api/instance-agents/settings`, `/run-now` | POST | admin (`CONSOLE_AGENT_ADMINS`) | change one `spec.agents` entry; a Run now press the controller acts on |

## Sessions, disk and hosts

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/session-runs` | POST | App token | `tidde session` run reports |
| `/api/session-commands` | POST, GET | App token | enqueue an instruction for yourself; long-poll claim by `tidde session serve` |
| `/api/session-commands/{id}/result` | POST | App token | the outcome of a claimed instruction |
| `/api/session-queue` | GET, POST | session | the browser's half: view and enqueue, for the caller only |
| `/api/disk-steward` | GET | session | the disk steward's assessment, actions and pause state |
| `/api/disk-steward/hosts` | GET | session | managed hosts outside the cluster |
| `/api/disk-steward/hosts/decide` | POST | admin (`CONSOLE_AGENT_ADMINS`) | approve or refuse a proposed cleaning |
| `/api/disk-steward/hosts/report`, `/actions`, `/results` | POST, GET | host-reporter token | the host reports its disk, pulls approved actions, reports results |

## Cluster and delivery

All of these are GET and session-gated: `/api/dashboard`, `/api/control-planes`, `/api/cluster-nodes`, `/api/namespaces`, `/api/nodes/{name}`, `/api/services`, `/api/routes`, `/api/servers`, `/api/gitops` (desired against running, drift), `/api/lineage` (merged, built, registry, rolled, running per image; `?sha=` answers "did my commit ship"), `/api/runs`, `/api/reviews`, `/api/agent-runs`, `/api/doctor`, `/api/metrics`, `/api/finops`, `/api/training-runs`, `/api/training-config`.

## Billing and account

| Route | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/plans` | GET | public | the subscription catalog |
| `/api/checkout` | POST | session (self) | a quote and, when configured, a Stripe checkout |
| `/api/billing/seats` | GET, POST, DELETE | session (self) | who holds the seats on the caller's subscription |
| `/api/billing/currency` | POST | session, audited admin change | a subscription's country and currency |
| `/api/stripe/webhook`, `/comms/…/status` | POST | public; the provider's signature is the authentication | payment events; carrier delivery status |
| `/api/marketplace/` | | session (self) | marketplace checkout, entitlements and redemption; answers 503 naming the variable when no offerings file is configured |
| `/api/account/delete` | POST | session (self) | delete the caller's own account |

## gRPC-web services behind the pages

These are served **in-process**, on the console's own origin and session, through the console's gRPC-web server. There is no separate port and no CORS. A method missing from the policy table is an audited admin write, so a newly added method is closed until someone classifies it (`grpc/operators/tidde/internal/console/grpcweb.go`).

| Service | Package | Page |
| --- | --- | --- |
| `ConnectionsService`, `RunnersService`, `ListenersService` | `runink.ui.datasources.v1` | Connections, Runners, Listeners |
| `EstateService` | `runink.ui.estate.v1` | Estate (the four actions that dial a source are admin writes) |
| `BillingService` | `runink.ui.billing.v1` | Billing |
| `AccessService` | `runink.ui.access.v1` | Admin |
| `ProfileService`, `ReconcileService`, `VoiceService`, `CommsService` | `runink.ui.profile.v1`, `.reconcile.v1`, `.voice.v1`, `.comms.v1` | Account, Reconcile, voice, sends |
| `AskService` | `runink.core.ask.v1` | Ask |
| `EvidenceService`, `OpsDoctorService` | `runink.core.evidence.v1`, `runink.core.devex.v1` | release evidence, Doctor |

### Runner protocol (`runink/core/runners/v1/runners.proto`)

Here the runner is the gRPC **server** and TIDDE is the client.

| Service | RPC | What |
| --- | --- | --- |
| `RunnerBootstrapService` | `Enroll` (bidi stream) | the runner's first connection to TIDDE |
| `RunnerService` | `Health` | the runner measuring itself. It never touches a source |
| `RunnerService` | `Renew` | certificate renewal |
| `RunnerService` | `InstallCertificate` | hand over the renewed certificate |
| `RunnerService` | `Goodbye` | why TIDDE is dropping the runner. On `REVOKED` the runner stops for good |
| `RunnerService` | `Execute` | declared so the service's shape is settled; `tidde-runner` answers `UNIMPLEMENTED` today |

The Estate service and Ask are documented under **Intelligence API**.
