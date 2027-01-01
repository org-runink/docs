---
type: Guide
title: "Developer guide"
description: "Start page of the developer guide: what you can build on PULSE (the gRPC API, the CRM and marketing services, agent-to-agent calls, a website form, a website chat, connections) and the rules every client can rely on."
tags: [pulse, developer, developer-guide]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "Developer Guide"
x-runink-order: 5
resource: "https://docs.runink.org/pulse/developer-guide/developer-guide/"
---

# Developer guide

This guide is for developers building on **Runink PULSE: Prescriptive Unified Lead & Social Engine**: its API and its extension points.

- **Calling the API**: grpcurl, bearer tokens, streaming, and A2A.
- **API reference**: Every service, method, message and least role, generated from the protos: `pulse.v1`, and the newer `pulse.crm.v1` CRM and marketing services.
- **gRPC services catalog**: every service and RPC in one list.

## Architecture in one paragraph

A gRPC backend and a Flutter app (Android is the current
release) talk over gRPC on one port. The backend keeps all its data (every table, account, session and media
file) in a sealed store on the platform's object store; there is no database,
and one writer, so one instance. All AI is the platform's own, with no third-party model.
Runink's TIDDE platform deploys and runs the instance. See
**Architecture**.

## What you can build on

| Extension point | What it is | Where |
| --- | --- | --- |
| The gRPC API | Every service the app uses, with each method's least role. Native gRPC, or gRPC-Web from an allowed origin. | **Calling the API**, **API reference** |
| CRM and marketing services | Pipeline and the weekly touch list, inbound triage, channels and deliverability, journeys, autonomy and the kill switch, spend, attribution, experiments and presence, in package `pulse.crm.v1`. A deployment that does not serve a service answers `Unimplemented` or `Unavailable`. Calendar, Spend, Weekly recap, Experiments, Presence, Geo readiness and Viral Hunter are not available on every server: a server that does not serve them yet says so on the screen. On PULSE main the Rust server serves this package. | **CRM services**, **Marketing services** |
| Agent-to-agent (A2A) | Another agent calls PULSE's skills over the platform's agent protocol. | **A2A** |
| Website form endpoint | Your site posts contact-form enquiries straight to Leads. | **Website form**, **HTTP endpoints** |
| Website chat widget | One script tag on your site; a public, origin-pinned site key. | **Website chat** |
| Connections | HubSpot, Google Analytics, Search Console, Google Ads, a website repository and others, each with the customer's own grant. | **Connections** |
| Content skills | Each content type is a skill with its own instructions and checks. Skills ship with PULSE; they are not customer plug-ins yet. | **Studio** |

The data model is the set of messages in the **API reference**
and **Common types**.

## Rules every client can rely on

- **Nothing is sent by itself.** Drafts wait for approval; an outward act needs the administrator's switch, consent and, by default, a person's tap. A voice call says it is an AI.
- **Not measured is never zero.** A figure that could not be read is absent or flagged (`measured = false`), never `0`.
- **The contract is additive only.** New fields and methods are added; existing ones are not changed under you.
