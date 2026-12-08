---
type: API Reference
title: "HTTP route reference"
description: "Every HTTP route the Runink TIDDE console registers. All routes are served by the TIDDE operator process on the console's own origin. There is no separate API host and no bearer-token API for browsers."
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 15
resource: "https://docs.runink.org/tidde/docs/developer-guide/http-api/"
---

# HTTP route reference

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Every HTTP route the Runink TIDDE console registers (`grpc/operators/tidde/internal/console/console.go`). All routes are served by the TIDDE operator process on the console's own origin. There is no separate API host and no bearer-token API for browsers: the web app authenticates with the session cookie.

The per-category references give the request and response detail and the exact authorisation of each route:

- **DevEx: Cluster**, **Coding sessions**
- **DataEx API reference**
- **Intelligence API reference**
- **TIDDE Studio API reference**

## How routes are authorised

| Class | Rule | Examples |
|---|---|---|
| **Open** | no session needed | `/healthz`, `/api/me`, `/api/plans` |
| **Session read** | a `GET` needs a signed-in session when sign-in is configured (`requireSession`); on an open console it is served | `/api/dashboard`, `/api/namespaces`, `/api/gitops` |
| **Privileged write** | a session **and** the `adminRefusal` predicate against an allowlist env var; audited on success, failure and refusal | `PUT /api/agent-schedules/{name}` (`CONSOLE_AGENT_ADMINS`), `POST /api/connections` (`TIDDE_CONNECTION_ADMINS`) |
| **Machine ingest** | a shared token configured on the console; unset means the door refuses | `POST /api/agent-health` (`TIDDE_HEALTH_INGEST_TOKEN`), `POST /api/judgement/submissions` (`TIDDE_JUDGEMENT_INGEST_TOKEN`) |
| **Agent report** | a GitHub App token carrying the App's rights for the console's org (`authorizeReporter`; a user-to-server token or an installation token) | `POST /api/session-runs`, `POST /api/data-governance-findings`, `POST /api/judgements`, `POST /api/playbook-runs/step-report` |
| **Tenant agent** | a token issued to one instance's tenant agent; it reaches only that instance's own scope | `/api/tenant-agent/*` |

The allowlist variables are `CONSOLE_AGENT_ADMINS`, `TIDDE_CONNECTION_ADMINS`, `CONSOLE_INSTANCE_ADMINS`, `TIDDE_INTELLIGENCE_ADMINS`, `TIDDE_RUNNER_ADMINS` and `TIDDE_SKILL_ADMINS`. An allowlist that is unset means "every identity this console admits". That is not a wildcard, because sign-in itself fails closed. With no sign-in configured, a privileged write is refused: nobody can hold a session, so a write would have no actor to name in the audit trail (`auth.go`). The session-admin list is held in the console's metastore, and a metastore that cannot be read names nobody. `GET /api/access` lists the allowlists. See [Agents › Access](/tidde/user-guide/agents-fleet).

Reads that could not reach their source still answer 200, with `source: "unavailable"` and `complete: false` in the body. See [Status and provenance](/tidde/user-guide/concepts-status-and-provenance).

## Sign-in and sessions

| Route | Methods | Purpose |
|---|---|---|
| `/healthz` | GET | liveness: answers `ok` |
| `/auth/callback` | POST | Google Identity Services credential, with the double-submit `g_csrf_token` |
| `/auth/google` | POST | the Flutter app's Google token exchange (JSON) |
| `/auth/password` | POST | username and password sign-in, when the break-glass password is set |
| `/auth/logout` | any | revokes the server-side session |
| `/api/me` | GET | sign-in state and client config: `authed`, `email`, `platform`, `authRequired`, `passwordAuth`, `googleAuth`, `googleClientId`, `recaptchaSiteKey`, `recaptchaEnterprise`, `voiceTts`, `voiceStt` |
| `/api/sessions/revoke-all` | POST | end every session of a subject |
| `/api/session-admins` | GET, PUT | who may read the audit trail and end other people's sessions |
| `/api/signins` | GET | the sign-in log, for the platform admin and session admins |
| `/identity/signin-events` | POST | an application's signed batch of sign-in events; the application is the signing key's |
| `/api/account/delete` | POST | delete the caller's own account |
| `/api/personas`, `/api/personas/me` | GET, PUT | the persona catalogue, which are enabled and the default; PUT `me` sets the caller's own choice |
| `/api/briefs`, `/api/briefs/{id}` | GET; PATCH, DELETE | the caller's persona briefs and their sends (`?scope=all` for session admins); pause or delete a brief (its owner only) |

