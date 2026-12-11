---
type: Guide
title: "Connector model"
description: "Every data source goes through one connector model: describe, test, explore, read. A connector is code in FACE; a connection is your configuration of one."
tags: [face, developer, developer-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "Developer Guide"
x-runink-order: 5
resource: "https://docs.runink.org/face/developer-guide/developer-guide-connector-model/"
---

# Connector model

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Every data source FACE reads goes through one connector model. A connector is code in
FACE; a **connection** is your configuration of one. You add and manage connections
through `ConfigService` (or the app's connection wizard); you do not write connectors.

## What every connector does

| Step | RPC | What happens |
| --- | --- | --- |
| **Describe** | `CreateConnection`, `UpdateConnection` | A connection names its `type` and its typed config message. Secret-valued fields go to the sealed credential store and come back empty on read. |
| **Test** | `TestConnection` | Opens the source with its stored credential, read-only and time-limited, and reads nothing. Read `success` **and** `live_check_performed`: a type with no live probe says so instead of claiming success. |
| **Explore** | `ExploreConnection` | The source describes what it holds (schemas, tables, topics, folders) without FACE being told its data model. A source with no catalogue says it cannot, rather than returning an empty list. |
| **Read** | A fetch (`FetchService`) | A runner reads the selected connections with driver-prepared, bound queries; FACE builds no SQL from model text. Every read is recorded on the data-lineage log, as structure only, never values. |

## Rules every connector keeps

- **Read-only.** No connector writes to a source.
- **Secure transport.** Every connection must use TLS or the source's own secure protocol; FACE offers no plaintext connector. See [Network egress](/face/admin-guide/sec-network-egress).
- **Stated, not inferred.** A field the source did not carry is marked as not stated; an empty read is a failure, never "nothing found".
- **Credentials never come from the server.** A connector reads only its own connection's sealed credentials.

## The catalogue

The supported connection types and their configuration fields are listed in the
**Connections API** and, with a downloadable quickstart dataset for
most of them, in **Data sources**. To ask for a new
connection type, contact Runink.
