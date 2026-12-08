---
type: Quickstart
title: "Databricks"
description: "Connect FACE to a Databricks workspace with Unity Catalog: settings, the personal access token, what FACE reads, and the Quillmere reefer-telemetry test dataset (grade B)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/databases/databricks/"
---

# Databricks

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade B** · dataset: SQL (DDL and rows in the engine's dialect) · type `databricks`

## What it is

A Databricks workspace with Unity Catalog. In the test estate it holds reefer telemetry: a bronze raw table and a silver readings table in `quillmere.telemetry`.

## Grade

**B.** The download holds the model and its rows. The platform itself needs a vendor account or trial: you need a Databricks workspace and a SQL warehouse.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `databricks` |
| Settings | `host` (the workspace host), `http_path` (the SQL warehouse path), and the optional runner-deploy settings `cluster_policy_id`, `node_type_id`, `spark_version`, `runner_artifact`, `runner_artifact_sha256`, `runner_scope`, `service_principal` |
| Property | `catalog`: limits discovery to one Unity Catalog catalog |
| Credentials | `personal_access_token` |

A bare workspace host is dialled over https; `http://` is refused.

### The test connection

**Quillmere lakehouse (Databricks)**

| Setting | Test value |
| --- | --- |
| `host` | `quillmere-dbc.lakehouse.invalid` |
| `http_path` | `/sql/1.0/warehouses/demo` |

Credentials: `personal_access_token`. In the test estate, every credential is `change-me`; against your own workspace, use a personal access token. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `databricks.zip` and unzip it. It holds `databricks/01_schema.sql`, `databricks/02_data.sql` and `databricks/expected.json`, in the engine's own dialect.
2. Run `01_schema.sql`, then `02_data.sql`, in the SQL editor of a Unity Catalog workspace. `CREATE CATALOG` needs the metastore privilege to create catalogs.
3. Add the connection with the settings above, pointed at your own workspace.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Warehouses & databases**, select **Databricks**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | for example `Quillmere lakehouse (Databricks)` |
   | **Server hostname** | your workspace host |
   | **HTTP path** | the warehouse path, for example `/sql/1.0/warehouses/…`, from the warehouse's connection details |
   | **Catalog** | optional: the catalog to describe |
   | **Personal access token** | your token (entered under credentials) |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

The card also shows the optional runner-deploy fields (cluster policy, node type, Spark version, runner artifact and scope, service principal). Leave them empty to read data.

## What FACE reads

- **Explore** reads Unity Catalog's `system.information_schema`. With no `catalog` property it describes every catalog the token can see; set `catalog` to scope it. It keeps Databricks' own spelling of each type, and it reports no row counts, because `information_schema` holds none. A scope of `hive_metastore` answers with a stated reason rather than a catalogue: Databricks does not list legacy tables there.
- **Queries** are read-only, one statement at a time through the warehouse named by `http_path`.
- A missing token or an empty `http_path` is refused with a message naming it (see [Troubleshooting data sources](/face/admin-guide/data-sources-troubleshooting)).

There is no local engine for the test dataset, so the expected model is what that read returns for it.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `telemetry.bronze_reefer_raw` | table | cold_chain | none | 96 | 3 |
| `telemetry.silver_reefer_readings` | table | cold_chain | `reading_id` | 96 | 8 |

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 3 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| device | `bronze_reefer_raw.device_id`, `silver_reefer_readings.device_id` | **bigquery**, **cctv**, **files**, **gps**, **iot**, **kafka**, **mqtt**, **postgres**, **rfid**, **servicenow** |
| shipment | `silver_reefer_readings.shipment_id` | **bigquery**, **d365**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |
| trailer | `silver_reefer_readings.trailer_id` | **cctv**, **document**, **excel**, **iot**, **kafka**, **mqtt**, **postgres**, **servicenow**, **tms**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-3, temperature excursion**: `databricks/02_data.sql` in `databricks.zip`, look for `'SHP-50004', TIMESTAMP` (temp_c up to 11.40).

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `databricks.zip`: 3 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `databricks/01_schema.sql`
- `databricks/02_data.sql`
- `databricks/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
