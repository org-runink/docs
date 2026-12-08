---
type: Architecture
title: "Console migration to Rust"
description: "Which parts of the TIDDE console backend are ported to Rust, how a slice is built and proved, and what still runs as Go until cut-over."
tags: [tidde, console, rust, migration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-order: 20
---

# Console migration to Rust

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The console backend is the Go package `grpc/operators/tidde/internal/console`, a single large Go package with one `Server` struct. The order is to port the whole package to Rust, replacing the Go rather than calling into it, with the Flutter console unchanged: same paths, methods, status codes, JSON, cookies and headers.

## The Rust console

The Rust console is its own binary, `tidde-console` (`rust/crates/tidde-console`), where Go embedded the console in the operator process. It keeps the Go flag names:

| Flag | Default | Meaning |
| --- | --- | --- |
| `--console-bind-address` | `:9090` | the console HTTP listener; empty disables it |
| `--console-grpc-bind-address` | empty | the native gRPC listener |
| `--health-probe-bind-address` | `:8081` | `/readyz` (ready only while the console serves) and `/healthz` |

Binds are IPv6 only. The gRPC listener is bound before the console, so a port that cannot be bound fails the start with the reason (`rust/crates/tidde-console/src/main.rs`). Telemetry export is not ported yet.

Environment and Secret names are unchanged from Go. Settings are read through an `Env` seam with the Go names and fail-closed defaults (`rust/crates/tidde-console-core/src/config.rs`).

### Layout

- `tidde-console-core` holds the foundation, called S00a: configuration, the router and its middleware chain (timer, then gzip for JSON, then the mux), the tenancy hook, the `Ports` traits for every cross-slice need, the console's sealed appfs root and tables, the Flutter static host, and the routes `/healthz`, `/api/metrics` and `/` (`rust/crates/tidde-console-core/src/lib.rs`).
- `tidde-console` holds one module per slice, `src/sNN_name/`. Each exposes `mount(core)` returning its routes. `src/slices.rs` lists them, one line each, and `boot.rs` builds the ports and then mounts the list.
- A route nobody classified in the tenancy table is platform-only, so a new route fails closed.
- Where Go slices called each other through the shared `Server`, Rust slices call a port trait defined in core and implemented by the owning slice.

## Which slices are Rust today

These are the slices mounted by `mount_all` in `rust/crates/tidde-console/src/slices.rs`. S00a is mounted first by the boot code, before that list.

| Slice | What it holds |
| --- | --- |
| S00a | HTTP core, `/healthz`, `/api/metrics`, the Flutter host |
| S00b | sign-in, sessions, session admins, tenancy gate, audit log, GitHub App auth, reCAPTCHA, the sign-in log |
| S01 | the document store, agent roster, goals, skills, model cards, the needs-you queue, the capability catalogue |
| S02 | data-source connections, credential storage, connectors, providers |
| S03 | the cluster read model: namespaces, nodes, services, and the estate service's hooks |
| S04 | `/api/me`, dashboard, control planes, the Overview domain cards, ecosystem status, the release question, instance door, Application Consoles, Activity, the ops doctor |
| S05 | the audit pages, live audit runs, the remote-session queue, account deletion |
| S06 | billing seats, FinOps, usage, agent billing, currency |
| S08 | access and ReBAC, personas, briefs |
| S10 | deploy lineage and data lineage |
| S12 | servers, the disk steward and managed hosts, data domains, promotion-key rotation |
| S13 | the data-runner registry, runner enrolment, the runner CA, `/api/ci-runners` |
| S14a | Forge canvas reads of a project repo: contracts and activity (new in Rust) |
| S14c | Forge intake (reading uploaded architecture documents and proposing mappings): the module is in the crate but is not in the mount list, so the Go console still serves it |
| S26 | text-to-speech and speech-to-text |
| S31 | the native gRPC listener and gRPC-web framing |
| S32 | the Barn page: status, tables, commit log, events, read-only credential (new in Rust) |
| S33 appmeta | application metadata served from Barn to the apps (new in Rust) |
| S33 enrol | River machine enrolment (new in Rust) |
| S14d | the Forge studio API |
| S34 | knowledge, cluster API and agents API routes |
| S35 | the trust and DevEx routes |
| S36 | Swarm knowledge |

## What still runs as Go

Slices not in `mount_all` are still served by the Go console: S07 (entitlements and Play purchases), S09 (evidence and compliance), S11 (data sources and actions), the rest of S14 (the Forge studio service), S15 to S17 (the knowledge graph and ingest), S18 to S25 (agent definitions, swarm, agent loop, runs and loops, planner and playbook, harness simulation, judgement, chat), S27 (reviews), S28 (self-improvement and training), S29 (inference routing) and S30 (ML and measures).

Some routes of a mounted slice are mounted but **withheld**: they answer 503 with a stated reason until the piece they need has a Rust twin. The ones named in code:

- `/api/agents` (S01) and the capability catalogue when its inputs are not wired
- `/api/account/delete` (S05), until every per-person store has a deleter (`rust/crates/tidde-console/src/s05_audit_sessions/mod.rs`)
- `/api/connection-manifests` (S02), which needs a TOML decoder
- `/api/stripe/webhook` (S06), as the shared billing handler has no Rust twin
- `/comms/…/status` (S26) and `/api/stt` for a clip routed to a remote model
- the two estate gRPC services (S03)

A withheld route is not a failure of the Rust console. It marks the exact place where Go still has to serve until cut-over.

The Go source stays in the tree until the end. Because the Go package is one dependency cycle, files cannot be deleted slice by slice; the plan is one final commit that removes the Go console after every slice is merged and the operator no longer embeds it (`docs/migrations/console-rust-slicing-2026-11-29.md`, section 3). Go is frozen meanwhile: a Go bug is fixed by porting that slice, not by patching Go.

## How a slice is proved

A slice is not accepted on a reading of the code. Go handlers are driven once through the real `registerRoutes` mux and recorded as golden cases: a world (cluster objects, appfs tree, environment, fixed clock), a request, and the response. The Rust router replays each case in process and compares status, headers and body bytes, and the state left behind. Negative cases are mandatory: happy path, each refusal class, unauthenticated, wrong tenant and a malformed body, because they prove the route fails closed. Where something cannot be proved by a test, such as a wall-clock deadline, the slice states it and the Rust handler withholds or refuses rather than being more permissive.

Data at rest keeps its format: Rust opens what Go wrote and Go opens what Rust wrote, while both exist.

## Adding a slice

1. Add the module `src/sNN_name/` with `pub fn mount(core: &Core) -> Slice`.
2. Add its `mod` line in `lib.rs` and one `core.mount(...)` line in `slices.rs`, in slice order. These two lines are the only shared edit points.
3. Classify every route in the tenancy table (`s00b_auth_tenancy/table.rs`). Keep route patterns as string literals: the CHK-AUT-02 control gate reads them from source.
4. Update the route-count assertion in the test in `slices.rs`.
5. Ship the golden cases with the slice.
