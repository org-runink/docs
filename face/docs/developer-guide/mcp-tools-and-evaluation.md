---
type: Reference
title: "MCP Integration, Tools & Evaluation"
description: "FACE's loopback-only diagnostics and MCP server and its tools, the analysis engines behind FACE's answers, the connector families FACE reads, and the fact that no answer-quality evaluation harness exists."
okf_version: "0.3"
updated: "2026-12-06"
tags: [face, mcp, tools, evaluation, development]
x-runink-product: face
x-runink-guide: developer-guide
x-runink-order: 4
---

# MCP Integration, Tools & Evaluation

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

## MCP Integration

FACE runs the platform's diagnostics and **Model Context Protocol (MCP)** server from the shared
`mesh/mcp` library (`mcp.StartDiagnosticsServer`, called from `grpc/cmd/serve.go`). It serves
health, metrics, pprof and MCP over HTTP. It is a diagnostic surface for whoever operates the
process. It is not part of the customer integration surface: customers build on the gRPC API (see
the **API reference**).

### Where it listens

- **Loopback only**: it binds `127.0.0.1`, never another interface, and no Service publishes it. Reach it from the same pod or host.
- **Port**: the app port plus 2822 when `runink serve` is given a port (`--port 7100` gives `9922`). With an auto-assigned app port (`0`) the diagnostics port is auto-assigned too, and the startup log names it (`Diagnostics & MCP Server listening on …`).
- **Endpoints**: `/mcp/sse` (the SSE stream), `/mcp/message` (messages for an SSE session) and `/mcp/rpc` (sessionless request and response).

### Connecting a client

Point any MCP client that speaks SSE at `http://127.0.0.1:<port>/mcp/sse`. A client that only
speaks `stdio` needs a bridge from SSE to `stdio`.

### Tools

| Tool | From | What it returns |
|---|---|---|
| `check_health` | `mesh/mcp` | Liveness and Go runtime figures (uptime, goroutines, heap, actor count) of this process. |
| `system_info` | `mesh/mcp` | Node system and process information. |
| `get_metrics_summary` | `mesh/mcp` | A summary of this process's Prometheus counters. |
| `analyze_telemetry` | `mesh/mcp` | This process's Prometheus metrics sorted into buckets (connectors, raft and pipeline orchestration, AI pipelines, the actor system, gRPC). It reads this process's registry only and scrapes no remote target. |
| `ebpf_telemetry` | `mesh/mcp` | System state from a data file the host provides. The library attaches no eBPF probes of its own; with no file it reports that the telemetry is unavailable. |
| `actor_list` | `mesh/mcp` | The actors registered in this process's in-process actor system. |
| `evaluate_policy` | `mesh/mcp` | Evaluates the ABAC and ReBAC policies for a subject and a resource. |
| `InspectNodeState` | `mesh/mcp` | Not implemented on this host: no graph source is wired in, so every call refuses. |
| `shadow_search` | FACE (`grpc/cmd/search_tools.go`) | Web research through a headless browser: searches, extracts readable content from the top results and ranks it by relevance to the query. |

## Analysis engines

### Direct Corpus Interaction search

- **Engine**: a BM25 shortlist (the `store/comet` `BM25SearchIndex`), then sandboxed grep over plain-text passages (`grpc/internal/ai/knowledge_text.go`). No embeddings, no vector index.
- **Use**: finds the tenant's own passages that share words with the question.

### Time series and clustering

- **Engine**: the shared `ml` library: HDBSCAN (`ml/knowledge`), Prophet decomposition (`ml/prophet`), XGBoost re-ranking (`ml/xgboost`), and the online detectors (`ml/stream`) that score live sensor readings.
- **Use**: finds data domains, trends, seasonality and anomalies in the sources before any model call.

### TOON inference

- **Engine**: the platform's inference plane, with a compact structured-text encoder on the app side.
- **Use**: every exchange between the model and the backend is Token-Oriented Object Notation; schema-constrained JSON is not used.

## Data source connectors

