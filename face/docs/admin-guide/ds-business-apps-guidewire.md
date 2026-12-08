---
type: Quickstart
title: "Guidewire"
description: "Connect FACE to a Guidewire installation over its Cloud API with HTTP Basic: settings, what FACE reads, and the Quillmere cargo-claims test payloads (grade C)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/business-apps/guidewire/"
---

# Guidewire

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade C** · dataset: API (the vendor's response payloads) · type `guidewire`

## What it is

A Guidewire ClaimCenter installation read over the Cloud API. In the test estate it holds the cargo claims.

## Grade

**C.** Model only. There is no freely available local edition of the platform.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `guidewire` |
| Settings | `base_url`, `username`, `tenant_id` |
| Credentials | `password` |
| Properties | `resource` (the route a fetch reads); optional `allow_internal_network` |

FACE signs in with HTTP Basic. The `tenant_id`, when set, is sent as the `X-Gw-Tenant` header; a single-tenant installation refuses a tenant that is not its own. Write `base_url` with its `https://` scheme: a bare address would be dialled unencrypted, so FACE refuses it. FACE has no OAuth client-credentials flow for Guidewire Cloud tenants, so a connection reaches an installation that accepts Basic.

### The test connection

**Quillmere cargo claims (ClaimCenter)**

| Setting | Test value |
| --- | --- |
| `base_url` | `https://claims.quillmere.invalid/rest` |
| `username` | `face_reader` |
| `tenant_id` | `quillmere` |

Credentials: `password`. In the test estate, every credential is `change-me`. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `guidewire.zip` and unzip it. It holds `/claim/v1/claims` responses and `expected.json`.
2. Open the payloads next to `expected.json`, or add the connection with the settings above, pointed at a ClaimCenter installation you already have.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Business applications**, select **Guidewire**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | for example `Quillmere cargo claims (ClaimCenter)` |
   | **Base URL** | the installation's REST root, with `https://` |
   | **User** | the reader's name |
   | **Tenant ID** | the tenant, if the installation has more than one |
   | **Password** | entered under credentials |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

## What FACE reads

- **Test** calls `/rest/apis` (the list of APIs the installation serves) with the credentials, and fails if the list is empty.
- **Explore** reads the installation's own description: the APIs it serves, each API's OpenAPI document (every resource and property) and the typelists it publishes, so a status becomes an enumerated vocabulary. It reads no row counts, because getting one would return a claim.
- **Queries** read one route. Set `resource` on the connection, or pass the route as the query, for example `/cc/rest/claim/v1/claims`, with an optional `filter=field:op:value`. There is no default route, so a connection with neither is refused with `no Guidewire resource to read`. Explore lists every route the installation declares. Paging follows the installation's own links.
- Internal network addresses are allowed by default, because a self-managed installation sits on the corporate network. For a tenant on the public internet, set `allow_internal_network=false`.

This connector has not been run against a live Guidewire installation.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `claims` | cloud_api_resource | claims | `attributes.id` | 4 | 14 |

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 3 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| carrier | `claims.attributes.carrierCode_Ext` | **d365**, **document**, **files**, **kafka**, **mysql**, **objectstore**, **postgres**, **redshift**, **sharepoint**, **tms**, **webpage**, **yms** |
| claim | `claims.attributes.claimNumber` | **files**, **postgres**, **salesforce**, **sharepoint** |
| shipment | `claims.attributes.shipmentNumber_Ext` | **bigquery**, **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **sap**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-2, claim near filing deadline**: `guidewire/claim_v1_claims.json` in `guidewire.zip`, look for `"carrierFilingDeadline_Ext": "2026-10-05"` (state draft, filedWithCarrier_Ext false).

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `guidewire.zip`: 2 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `guidewire/claim_v1_claims.json`
- `guidewire/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