## Audit and access

| Route | Methods | Purpose |
|---|---|---|
| `/api/audit` | GET | newest-first page of the audit chain and its verdict |
| `/api/audit/{seq}` | GET | one record in full, with its neighbours' hashes |
| `/api/audit/verify` | GET | walk the persisted chain and name the first break |
| `/api/audit-runs` | POST, GET | run one audit end to end under one deadline; `GET ?audit=` returns its latest run |
| `/api/access` | GET | which allowlists are live, their sizes, and your own membership only |

Reading the audit trail requires a session admin.

## Chat and voice

| Route | Methods | Purpose |
|---|---|---|
| `/chat` | POST | the orchestration chat: one tool call per message; state-changing calls need a one-time `confirm <code>` |
| `/api/tts` | POST | sovereign text-to-speech through `TTSD_URL` |
| `/api/stt` | POST | sovereign speech-to-text through `VOICE_REMOTE_URL` |

## Platform and cluster

| Route | Methods | Purpose |
|---|---|---|
| `/api/dashboard` | GET | tracked workloads and client instances |
| `/api/control-planes` | GET | FACE and PULSE control-plane resources |
| `/api/cluster-nodes` | GET | Kubernetes Nodes and dedicated-taint isolation |
| `/api/namespaces` | GET | per-namespace workloads, pods, events, quotas and a verdict |
| `/api/nodes/{name}` | GET | one node: conditions, capacity, taints, pods by namespace |
| `/api/services` | GET | serving status: ready and desired, and whether a readiness probe backs it |
| `/api/routes` | GET | edge routes traced to Service, endpoints and workload |
| `/api/app-consoles` | GET | one card per tool the viewer may reach |
| `/api/instances/overview` | GET | every instance and control plane the viewer may see, one row each |
| `/api/instances/open` | GET | an instance card's **Open**: a member-only entry ticket to that instance |
| `/api/ci-runners` | GET | the Actions runner pools: replicas, busy or idle, queue, decisions, cancellations, recycles |
| `/api/gitops` | GET | per workload, the desired version from the delivery lineage record against what is running, and the drift |
| `/api/lineage` | GET | per image: merged, agents, built, registry, rolled, running; `?sha=` answers "did my commit ship" |
| `/api/doctor` | GET | the ops doctor CronJob: state, runs, tracking issue |
| `/api/disk-steward` | GET | the disk steward as the console sees it |
| `/api/disk-steward/hosts` | GET | the managed hosts the steward reports on |
| `/api/disk-steward/hosts/decide`, `/hosts/report`, `/hosts/results` | POST | a decision on a managed host, a host's report, and the result of an action |
| `/api/disk-steward/hosts/actions` | GET | the actions for a managed host |
| `/api/metrics` | GET | measured process and workload metrics |
| `/api/devex` | GET | DevEx indicators from the persisted run-outcome series |
| `/api/security` | GET | mesh CA fingerprint and expiry per namespace |
| `/api/overview/domains` | GET | the Overview: one KPI card per domain |
| `/api/ecosystem/status` | GET | the whole ecosystem's status |
| `/api/release-question`, `/api/release-question/decision` | GET; POST | the release question: the pull requests planned for a release, as release notes, and the decision on it |
| `/api/public-cve` | GET | `?id=CVE-…`: the current NVD record for one CVE; a public register, no tenant data |

## Agents and runs