Connection types resolve through `connectorForType` in `grpc/internal/extractors/connector.go`.
Google Workspace and the web are read by the fetch itself (`grpc/cmd/fetch_server.go`). The
user-facing pages are the **Data sources** section of the Admin Guide.

### Databases and warehouses

- **PostgreSQL**, **MySQL**, **Snowflake**, **Databricks**: read-only SQL through `ValidateSQL`, with discovery and bounded samples.
- **BigQuery**: REST API with a service-account key: a live ping (`datasets.get`), discovery of the project's datasets, tables, schemas, views and declared keys (metadata calls, no query), samples via `tabledata.list`, and read-only queries with job polling and paging (capped at 100,000 rows). Its tests have not contacted a real BigQuery project.

### Enterprise systems

- **Salesforce**, **ServiceNow**, **SAP**, **Dynamics 365**, **Guidewire**, **SharePoint**, **Shopify** (a store's orders, read-only through the GraphQL Admin API).
- **Logistics systems** (OMS, WMS, WHS, YMS, TMS, IMS, FMS, demand planning, route planning): one connector over a declared API description (`logistics_api_connector.go`, `logistics_openapi.go`).
- **Google Workspace** (Gmail, Drive), with `GOOGLE_CREDENTIALS_JSON` or the credentials saved in the integration config.

### Files and object storage

- **Excel** files; **object storage** (S3, GCS, Azure Blob) for one object read as a table, Parquet included; **files** (many documents under a bucket or folder and prefix, from S3-compatible storage, GCS, a SharePoint site library or an SFTP server with a required host-key pin; Azure and a path on the runner are refused at test time); **BIM and CAD site plans**.
- **Documents** attached on **Ask**: photos (JPEG, PNG, TIFF, WebP), PDF (text layer and scanned pages), DOCX, PPTX, XLSX and plain text. Photos and scanned pages are read by the OCR tier. See **Ask attachments**.

### Streams, sensors and field devices

- **Kafka** (also Redpanda), over TLS or SASL_SSL; plaintext is not offered.
- **MQTT**, **RFID**, **GPS and telematics**, **sensor gateways**.
- **Field devices**: `flipper` (wizard card "Runink Edge") and `pineapple` (wizard card "Traffic sniffer"), both pure HTTP relays to an agent beside the hardware. The pineapple connector reports WiFi presence and never reads traffic.

### Video

- **Cameras** (CCTV, RTSP, ONVIF): a native RTSP DESCRIBE, SDP and H.264 SPS walk and a native ONVIF SOAP client (`internal/extractors/rtsp_*.go`, `onvif_*.go`), with frames graded on the sovereign vision tier (`internal/extractors/cctv`). Item recognition runs on the tenant's managed runner; the control plane links no computer-vision library.

### Web

- Web pages and public search through FACE's own crawler (`crawler/metasearch`), subject to the tenant's external-search policy.

Connectors must be secure: the app and the server refuse insecure transport, and no plaintext
connector is offered. See [Connector security](/face/developer-guide/api-connections#connector-security) in the Configuration, connections and runners
reference.

## Evaluation and benchmarks

FACE has **no evaluation harness** that measures answer quality. The `EvaluationMetrics` message
(`grpc/api/proto/semantics/v1/face.proto`) carries sixteen answer-quality fields:

- **Answer**: relevance, completeness, accuracy, clarity, consistency, correctness.
- **Context**: precision, relevancy, recall, correctness, and contextual faithfulness, relevance, completeness, accuracy, clarity, consistency.

Nothing measures them today. When no evaluation ran, `unmeasured_reason` names why, and every
score is 0 because nothing measured it, not because the answer measured badly. A fetch always
sets it. Show such scores as **not measured**, never as percentages. Where an agent reports these
figures about its own answer (see [Twins, simulation & claims](/face/developer-guide/api-twins), *EvaluationMetrics*), they are
the agent's self-report, not a measurement.

## Development setup

How to build and run FACE locally, including the variables the backend refuses to start without,
is on **Local Development Setup**.
