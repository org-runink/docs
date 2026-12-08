---
type: Quickstart
title: "See all connectors at once"
description: "A walkthrough of the Quillmere Freight Lines test estate: one invented company written out in every connection type's own shape, with six planted anomalies that only show up when several sources are read together."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/all-connectors/"
---

# See all connectors at once

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

The test estate is one invented company, **Quillmere Freight Lines** (`quillmere.invalid`), written out in the native shape of each connection type. A shipment in PostgreSQL is the same shipment in the Kafka events, the GPS track, the SAP delivery, the Salesforce case, the claim PDF, the dock-camera frame and the RFID read. Six anomalies are planted across the sources, and each one can only be seen by reading more than one of them.

It is generated from a fixed seed, so every download is reproducible. It is not product data: FACE reads none of it at runtime, and nothing in it is a real company, person or address.

## The universe

As of `2026-09-30`, at seed `20261005`. People appear only as roles. Every host ends in `.invalid`, every address is in a documentation range, and the only credential value is `change-me`. IDs are the same strings in every source that carries the entity.

| Entity | Count | Example | Sources that carry it |
| --- | --- | --- | --- |
| asn | 3351 | `ASN-70001` | **logisticsapi**, **postgres**, **whs** |
| carrier | 7 | `CAR-01` | **d365**, **document**, **files**, **guidewire**, **kafka**, **mysql**, **objectstore**, **postgres**, **redshift**, **sharepoint**, **tms**, **webpage**, **yms** |
| claim | 239 | `CLM-2026-0101` | **files**, **guidewire**, **postgres**, **salesforce**, **sharepoint** |
| customer | 7 | `CUST-0001` | **files**, **kafka**, **oms**, **postgres**, **redshift**, **salesforce**, **sap**, **snowflake** |
| customer_po | 4763 | `PO-0002-4103` | **files**, **kafka**, **oms**, **postgres**, **snowflake** |
| device | 42 | `GPS-101` | **bigquery**, **cctv**, **databricks**, **files**, **gps**, **iot**, **kafka**, **mqtt**, **postgres**, **rfid**, **servicenow** |
| dock | 9 | `DOCK-NORTH-01` | **cctv**, **excel**, **files**, **flipper**, **kafka**, **logisticsapi**, **pineapple**, **postgres**, **sensorgateway**, **whs**, **yms** |
| epc | 47 | `303400000051AE0000000001` | **logisticsapi**, **rfid** |
| invoice | 24 | `INV-90001` | **d365**, **files**, **kafka**, **mysql**, **objectstore**, **redshift** |
| load | 24 | `LD-610001` | **tms** |
| order | 4764 | `SO-30001` | **document**, **files**, **kafka**, **oms**, **postgres**, **sap**, **shopify**, **snowflake** |
| role | 6 | `ROLE-DISPATCH` | **servicenow**, **sharepoint**, **whs**, **yms** |
| sap_delivery | 24 | `80000101` | **sap** |
| sap_vendor | 7 | `0000200100` | **mysql** |
| shipment | 3351 | `SHP-50001` | **bigquery**, **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |
| sku | 38 | `SKU-10001` | **ims**, **inventory**, **logisticsapi**, **objectstore**, **oms**, **postgres**, **sap**, **shopify**, **snowflake** |
| trailer | 10 | `TRL-101` | **cctv**, **databricks**, **document**, **excel**, **iot**, **kafka**, **mqtt**, **postgres**, **servicenow**, **tms**, **yms** |
| warehouse | 4 | `WH-NORTH` | **bimcad**, **inventory**, **oms**, **postgres**, **redshift**, **tms**, **webpage**, **whs**, **yms** |
| yard | 4 | `YARD-NORTH` | **postgres**, **yms** |

`universe.json` in the downloads has every entity, every link between sources and every anomaly with its evidence.

## What FACE can read, and what it cannot

Not every dataset in the estate is a source FACE reads. Be clear about which is which before you start:

- **FACE reads a catalogue** for PostgreSQL and MySQL (their `information_schema` with declared keys), and, against a real system, for Kafka, Snowflake, Databricks, BigQuery, Salesforce, ServiceNow, Dynamics 365, SAP, Guidewire and cameras. See each connector's page.
- **FACE reads no catalogue** for MQTT, RFID, GPS, sensor gateways, the logistics REST systems and web pages. It collects for a window or reads a payload and infers the shape.
- **FACE does not offer Redshift or GitHub.** The estate carries a dataset for each, but the add-connection screen lists only the types FACE has a connector for, so neither can be connected. Treat those two datasets as reference material.
- **Only PostgreSQL and MySQL are checked against the expected model by an automated test.** For every other type, the expected model is the shape the source holds, not proof that FACE finds it.

## The walkthrough

Connect the sources in this order. Each step adds a kind of source.

