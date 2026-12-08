---
type: Quickstart
title: "Google BigQuery"
description: "Connect FACE to Google BigQuery: settings, the read-only service account, what FACE reads, and the Quillmere fleet-history test dataset (grade D)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/databases/bigquery/"
---

# Google BigQuery

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade D** · dataset: SQL (DDL and rows in the engine's dialect) · type `bigquery`

## What it is

A Google BigQuery project and dataset. In the test estate it holds fleet history: GPS pings and planned routes in dataset `fleet`.

## Grade

**D.** Dataset and model only. There is no vendor system to stand up for this type: load the SQL into a project you own.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `bigquery` |
| Other spellings that resolve | `bq` |
| Settings | `project_id`, `dataset_id`, `location` (optional: a BigQuery location or Google Cloud region such as `US` or `europe-west1`) |
| Credentials | `service_account_json` |

FACE speaks the BigQuery REST API with the service-account key and a read-only scope. Everything is https.

### The test connection

**Quillmere fleet history (BigQuery)**

| Setting | Test value |
| --- | --- |
| `project_id` | `quillmere-demo` |
| `dataset_id` | `fleet` |

Credentials: `service_account_json`. In the test estate, every credential is `change-me`; against your own project, paste the key of a service account that can read the dataset. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `bigquery.zip` and unzip it. It holds `bigquery/01_schema.sql`, `bigquery/02_data.sql` and `bigquery/expected.json`, in the engine's own dialect.
2. Run `01_schema.sql`, then `02_data.sql`, with `bq query --use_legacy_sql=false` in a project you own. The DDL names the project `quillmere-demo`: replace it with your project id first.
3. Add the connection with the settings above, pointed at your own project and dataset.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Warehouses & databases**, select **BigQuery**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | for example `Quillmere fleet history (BigQuery)` |
   | **Project ID** | your project id |
   | **Dataset ID** | `fleet` |
   | **Service account JSON** | the service account key (entered under credentials) |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

## What FACE reads

- **Test** reads the configured dataset (or, with no `dataset_id`, lists one dataset of the project) with the service account.
- **Explore** reads the catalogue through the REST API's own metadata calls (datasets, tables, table schemas). It runs no query, so it bills nothing. It reads one project, and one dataset when `dataset_id` is set. It reports columns with their modes, descriptions, view definitions, labels and declared primary and foreign keys (BigQuery does not enforce them). A catalogue is capped at 200 datasets and 500 tables.
- **Queries** are read-only: one statement per call, run as a query job. A result stops at 100,000 rows or 256 MiB and says it was truncated. A batch of statements is refused.

The estate gives you the SQL, not an account, so the BigQuery connector has not been run against a live project from it.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `fleet.gps_pings` | table | telematics | `ping_id` | 231 | 8 |
| `fleet.planned_routes` | table | telematics | `shipment_id`, `seq` | 240 | 4 |

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 2 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| device | `gps_pings.device_id` | **cctv**, **databricks**, **files**, **gps**, **iot**, **kafka**, **mqtt**, **postgres**, **rfid**, **servicenow** |
| shipment | `gps_pings.shipment_id`, `planned_routes.shipment_id` | **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-5, gps route deviation**: `bigquery/02_data.sql` in `bigquery.zip`, look for `'PG-000205'` (first off-corridor ping).
- **ANOM-5, gps route deviation**: `bigquery/02_data.sql` in `bigquery.zip`, look for `'SHP-50021'` (the planned corridor).

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `bigquery.zip`: 3 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `bigquery/01_schema.sql`
- `bigquery/02_data.sql`
- `bigquery/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