| Route | Methods | Purpose |
|---|---|---|
| `/api/agents` | GET | the agent roster and the inference tiers |
| `/api/agent-config` | GET | the application agents' settings and bias rules, read from each repository's HEAD |
| `/api/agent-models` | GET | each fleet agent's model chain: settings, router tier, backend, adapter, card, server |
| `/api/agent-runs` | GET | PR-triggered agent runs per repository (GitHub Actions) |
| `/api/agent-runs/logs` | GET | one run's unzipped log text |
| `/api/runs` | GET | every agent run across kinds, repositories, CronJobs and application agents |
| `/api/reviews` | GET | running and past reviews, with findings per review type |
| `/api/reviews/{type}/{runId}[/detail]` | GET | one review run's findings; `/detail` adds what the agents posted on GitHub |
| `/api/agent-schedules` | GET | each agent's cadence and arming, and what is genuinely editable |
| `/api/agent-schedules/{name}` | PUT | arm or disarm an agent (privileged) |
| `/api/agent-health` | POST | the applications' rolled-up agent health (machine ingest) |
| `/api/agent-definitions`, `/api/agent-definitions/activate` | GET, POST; POST | versioned agent definitions with one active version, a named owner and rollback |
| `/api/agent-evals`, `/api/agent-evals/replay` | GET, POST | agent evaluation reports and replays |
| `/api/agent-routing` | GET | measured cost and outcome per agent and tier; recommends, never switches |
| `/api/agent-billing/claim`, `/api/agent-billing/usage` | POST | a dispatched agent run's billing claim (the grant is the bearer), and one model call's slot time recorded against it |
| `/api/hunter-runs`, `/api/hunter-runs/watermarks` | GET, POST; GET | the backlog hunter's runs (the POST is its token-authenticated ingest) and its per-repository watermarks |
| `/api/session-runs` | POST | `tidde session` run reports (agent report) |
| `/api/session-commands` | POST, GET | the remote-control queue a workstation pulls from: enqueue for yourself, or long-poll a claim |
| `/api/session-commands/{id}/result` | POST | a claimed command's result |
| `/api/session-queue` | GET, POST | the browser's view of your queue, and its enqueue path (cookie) |
| `/api/governance-runs` | GET | run history of the governance-family agents; `?repo=` filters |
| `/api/needs-you` | GET | the one queue of what waits for a person |
| `/api/activity` | GET | what TIDDE is doing now and did since a time |

## Goals, plans and the developer loop

