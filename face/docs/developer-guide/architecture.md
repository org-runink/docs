---
type: Architecture
title: "Architecture"
description: "FACE is a Go gRPC backend and a Flutter web cockpit that runs on the Runink platform layer: how a request travels, what each component does, the fetch, extract, reason, recommend pipeline, and where your data goes."
tags: [face, developer, architecture]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 1
resource: "https://docs.runink.org/face/docs/architecture/"
---

# Architecture

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE is a **Go gRPC backend** (being rewritten in Rust, service by service; this guide documents the server as it ships today) and a **Flutter web cockpit** that runs on the Runink
platform layer. The platform layer
supplies the shared services FACE relies on: the TLS edge, the inference plane, the
service mesh's certificate authority, the key that encrypts FACE's data at rest, and the
object store. Each customer gets its own FACE instance.

**The path a request takes** (each FACE instance serves one customer):

- **Browser** (the FACE cockpit) → **Platform TLS edge**, over HTTPS.
- Edge → **Frontend**, which serves the app and proxies its calls.
- Frontend → **Control plane** (the gRPC services), over gRPC-web on the same origin.
- Control plane →
  - **Inference plane** (text · vision · voice), over HTTP;
  - **Sealed storage**, per tenant;
  - a **Managed runner** over mutual TLS → **your data sources**; and
  - a **Self-hosted runner in your network**, which dials out to FACE over TLS with a service-account token (it is not a mesh peer) → **data sources behind your firewall**.

## Components

| Component | What it does |
| --- | --- |
| **Frontend** | Serves the Flutter web app and passes its calls (gRPC-web, sign-in and API paths) to the control plane on the same origin, so the app needs no backend address baked in. |
| **Control plane** | The FACE gRPC backend: runs, briefs, analysis, options, the twins and their decisions, follow-ups, remediation, camera and sensor feeds, and the other services in the **API reference**. |
| **Managed runner** | A FACE process that reads your data sources on the platform. It is the default runner for every connection. Fetches always run on a runner, never on the control plane. |
| **Self-hosted runners** | Runners you run in your own network, so reads happen close to the data. A runner enrols with a single-use setup ticket and dials out to FACE; nothing dials in to it. See [Runners](/face/admin-guide/data-sources-runners). |
| **Inference plane** | Language, vision and voice models behind a standard chat-completions HTTP interface. FACE ships no model server and refuses to start without the plane's address. See [Sovereign models](/face/user-guide/concepts-sovereign-models). |
| **Storage** | FACE's encrypted file tree (sessions, users, connections, schedules, run records) and append-only logs for traces, decisions and data lineage. Every object is sealed under a per-tenant key and bound to its path. See **Encryption**. |

## The pipeline

A question on Ask, or a brief, starts a **run**: fetch → extract → reason → recommend.

1. **Fetch.** A runner reads the connected sources, through allowlisted, read-only queries. More than thirty connection types are supported; see [Data sources](/face/admin-guide/data-sources).
2. **Extract.** The rows are profiled and clustered, and the estate's domains, rules and data health are assessed.
3. **Reason.** Agents work over the extracted context in a reasoning loop, behind guardrails. FACE tests the scenarios your estate suggests.
4. **Recommend.** The twins turn the findings into action cards. A card needs an approval before anything is carried out, and every decision is recorded. See [Agents & oversight](/face/user-guide/concepts-agents-and-oversight).

## Instances and access

Each FACE instance serves one organisation. Only accounts Runink has approved for that
instance can sign in, and each carries one role. See
**Access and the trial**.

## Where your data goes

- **Model calls stay with the inference plane.** Prompts, retrieved records and model outputs go only to the plane the deployment configures, never to an outside AI service. On a trial, or when Runink runs FACE for you, that plane runs on Runink's machines and your data is processed there; when you host FACE, it runs where you do.
- **Outbound calls go only to what you connect.** That means your data sources, plus the web searches, messaging and email channels you configure. FACE calls no paid map or geocoding service.
- **Credentials are separated from configuration.** A connection record has no field that can hold a secret. Credentials go to a sealed credential store and are never returned through the API.
- **At rest, data is encrypted** under a key derived from the key-encryption key the platform provides. FACE refuses to start without it rather than fall back to plaintext.

Details and limits are in **Security & trust**. Where FACE
can run is in **Deployment**.
