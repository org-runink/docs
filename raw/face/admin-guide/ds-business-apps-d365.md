---
type: Quickstart
title: "Microsoft Dynamics 365"
description: "Connect FACE to Dynamics 365 through the Dataverse Web API: settings, the Entra app registration, what FACE reads, and the Quillmere accounts-payable test payloads (grade D)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/business-apps/d365/"
---

# Microsoft Dynamics 365

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade D** · dataset: API (the vendor's response payloads) · type `d365`

## What it is

A Microsoft Dynamics 365 environment read through the Dataverse Web API. In the test estate it is accounts payable: carrier vendors and their invoice headers.

The estate's payloads are shaped like Finance & Operations data-entity responses. FACE's connector speaks the Dataverse Web API, so the payloads show the record shape and are not something the connector reads end to end.

## Grade

**D.** Dataset and model only. Dynamics 365 needs a Microsoft 365 tenant, and there is no local edition.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `d365` |
| Other spellings that resolve | `dynamics365`, `dynamics` |
| Settings | `base_url`, `tenant_id`, `client_id` |
| Credentials | `client_secret` |
| Properties (optional) | `entity` (the table a fetch reads), `select` (its columns), `authority_url` (a sovereign cloud's sign-in authority), `allow_internal_network` |

FACE signs in as an Entra ID app registration with the client-credentials grant, for the scope `<base_url>/.default`. `base_url` is the environment's address and must be https. The card also shows User and Password; this connector does not use them.

### The test connection

**Quillmere finance (Dynamics 365)**

| Setting | Test value |
| --- | --- |
| `base_url` | `https://quillmere.operations.dynamics.invalid` |
| `tenant_id` | `00000000-0000-4000-8000-000000000001` |
| `client_id` | `00000000-0000-4000-8000-000000000002` |

Credentials: `client_secret`. In the test estate, every credential is `change-me`. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `d365.zip` and unzip it. It holds the vendor's response payloads and `expected.json`.
2. There is no local edition: Dynamics 365 needs a Microsoft 365 tenant, an environment, and an app registration with a client secret that the environment accepts.
3. Open the payloads next to `expected.json`: every field the expected model names is in the payload, with the join keys described below.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Business applications**, select **Dynamics 365**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | for example `Quillmere finance (Dynamics 365)` |
   | **Base URL** | the environment's https address |
   | **Tenant ID** | your Entra tenant |
   | **Client ID** | the app registration's client |
   | **Client secret** | entered under credentials |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

## What FACE reads

- **Test** signs in and calls the Web API's `WhoAmI` function.
- **Explore** lists the environment's tables (`EntityDefinitions`) and describes each table's columns. A column is named as the Web API returns it, so a lookup is `_parentcustomerid_value`. A column under Dataverse column security is recorded as masked, and a sample never requests it.
- **Queries** read one table: the query, or the connection's `entity` property, as an entity set name (`contacts`) or a logical name (`contact`). With neither, FACE refuses rather than choose one. A read holds the first 1,000 rows in the table's default order and follows the server's paging link only while it stays on the environment.
- Internal network addresses are refused unless the connection sets `allow_internal_network=true`.

This connector has not been run against a live Dynamics 365 environment.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `VendorsV2` | data_entity | carriers | `dataAreaId`, `VendorAccountNumber` | 4 | 4 |
| `VendorInvoiceHeaders` | data_entity | finance | `dataAreaId`, `HeaderReference` | 24 | 9 |

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 3 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| carrier | `VendorsV2.VendorAccountNumber`, `VendorInvoiceHeaders.InvoiceAccount` | **document**, **files**, **guidewire**, **kafka**, **mysql**, **objectstore**, **postgres**, **redshift**, **sharepoint**, **tms**, **webpage**, **yms** |
| invoice | `VendorInvoiceHeaders.InvoiceNumber` | **files**, **kafka**, **mysql**, **objectstore**, **redshift** |
| shipment | `VendorInvoiceHeaders.QFLShipmentId` | **bigquery**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-1, overcharged freight invoice**: `d365/data_VendorInvoiceHeaders.json` in `d365.zip`, look for `"InvoiceAmount": 771.00` (approved for payment at the billed amount).

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `d365.zip`: 3 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `d365/data_VendorInvoiceHeaders.json`
- `d365/data_VendorsV2.json`
- `d365/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
