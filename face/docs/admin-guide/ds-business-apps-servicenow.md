---
type: Quickstart
title: "ServiceNow"
description: "Connect FACE to a ServiceNow instance over the Table API: settings, what FACE reads, and the Quillmere IT-service test payloads (grade D)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/business-apps/servicenow/"
---

# ServiceNow

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade D** · dataset: API (the vendor's response payloads) · type `servicenow`

## What it is

A ServiceNow instance read over the Table API. In the test estate it holds operations incidents, such as reefer alarms.

## Grade

**D.** Dataset and model: the payloads and the expected model ship. A ServiceNow personal developer instance can hold these records.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `servicenow` |
| Settings | `instance_url`, `username`, `client_id` |
| Credentials | `password`, `client_secret` |
| Properties (optional) | `tables` (limits Explore to named tables), `allow_internal_network` |

FACE signs in with HTTP Basic, the `username` and `password`. The catalogue also lists `client_id` and `client_secret`, but this connector does not use them. A bare instance name is dialled as https; `http://` is refused.

### The test connection

**Quillmere ITSM**

| Setting | Test value |
| --- | --- |
| `instance_url` | `https://quillmere.service-now.invalid` |
| `username` | `face.integration` |
| `client_id` | `demo-oauth-client` |

Credentials: `password`, `client_secret`. In the test estate, every credential is `change-me`. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `servicenow.zip` and unzip it. It holds Table API responses (`/api/now/table/incident`) and `expected.json`.
2. For a live instance, a ServiceNow personal developer instance can hold these records.
3. Add the connection with the settings above, pointed at your instance.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Business applications**, select **ServiceNow**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | for example `Quillmere ITSM` |
   | **Instance URL** | your instance's https address |
   | **User** | the integration user |
   | **Password** | entered under credentials |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

## What FACE reads

- **Test** calls one Table API endpoint (`syslog`) with the credentials.
- **Explore** reads the catalogue from the Table API: `sys_db_object` for the tables and their parents, `sys_dictionary` for each table's columns, including the columns it inherits from its parent. It describes the first 100 tables unless `tables` names a set. It requests no password-typed column. The Table API returns only what the user's ACLs allow, and FACE cannot see what was withheld.
- **Fetch** reads three built-in Table API endpoints: `syslog`, `sysevent` and `sys_audit`. It does not read the `incident` table of the test estate.
- Internal network addresses are refused unless the connection sets `allow_internal_network=true`.

This connector has not been run against a live ServiceNow instance.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `incident` | table | it_service | `sys_id` | 3 | 10 |

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 4 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| device | `incident.cmdb_ci` | **bigquery**, **cctv**, **databricks**, **files**, **gps**, **iot**, **kafka**, **mqtt**, **postgres**, **rfid** |
| role | `incident.assignment_group` | **sharepoint**, **whs**, **yms** |
| shipment | `incident.u_shipment` | **bigquery**, **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **sharepoint**, **tms**, **whs**, **yms** |
| trailer | `incident.u_trailer` | **cctv**, **databricks**, **document**, **excel**, **iot**, **kafka**, **mqtt**, **postgres**, **tms**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-3, temperature excursion**: `servicenow/api_now_table_incident.json` in `servicenow.zip`, look for `"u_shipment": "SHP-50004"` (reefer high-temperature alarm).

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `servicenow.zip`: 2 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `servicenow/api_now_table_incident.json`
- `servicenow/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
