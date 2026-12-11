---
type: Guide
title: "Developer guide"
description: "The Developer guide is for building on TIDDE: its APIs, its command-line interface, TIDDE Studio's MCP tools, and the contracts the agents use."
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/developer-guide/developer-guide/"
---

# Developer guide

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The Developer guide is for building on TIDDE: its APIs, its command-line interface, TIDDE Studio's MCP tools, and the contracts the agents use.

- **HTTP route reference**: Every console route and how each class is authorised.
- **DataEx API**: Agents, harness, judgements and runner routes.
- **Intelligence API**: The gRPC-web services: estate and Ask.
- **TIDDE Studio API**: The TIDDE Studio services and capabilities.
- [MCP tools](/tidde/developer-guide/studio-api): The tools TIDDE Studio and the agents call, including the knowledge-graph tools.
- **CLI reference**: The tidde command.
- **Agents in CI**: How the review, fix and audit agents run on a Git host.
- **Doctor and developer loop**: The doctor, the developer loop, the playbook engine, the curator, code review and the merge gate.
- **Inference and serving**: Tiering, placement, adapters and serving runbooks.

## The services

The console serves JSON routes under `/api/*` and gRPC-web services on one origin and one session (`grpc/operators/tidde/internal/console/grpcweb.go`):

| Service | Purpose |
|---|---|
| AskService | grounded Ask TIDDE answers |
| EstateService | data estate sources, explore, map, and declared-versus-observed reconciliation |
| OpsDoctorService | the ops doctor's repair preview and approval |
| EvidenceService | deployment-evidence harness runs and publishing |
| RunnerBootstrapService, RunnerService | registering a data-access runner, and the runner's own service (served by the runner process, `internal/runneragent`) |
| ChatService, ProjectService, IdentityService, ForgeService | TIDDE Studio: chats and projects, identity, studio operations (`internal/forge/studio`) |

TIDDE also serves the shared Runink services the console pages use: access, billing, comms, profile, voice, reconcile, and the data sources services (connections, listeners, runners).

The Android app reaches the same server over native gRPC on a separate listener (`--console-grpc-bind-address`).

## The data model

The tenant API is the `ClientInstance` resource; its fields are on **Architecture**. The console keeps each store (agent health, schedules, runs, lineage, findings, judgements, plans, connections, subscriptions, and more) as a table in its own appfs root, and every write is recorded in a hash-chained audit trail that `GET /api/audit/verify` checks.

## Building on TIDDE

- **Script the console** with the `tidde` CLI or the HTTP routes, using a console session.
- **Register connections from a manifest** with `tidde connection register <manifest>`; see [Integrations](/tidde/admin-guide/integrations).
- **Call TIDDE Studio's MCP tools** over JSON-RPC at `POST /api/forge-mcp`; see the Studio MCP tool list in [TIDDE Studio API reference](/tidde/developer-guide/studio-api).
- **Report to TIDDE from an agent** through the ingest routes in the **DataEx API**: a machine ingest takes a shared ingest credential configured on the console, and an agent report takes a GitHub App token for the console's org.
