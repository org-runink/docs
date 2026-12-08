---
type: Quickstart
title: "MySQL"
description: "Connect FACE to a MySQL database: settings, the TLS requirement, what FACE reads, and the Quillmere freight-billing test database (grade A)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/databases/mysql/"
---

# MySQL

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade A** · dataset: SQL (DDL and rows in the engine's dialect) · type `mysql`

## What it is

A MySQL database. In the test estate it is the freight-billing system, database `freight`: the carriers (road, and the rail, air and lake carriers of the multi-leg shipments) with their transport mode, their rate contracts, the freight invoices, and each carrier's depots at real city centroids (U.S. Census Bureau 2024 Gazetteer).

## Grade

**A.** Open source. It stands up locally from the download, with the model and its rows, end to end. MySQL 8.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `mysql` |
| Settings | `host`, `port`, `database`, `username`, and `ssl_mode` (the connection stores it as a property) |
| Credentials | `password` |

FACE refuses to save a MySQL connection whose `ssl_mode` is unset, `disable`, `allow` or `prefer`, or that has no username or no password. Use `require`, `verify-ca` or `verify-full`. The Console offers `require` by default.

### The test connection

**Quillmere freight billing (MySQL)**

| Setting | Test value |
| --- | --- |
| `host` | `mysql.quillmere.invalid` |
| `port` | `3306` |
| `database` | `freight` |
| `username` | `face_reader` |
| `ssl_mode` (property) | `require` |

Credentials: `password`. In the test estate, every credential is `change-me`. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `mysql.zip` and unzip it. It holds `mysql/01_schema.sql`, `mysql/02_data.sql` and `mysql/expected.json`.
2. Start a scratch MySQL 8, for example `docker run --rm -e MYSQL_ROOT_PASSWORD=change-me -p 3306:3306 mysql:8`. MySQL 8 makes a self-signed certificate at first start and accepts TLS, which `ssl_mode` `require` needs.
3. Load the schema and the rows, in that order. The schema file creates the `freight` database:

   ```
   mysql -h 127.0.0.1 -u root -p < mysql/01_schema.sql
   mysql -h 127.0.0.1 -u root -p < mysql/02_data.sql
   mysql -h 127.0.0.1 -u root -p -e "CREATE USER 'face_reader'@'%' IDENTIFIED BY 'change-me'; GRANT SELECT ON freight.* TO 'face_reader'@'%'"
   ```

4. Add the connection with the settings above, as **Create it in the Console** shows. Replace `mysql.quillmere.invalid` with the address of your scratch engine.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Warehouses & databases**, select **MySQL**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | a name you will recognise, for example `Quillmere freight billing (MySQL)`; the **Id** follows it |
   | **Environment** | where this source lives, for example `dev` or `staging` |
   | **Host / endpoint** | your engine's address |
   | **Port** | `3306` |
   | **Database name** | `freight` |
   | **User** | `face_reader` |
   | **Ssl mode** | `require` |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

## What FACE reads

- **Test** opens a connection and closes it. No query runs.
- **Explore** reads the catalogue: `information_schema`, with the declared primary and foreign keys. An automated test loads this dataset into an empty engine, runs FACE's discovery and compares the result with the expected model (that test runs only when a scratch engine is named for it).
- **Queries** are read-only. FACE refuses a statement that is not a read, and sends one statement at a time (multi-statement mode is off).


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `freight.carriers` | table | carriers | `carrier_id` | 7 | 5 |
| `freight.rate_contracts` | table | freight_audit | `contract_id` | 7 | 8 |
| `freight.freight_invoices` | table | freight_audit | `invoice_id` | 24 | 8 |
| `freight.carrier_depots` | table | carriers | `depot_id` | 14 | 8 |

Declared foreign keys:

- `freight.rate_contracts` (carrier_id) references `freight.carriers` (carrier_id)
- `freight.freight_invoices` (carrier_id) references `freight.carriers` (carrier_id)
- `freight.carrier_depots` (carrier_id) references `freight.carriers` (carrier_id)

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 4 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| carrier | `carriers.carrier_id`, `rate_contracts.carrier_id`, `freight_invoices.carrier_id`, `carrier_depots.carrier_id` | **d365**, **document**, **files**, **guidewire**, **kafka**, **objectstore**, **postgres**, **redshift**, **sharepoint**, **tms**, **webpage**, **yms** |
| invoice | `freight_invoices.invoice_id` | **d365**, **files**, **kafka**, **objectstore**, **redshift** |
| sap_vendor | `carriers.sap_vendor` | only here |
| shipment | `freight_invoices.shipment_id` | **bigquery**, **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-1, overcharged freight invoice**: `mysql/02_data.sql` in `mysql.zip`, look for `'INV-90003'` (billed_rate_per_mile 3.84).
- **ANOM-1, overcharged freight invoice**: `mysql/02_data.sql` in `mysql.zip`, look for `'RC-CAR-01-2026'` (contracted rate_per_mile 3.25).
- **ANOM-2, claim near filing deadline**: `mysql/02_data.sql` in `mysql.zip`, look for `'RC-CAR-01-2026'` (claim_window_days 60).

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `mysql.zip`: 3 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `mysql/01_schema.sql`
- `mysql/02_data.sql`
- `mysql/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