1. **Two databases.** Load **postgres** and **mysql** into scratch engines and add both connections. **Explore** returns their tables, columns, types, primary keys and declared foreign keys: the operational system (customers, orders, shipments) and freight billing (carriers, rate contracts, invoices).
2. **The event bus and the telemetry.** Stand up **kafka** (or the replay recording) and replay the recordings for **mqtt**, **iot**, **gps**, **rfid**, **sensorgateway** and **cctv**. Kafka shows its topic list and, with a Schema Registry, each topic's value schema. The telemetry sources have no catalogue: FACE collects for a window and infers each feed's shape, and the reader `location`, the GPS `asset_ids` and the gateway `channels` settings tie readings to docks and trailers.
3. **The business apps and the systems of record.** Add **salesforce**, **sap**, **guidewire**, **servicenow**, **d365** and **sharepoint**, then the logistics systems: **oms**, **tms**, **whs**, **yms**, **ims**, **inventory** and **logisticsapi**. These need the vendor system or an API that answers in its shape; the estate supplies the payloads. Each connector's page says what FACE reads.
4. **The files.** The **files** dataset lays out the estate's documents by the store each would live in: claim and invoice PDFs, dock photos, dock video, a carrier rate sheet and an orders export. **excel**, **document** and **objectstore** hold three more small datasets.
5. **The cloud warehouses.** **snowflake**, **databricks** and **bigquery** need a cloud account. Load the SQL into an account you own.
6. **Walk the six anomalies.** Each one names the sources that hold its evidence, the file, and the literal string to look for, so every claim made on screen can be checked against the data.

## The six planted anomalies

Each anomaly is the only one of its kind in the universe. Files inside a zip are named by their path in that zip.

### 1. An overcharged freight invoice (ANOM-1)

INV-90003 for SHP-50003 bills 3.84/mile against a contracted 3.25/mile (+15.8% on the total).