| Route | Methods | Purpose |
|---|---|---|
| `/api/goals`, `/api/goals/{id}/plan`, `/dismiss` | GET, POST | goals (writes need an agent admin); compile a plan, or dismiss |
| `/api/goal-plans`, `/api/goal-plans/{id}` | GET, POST; GET | plans; `POST /{id}/approve`, `/reject`, `/run`, `/cancel` (agent admin) |
| `/api/devloop`, `/api/devloop/{id}/answer`, `/approve`, `/stop`, `/report` | GET, POST | the developer loop; see [Doctor and developer loop](/tidde/developer-guide/doctor-and-dev-loop) |
| `/api/playbook-runs/step-report` | POST | a dispatched agent reports its step of a goal plan (agent report) |
| `/api/playbook-runs/approval` | POST | a person decides a goal plan's approval step (session) |
| `/api/catalogue` | GET | everything the platform can do: the list a planner chooses from |
| `/api/skills`, `/api/skills/{name}` | GET, POST; PUT, POST | skills; writes are audited and need `TIDDE_SKILL_ADMINS`; `POST /{name}/enable` or `/disable` |
| `/api/lessons` | GET | lessons from completed runs, with no model call |
| `/api/harness-proposals`, `/api/harness-proposals/{id}` | GET, POST | harness proposals (POST by the judge's token or an agent admin); `POST /{id}/approve` or `/reject` is four-eyes; `PUT /policy` |
| `/api/sim/observations`, `/api/sim/memory` | POST; GET | an agent reports observed outcomes into the self-improvement memory (App token); read that memory |
| `/api/conscience/traces`, `/api/conscience/trace` | GET | recent conscience actions (`?limit=`) and one action's events (`?action=`) |

## Loops and the loop gate

| Route | Methods | Purpose |
|---|---|---|
| `/api/loops`, `/api/loops/runs`, `/api/loops/handoffs` | GET (session) | the loops, their runs and handoffs |
| `/api/loops/controls` | PUT | set a loop's controls (a loop admin) |
| `/api/loops/handoffs/resolve` | POST | resolve a handoff |
| `/api/loop-gate/begin`, `/call`, `/act`, `/end`, `/record` | POST | the loop gate the agents call to begin a loop, admit each model call and action, end it, and record it |
| `/api/agent-loops` | GET | one agent's loop scored against the Loop Engineering checklist, read-only |

## Models and inference

| Route | Methods | Purpose |
|---|---|---|
| `/api/inference` | GET | the inference plane as deployed: model, quantisation, context, engine, OOM history |
| `/api/inference/hosts` | GET | each host and the tiers it serves, resolved live from the model router and the engines |
| `/api/models` | GET | model cards joined with live tier state, a health verdict, token use |
| `/api/model-readiness` | GET | whether the models the AI features call (general, guard and reranker tiers) are ready, for the banner over every page: the router's `/health` and the ops doctor's engine health. Never calls or wakes a model |
| `/api/dataex/tasks` | GET | each tier's measured decode rate and the router's per-backend queues, read by Ask TIDDE's `dataex_tasks` lookup |
| `/api/servers` | GET | the cluster nodes and the registered off-cluster servers, with the model tiers each serves |
| `/api/training-runs` | GET | the training runs on each attached training server |
| `/api/training-config` | GET | the fine-tuning configuration, read-only |
| `/api/finops` | GET | allocated compute attributed by initiative and tenant |

## Connections, runners and providers

| Route | Methods | Purpose |
|---|---|---|
| `/api/connections` | GET, POST | list or create tenant data-source connections |
| `/api/connections/{id}` | GET, PUT, DELETE | one connection |
| `/api/connection-types` | GET | the connector catalogue: settings and credential keys per type |
| `/api/connection-manifests` | GET, POST | admin: the last declarative reconcile; POST adopts a drift |
| `/api/runners` | GET, POST | data-access runners: list, or enrol |
| `/api/runners/{id}/token`, `/revoke` | POST | issue a ticket, or revoke the runner |
| `/api/runner-tokens/{id}` | DELETE | revoke an unused ticket |
| `/api/connectors/status` | GET | the cached connector probe; never dials |
| `/api/connectors/status/refresh` | POST | run the connector probe (the one path here that dials; privileged) |
| `/api/providers` | GET, POST | cloud-provider config and the connectors TIDDE publishes |
| `/api/providers/gcp/status` | GET | the live GCP fleet link (opt-in) |
| `/api/github` | GET, POST | the GitHub configuration shown on the account page |
| `/api/a2a/partners` and `/sync`, `/domains`, `/spawn`, `/approvals/{id}` | GET, POST | the agents a tenant already runs at its data partners, over A2A |

The Connections and Runners pages use the shared gRPC-web services. The `/api/connections*`, `/api/runners*` and `/api/runner-tokens/*` routes remain, and `tidde connection register` uses `/api/connections`.

## Knowledge and the knowledge graph

| Route | Methods | Purpose |
|---|---|---|
| `/api/knowledge/search` | GET | `?instance=&q=&k=`: BM25 candidates; with `&mode=grep&pattern=` (optionally `&regex=1`, `&doc=`): grep hits |
| `/api/knowledge/upload` | GET, POST | `?instance=` multipart: store uploaded files' text in an instance's corpus (instance admins) |
| `/api/knowledge/ingest` | GET, POST | store a document connection's text in an instance's corpus (connection admins and instance admins) |
| `/api/knowledge/counts` | GET | documents per tenant the caller may read |
| `/api/knowledge/document` | GET | `?instance=&doc=[&offset=&limit=]`: one document's numbered lines |
| `/api/kgraph/…`, `/api/kgraph/steward-claims` | GET, POST | the knowledge graph: overview, domains, glossary, ontology, metrics and steward claims. See the Studio MCP tool list in [TIDDE Studio API reference](/tidde/developer-guide/studio-api) and **Knowledge graph and entitlements** |

## Trust

| Route | Methods | Purpose |
|---|---|---|
| `/api/harness` | GET | measures and compliance joined into actionable findings |
| `/api/harness/{id}/act` | POST | act on a finding: admin, audit-before-act, idempotent |
| `/api/guardrails` | GET, PUT | autonomy per action class, and the hard guardrails |
| `/api/measures` | GET | the platform self-assessment: judged categories and the measure for each failing one |

## Intelligence

| Route | Methods | Purpose |
|---|---|---|
| `/api/swarm` | GET | agent swarm: fleet health, roster, run and latency rollup across applications |
| `/api/swarm/run-reports` | POST, GET | POST: an application's agent run (app token and app claim, one run per record); GET: session |
| `/api/swarm/coverage` | GET | per application: whether it reports runs since a time, or counters only |
| `/api/swarm/personas` | GET | application by persona: runs, verdicts, policy breaches, waiting |
| `/api/domains` | GET | data domains clustered from the connection registry |
| `/api/governance` | GET | estate governance: ownership, credential storage, namespace posture |
| `/api/data-lineage` | GET | declared topology and observed flows |
| `/api/data-lineage/edges` | POST | the applications' observed-lineage ingest (machine token) |
| `/api/compliance` | GET | per-control findings; never a score and never a framework mapping |
| `/api/maturity` | GET | five measured dimensions, and a composite only when all five are measured |
| `/api/intelligence/crisp-dm` | GET | the CRISP-DM lifecycle per initiative, each phase read from evidence the console already stores |
| `/api/intelligence/dama` | GET | the eleven DAMA-DMBOK knowledge areas mapped to platform capabilities, with coverage computed from live stores |
| `/api/data-governance-findings` | GET, POST | the datagov findings: session read, agent-report write |
| `/api/data-governance-estate` | GET | the datagov agent's read door: structure and counts only (agent report token) |
| `/api/judgement` | GET | submitted findings and TIDDE's verdicts on them |
| `/api/judgement/submissions` | POST | an external platform's findings (ingest credential); any verdict on the wire is discarded |
| `/api/judgements` | GET, POST | the judge agent's verdicts (agent report token for POST) |
| `/api/modelling/proposals`, `/api/modelling/proposals/{id}` | GET, POST | data-modelling proposals; `GET /{id}/ddl`, `POST /{id}/edits`, `POST /{id}/approve` |
| `/api/tenant-agent/whoami`, `/estate`, `/data-governance-findings`, `/judgement-docket`, `/judgements` | GET, POST | the tenant agent's own door (tenant agent token): which instance it serves, its bound connections, and its findings and verdicts, written only into that instance's store |
| `/api/instance-agents/data-governance-findings`, `/api/instance-agents/judgements` | GET | an instance's agent findings and judgements (session, and a read on that instance) |

## TIDDE Studio (Build)

| Route | Methods | Purpose |
|---|---|---|
| `/api/forge-studio` | GET | what the studio can do for the caller: GitHub writes (which fail closed unless the caller is named by the studio write setting), the GitHub App, the planner |
| `/api/forge-delete` | GET, POST | GET: what deleting a studio app removes; POST: delete it after the typed-name confirmation |
| `/api/forge-documents` | GET, POST, DELETE | the studio's documents |
| `/api/forge-mcp` | POST | the studio's tools as MCP JSON-RPC 2.0. See the Studio MCP tool list in [TIDDE Studio API reference](/tidde/developer-guide/studio-api) |

## Billing and marketplace

| Route | Methods | Purpose |
|---|---|---|
| `/api/plans` | GET | the public plan catalogue; `?product=` picks the product (prices are published on runink.org, not here) |
| `/api/checkout` | POST | a quote and, when configured, a Stripe checkout for the signed-in person |
| `/api/billing/seats` | GET, POST, DELETE | who holds the seats on the signed-in purchaser's subscription |
| `/api/billing/currency` | POST | the audited admin change of a subscription's country and currency |
| `/api/stripe/webhook` | POST | Stripe events into the subscription store |
| `/api/marketplace/` | per rail | the marketplace payment rails (`internal/marketplace`) |
| `/comms/…/status` | POST | delivery status for the audit pages' sends; the carrier signature is its authentication |

## gRPC-web on /

The root handler serves, in order: gRPC-web (dispatched by content type, so it needs no route of its own), the Flutter bundle from `CONSOLE_WEB_DIR`, and else the HTML dashboard fallback. The gRPC-web services run in the same process, on the same origin and session, with no CORS: a foreign `Origin` is refused with 403 (`cross-origin gRPC-web is not served by the console`). One message may be up to 16 MiB. They are:

- TIDDE's own: `AskService`, `OpsDoctorService`, `EvidenceService`, and the studio's `ChatService` and project and forge services;
- the shared services TIDDE mounts: `runink.ui.estate.v1.EstateService` and the Reconcile service, the datasources `ConnectionsService`, `RunnersService` and `ListenersService`, and the billing, profile, access, voice and comms services.

The Android app uses native gRPC on a listener of its own (`--console-grpc-bind-address`), through the same server and the same identity rules (`native_grpc.go`).
