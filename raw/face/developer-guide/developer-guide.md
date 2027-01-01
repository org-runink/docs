---
type: Guide
title: "Developer guide"
description: "FACE is gRPC first: what you can build on, the data model in one paragraph, and which services are newer or not served."
tags: [face, developer, developer-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "Developer Guide"
x-runink-order: 5
resource: "https://docs.runink.org/face/developer-guide/developer-guide/"
---

# Developer guide

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE is a gRPC API first. The FACE app uses the same public services described in the
**API reference**, so anything a person does in the app an integration can do too,
under the same roles and the same approval gate. FACE is proprietary: you build **on**
it through the API and its connectors, not by changing its code.

## What you can build on

| Surface | What it is for | Status |
| --- | --- | --- |
| **gRPC API** | Every service and method: connections, fetches, analysis, twins and decisions, compliance, vision, identity. Reachable as gRPC or gRPC-web on the instance's address, with a bearer session. | Available |
| **Connector model** | How a data source is described, tested, explored and read, and what to send to add one. | Available |
| Events and briefs | Event-triggered and scheduled questions over your sources. See [Event listeners](/face/admin-guide/data-sources-event-listeners) and **Briefs**. | Available |
| SDKs, MCP tools, plugins | None published. FACE's diagnostics MCP server is internal to the process and not reachable by customers. | Not yet available |

## The data model in one paragraph

A **connection** describes one source (its type, address and settings) with its
credentials stored apart and never returned. A **run** reads selected connections and
returns an answer, the analysis behind it and the **decisions** the twins drafted. A
decision becomes an **action card** with typed artifacts (an email draft, a claim, an
order) and, where one applies, an **evidence document** built only from cited records.
Approving or rejecting a card is a separate call, checked against the card's approval rule and recorded. The
**Concepts** section defines each term.

## Newer services

These services are served and have their own reference pages: `AskAttachmentService`
(**Ask attachments**), `StoreInterestService` (**Store interest**), `SupplierPortalService`
(**Supplier portal**), `BimService` and `FaceMetadataService` (**Factory model and application metadata**). `ThermalVideoService` is covered under **CCTV, surveillance & documents**.

`LoopService` (a read-only report of FACE's agent loops, for admins) and `LearnedService` are defined
in the protos, but the server registers no handler for them in the current build. See **Defined but
not served** in the API reference.