| Source | File | Look for |
| --- | --- | --- |
| **mysql** | `mysql/02_data.sql` in `mysql.zip` | `'INV-90003'` (billed_rate_per_mile 3.84) |
| **mysql** | `mysql/02_data.sql` in `mysql.zip` | `'RC-CAR-01-2026'` (contracted rate_per_mile 3.25) |
| **files** | `files/s3/quillmere-claims/invoices/INV-90003.pdf` in `files.zip` | `Rate per mile: USD 3.84` |
| **files** | `files/sftp/outbound/carrier_rates_2026.tsv` in `files.zip` | `CAR-01 ZQAL 3.25` (the carrier's own rate sheet) |
| **d365** | `d365/data_VendorInvoiceHeaders.json` in `d365.zip` | `"InvoiceAmount": 771.00` (approved for payment at the billed amount) |
| **kafka** | `streams/kafka/records.jsonl` | `"rate_per_mile":3.84,"contracted_rate_per_mile":3.25,"variance_pct":18.20` (the ksqlDB stream INVOICE_RATE_VARIANCE: a billed rate more than 5% over contract) |

### 2. A claim near its filing deadline (ANOM-2)

CLM-2026-0101 (damage on SHP-50009) is still a draft; CAR-01's 60-day filing window closes 2026-10-05, 5 days after as_of.

| Source | File | Look for |
| --- | --- | --- |
| **guidewire** | `guidewire/claim_v1_claims.json` in `guidewire.zip` | `"carrierFilingDeadline_Ext": "2026-10-05"` (state draft, filedWithCarrier_Ext false) |
| **sharepoint** | `sharepoint/graph_sites_ops_lists_claims-tracker_items.json` in `sharepoint.zip` | `"Title": "CLM-2026-0101"` |
| **files** | `files/s3/quillmere-claims/claims/CLM-2026-0101.pdf` in `files.zip` | `Filed with carrier: NO - draft` |
| **mysql** | `mysql/02_data.sql` in `mysql.zip` | `'RC-CAR-01-2026'` (claim_window_days 60) |
| **salesforce** | `salesforce/query_Case.json` in `salesforce.zip` | `"Claim_Number__c": "CLM-2026-0101"` (escalated case) |

### 3. A reefer temperature excursion (ANOM-3)

SHP-50004 on reefer TRL-102 peaked at 11.4 C against an 8.0 C ceiling, after a mid-transit door opening; stock quarantined and a spoilage claim followed.

| Source | File | Look for |
| --- | --- | --- |
| **databricks** | `databricks/02_data.sql` in `databricks.zip` | `'SHP-50004', TIMESTAMP` (temp_c up to 11.40) |
| **mqtt** | `streams/mqtt/messages.jsonl` | `"temp_c":11.40` |
| **kafka** | `streams/kafka/records.jsonl` | `"shipment_id":"SHP-50004"` |
| **kafka** | `streams/kafka/records.jsonl` | `"shipment_id":"SHP-50004","trailer_id":"TRL-102","breach_count":4,"peak_celsius":11.40` (the ksqlDB table REEFER_EXCURSIONS: its only shipment) |
| **servicenow** | `servicenow/api_now_table_incident.json` in `servicenow.zip` | `"u_shipment": "SHP-50004"` (reefer high-temperature alarm) |
| **iot** | `streams/iot/messages.jsonl` | `"device_id":"TAG-102"` (door_open mid-transit) |
| **inventory** | `inventory/api_stock-levels.json` in `inventory.zip` | `"quarantined": ` (quarantine at WH-NORTH) |

### 4. A duplicate customer PO (ANOM-4)

customer PO PO-0004-4194 was accepted twice, as SO-30014 and SO-30015, with identical lines; both shipped.

| Source | File | Look for |
| --- | --- | --- |
| **postgres** | `postgres/02_data_01.sql` in `postgres.zip` | `'PO-0004-4194'` (two order rows) |
| **oms** | `oms/v1_orders.json` in `oms.zip` | `"customer_po": "PO-0004-4194"` |
| **kafka** | `streams/kafka/records.jsonl` | `"customer_po":"PO-0004-4194"` |
| **kafka** | `streams/kafka/records.jsonl` | `"customer_po":"PO-0004-4194","order_count":2` (the ksqlDB table ORDER_PO_DUPLICATES: its only row) |
| **github** | `github/repos_quillmere_edi-integrations_issues.json` in `github.zip` | `PO-0004-4194` (the EDI team's own bug report) |

### 5. A GPS route deviation (ANOM-5)

SHP-50021 (trailer TRL-106) ran up to 34.7 km off its planned corridor for three consecutive pings.

| Source | File | Look for |
| --- | --- | --- |
| **bigquery** | `bigquery/02_data.sql` in `bigquery.zip` | `'PG-000205'` (first off-corridor ping) |
| **bigquery** | `bigquery/02_data.sql` in `bigquery.zip` | `'SHP-50021'` (the planned corridor) |
| **gps** | `streams/gps/nmea/GPS-106.nmea` | `$GPRMC,153906.00,A,4016.6116,N,08951.0708,W,51.6,95.0,110926,,,A*4E` (the off-corridor fix as the unit sent it) |
| **tms** | `tms/api_loads.json` in `tms.zip` | `"shipment_ref": "SHP-50021"` (planned route polyline) |

### 6. An RFID read with no matching ASN (ANOM-6)

EPC 303400000051AEFF00000999 was read at DOCK-EAST-03 by RDR-EAST-03 and appears on no ASN; the dock camera has a frame of the moment and no shipment to attach it to.

| Source | File | Look for |
| --- | --- | --- |
| **rfid** | `streams/rfid/tag_reports.jsonl` | `303400000051AEFF00000999` |
| **logisticsapi** | `logisticsapi/api_asns.json` in `logisticsapi.zip` | `303400000051AEFF00000999` (ABSENT: no ASN line carries it) |
| **cctv** | `streams/cctv/frames.jsonl` | `"camera_id":"CAM-EAST-03"` (frame at the read time, no trailer_id) |

## Which sources hold which evidence

| Source | ANOM-1 | ANOM-2 | ANOM-3 | ANOM-4 | ANOM-5 | ANOM-6 |
| --- | --- | --- | --- | --- | --- | --- |
| **bigquery** |  |  |  |  | ● |  |
| **cctv** |  |  |  |  |  | ● |
| **d365** | ● |  |  |  |  |  |
| **databricks** |  |  | ● |  |  |  |
| **files** | ● | ● |  |  |  |  |
| **github** |  |  |  | ● |  |  |
| **gps** |  |  |  |  | ● |  |
| **guidewire** |  | ● |  |  |  |  |
| **inventory** |  |  | ● |  |  |  |
| **iot** |  |  | ● |  |  |  |
| **kafka** | ● |  | ● | ● |  |  |
| **logisticsapi** |  |  |  |  |  | ● |
| **mqtt** |  |  | ● |  |  |  |
| **mysql** | ● | ● |  |  |  |  |
| **oms** |  |  |  | ● |  |  |
| **postgres** |  |  |  | ● |  |  |
| **rfid** |  |  |  |  |  | ● |
| **salesforce** |  | ● |  |  |  |  |
| **servicenow** |  |  | ● |  |  |  |
| **sharepoint** |  | ● |  |  |  |  |
| **tms** |  |  |  |  | ● |  |

Sources not in this table hold no anomaly evidence. They are context: they make the shared keys resolve.

## What the test estate shows, and what it does not

- **It shows** every connection type's native shape, the shared keys that join them, and evidence that only adds up across sources.
- **It does not show** that FACE can read every type today. Each connector page says what FACE reads for that type.
- **It is not product data.** The FACE backend reads none of the test-estate data at runtime.
