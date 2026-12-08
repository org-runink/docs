---
type: Quickstart
title: "SharePoint lists"
description: "Connect FACE to a SharePoint Online site through Microsoft Graph: FACE reads the documents of the site's default library, not lists. Settings, what FACE reads, and the Quillmere claims-tracker test payload (grade D)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/business-apps/sharepoint/"
---

# SharePoint lists

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade D** · dataset: API (the vendor's response payloads) · type `sharepoint`

## What it is

A SharePoint Online site read through Microsoft Graph. In the test estate it is the operations team's claims tracker, a SharePoint list.

**FACE does not read SharePoint lists.** Its SharePoint connection reads the documents in one site's default document library. The estate's payload is a Graph list-items response, so it shows the record shape of a list and is not something the connector reads.

## Grade

**D.** Dataset and model only. SharePoint needs a Microsoft 365 tenant, and there is no local edition.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `sharepoint` |
| Settings | `site_url`, `tenant_id`, `client_id` |
| Credentials | `client_secret` |

FACE signs in as an Entra ID app registration with the client-credentials grant. The app needs admin-consented `Sites.Read.All` or `Files.Read.All`, or `Sites.Selected` granted on the site. The site is named by its URL (`site_url`, https), and only its default library is read ("Documents" or "Shared Documents"). Delegated sign-in, certificate credentials and national clouds are not supported.

### The test connection

**Claims tracker list**

| Setting | Test value |
| --- | --- |
| `site_url` | `https://quillmere.sharepoint.invalid/sites/ops` |
| `tenant_id` | `00000000-0000-4000-8000-000000000001` |
| `client_id` | `00000000-0000-4000-8000-000000000003` |

Credentials: `client_secret`. In the test estate, every credential is `change-me`. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `sharepoint.zip` and unzip it. It holds the vendor's response payload and `expected.json`.
2. There is no local edition: SharePoint needs a Microsoft 365 tenant.
3. Open the payload next to `expected.json`: every field the expected model names is in the payload, with the join keys described below.

## Create it in the Console

SharePoint documents are connected through the **Files** card:

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Files, documents & media**, select **Files**, then **Next**.
3. **Details:** set **Provider** to SharePoint, then **SharePoint site URL**, **Tenant ID** and **Client ID**. Set **Prefix** to a folder to read only that folder.
4. Enter the **Client secret** under credentials.
5. **Runner:** keep **Runink managed**, or pick a registered runner, then **Next**.
6. **Review:** select **Test & save**.

## What FACE reads

- **Test** signs in and opens the site and its default drive.
- **Explore** returns no catalogue: a SharePoint connection has no tables or schema to describe. Its inventory is the folder listing.
- **Documents** are listed by walking the folder tree and read one by one. Every listing walks the tree again; there are no delta queries.
- Internal network addresses are refused: SharePoint Online is never inside a deployment's own network.

This connector has not been run against a live SharePoint tenant.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `Claims Tracker` | list | claims | `id` | 4 | 8 |

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 4 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| carrier | `Claims Tracker.fields.CarrierCode` | **d365**, **document**, **files**, **guidewire**, **kafka**, **mysql**, **objectstore**, **postgres**, **redshift**, **tms**, **webpage**, **yms** |
| claim | `Claims Tracker.fields.Title` | **files**, **guidewire**, **postgres**, **salesforce** |
| role | `Claims Tracker.fields.Owner` | **servicenow**, **whs**, **yms** |
| shipment | `Claims Tracker.fields.ShipmentNumber` | **bigquery**, **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **servicenow**, **tms**, **whs**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-2, claim near filing deadline**: `sharepoint/graph_sites_ops_lists_claims-tracker_items.json` in `sharepoint.zip`, look for `"Title": "CLM-2026-0101"`.

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `sharepoint.zip`: 2 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `sharepoint/graph_sites_ops_lists_claims-tracker_items.json`
- `sharepoint/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
