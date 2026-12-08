---
type: Guide
title: "Data sources"
description: "How FACE connects to the systems you run: add a connection in Settings > Integrations > Data sources, choose it on Ask or Briefs, and what every connector page covers."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/"
---

# Data sources

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE reads the systems you already run: warehouses and databases, ERPs and SaaS
platforms, files and buckets, event buses, telemetry from readers, gateways and
trucks, and camera feeds. You add each one as a connection in
**Settings › Integrations › Data sources** (the **New connection** button), then
choose it as a source on **Ask** or in a brief on **Briefs**.

Every connection must be encrypted, with a login where the protocol has one. FACE
refuses to save one that is not, and refuses to read a stored one that is not.

This section describes each connector: the settings a connection takes, how
credentials are held, what **Test** checks, and what **Explore** and **Sample** return.
Live connection types (sensors, cameras, field readers) open their live view from the
connection's card on Ask. See [Connections and credentials](/face/admin-guide/data-sources-connections).

## What your instance offers

The **New connection** wizard offers a type only when two things are true: the platform
catalogue lists it, and this build of FACE has a connector for it. A type that is
not offered cannot be created. On a trial, only a few types can be connected: see
**Access and the trial**.

## How to read this section

Every connector page answers the same four questions:

1. **Which type spellings resolve.** FACE lowercases the connection type and strips spaces, underscores and hyphens before looking it up, so `Service Now`, `service-now` and `servicenow` are the same type.
2. **Which settings and credentials it reads.** Settings are ordinary fields on the connection record. Secrets are kept in a sealed credential bundle and are never returned. See [Connections and credentials](/face/admin-guide/data-sources-connections).
3. **What Test does.** Some connectors dial the source. Others can only save the configuration. The response tells you which through `live_check_performed`, and each page says what a successful probe does *not* establish.
4. **What Explore and Sample return.** Explore reads catalogue metadata only. Sample reads a bounded set of real rows, one dataset at a time. See [Explore, sample and profile](/face/admin-guide/data-sources-discovery).

## Connector families

- **Connections and credentials**: where to add and choose connections, the security rules, credentials, what Test means
- **Quickstarts**: how to get a first source connected
- **Explore, sample and profile**: what metadata is read, and which values may leave a source
- **SQL warehouses and databases**: Snowflake, Databricks, PostgreSQL, MySQL
- **Enterprise SaaS and ERP**: SAP, Salesforce, Guidewire, ServiceNow, Google Workspace
- **Files and object storage**: Excel workbooks, files and documents, S3, GCS, Azure Blob, SFTP
- **Streaming: Kafka**: topic catalogue and Schema Registry
- **Event listeners**: changes from your sources that trigger analysis
- **Telemetry: MQTT, RFID, GPS, sensors**: MQTT over TLS, RFID readers, GPS telematics, sensor gateways
- **Logistics systems of record**: OMS, TMS, WMS, YMS, IMS and more over REST
- **CCTV and video**: RTSPS, ONVIF over HTTPS, snapshots, device capture
- **Flipper edge reader**: handheld and WiFi field readings through device agents
- **Web and crawler**: one page as text, and bounded crawls
- **Runners**: where queries run, and keeping data in your network
- **Networking and address policy**: IPv6-first, Happy Eyeballs, refused addresses
- **Troubleshooting**: the errors connectors return, and what to do

## Implementation principles

- **Every connection is encrypted.** TLS with the certificate checked, and a login where the protocol has one. A connection that does not meet this cannot be saved, and a stored one is refused until it is upgraded. See [Security requirements](/face/admin-guide/data-sources-connections#security-requirements) on **Connections and credentials**.
- **Wire protocols are implemented natively.** FACE's Go module carries no third-party Kafka, MQTT, Modbus or RTSP client library; those protocols are written against the wire format.
- **Absence stays absent.** When a source does not state a threshold, a unit or a row count, FACE leaves the value unset rather than filling in a plausible default.
- **Every read is bounded.** Connectors cap their rows, pages, collection windows and body sizes. When a read hits a cap, the result is marked as truncated.
- **A failure is reported as a failure.** When a source cannot be reached, the error says so. FACE never substitutes other rows for a failed source.
- **Observed lineage records structure only.** Every extraction through the connector registry writes a lineage record with column names, counts, durations and a query shape. The record never includes result values or credentials.
