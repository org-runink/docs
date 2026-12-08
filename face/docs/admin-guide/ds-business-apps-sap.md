---
type: Quickstart
title: "SAP"
description: "Connect FACE to SAP over OData: the service root, basic or OAuth2 client-credentials sign-in, what FACE reads, and the Quillmere S/4 logistics test payloads (grade B)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/business-apps/sap/"
---

# SAP

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade B** · dataset: API (the vendor's response payloads) · type `sap`

## What it is

An SAP system read over OData. In the test estate it is S/4 logistics: outbound delivery headers and items, plus one DELVRY07 IDoc.

## Grade

**B.** The download holds the model and the payloads. There is no local edition of the platform: you need an SAP Gateway, an S/4HANA system, or an S/4HANA Cloud or BTP tenant.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `sap` |
| Settings | `base_url` (the OData service root), `auth_mode`, `auth_url`, `client_id`, `username`, and the RFC destination fields `system_id`, `client`, `host`, `system_number` |
| Credentials | `password`, `client_secret` |
| Properties | `entity_set` (the entity set a fetch reads); optional `max_rows`, `page_size`, `select`, `allow_internal_network` |

FACE dials the OData service root in `base_url`. The RFC destination fields (`system_id`, `client`, `host`, `system_number`) are stored but never dialled. `auth_mode` is `basic` (a `username` and `password`) or `oauth2_client_credentials` (an SAP BTP or S/4HANA Cloud communication arrangement: `auth_url` is its token endpoint, with the `client_id` and `client_secret`). The service root must be https and so must the token endpoint. An older connection can carry the service root as the property `odata_url`.

### The test connection

**Quillmere S/4 logistics**

| Setting | Test value |
| --- | --- |
| `system_id` | `QFL` |
| `client` | `100` |
| `username` | `FACE_RFC` |
| `host` | `sap.quillmere.invalid` |
| `system_number` | `00` |

To read the estate's payloads from a system that serves them, also set `base_url` to the service root (for the test estate, `https://sap.quillmere.invalid/sap/opu/odata/sap/API_OUTBOUND_DELIVERY_SRV/`), `auth_mode` to `basic`, and the property `entity_set` to `A_OutbDeliveryHeader`.

Credentials: `password`. In the test estate, every credential is `change-me`. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `sap.zip` and unzip it. It holds OData V2 responses for the outbound delivery service, one DELVRY07 IDoc, and `expected.json`.
2. Nothing in the estate answers as SAP. To read rows you need an SAP Gateway (S/4HANA on premise, or a trial) or an S/4HANA Cloud or BTP tenant, with the OData service you want and a login for it. A standard S/4HANA system offers its own services, such as `API_PURCHASEORDER_PROCESS_SRV`, holding that system's own data, not Quillmere's.
3. Add the connection with the settings above, pointed at your service root and entity set.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Business applications**, select **SAP**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | for example `Quillmere S/4 logistics` |
   | **OData service URL** | the service root (an https URL) |
   | **Auth mode** | `basic` or `oauth2_client_credentials` |
   | **Token URL** | for OAuth2: the token endpoint |
   | **Client ID** | for OAuth2: the communication arrangement's client |
   | **User**, **Password** | for basic sign-in |
   | **Entity set** | the entity set a fetch reads |
   | **Host**, **System ID**, **Client**, **System number** | the RFC destination, kept on the record |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

## What FACE reads

- **Test** dials the OData service: the OAuth2 token first, when configured, then the service.
- **Explore** reads the service's `$metadata` (the CSDL document) and lists the entity sets with their properties, SAP's own types, units and allowed values where the document states them. Set `sap_gateway_url` to the Gateway's address instead to enumerate the services it publishes. A service document with OData V2 `sap:` annotations gives structure only.
- **Queries** read one entity set, OData V2 or V4. The entity set is the query or the `entity_set` property, checked against the service's own `$metadata` before any row is requested; a name the service does not declare is refused with the names it does. `$select` names the entity type's declared properties. A read holds 1,000 rows by default (`max_rows` up to 50,000), in batches of 500 (`page_size` up to 5,000), and says so when it stops at the cap.
- FACE does not read IDocs: the DELVRY07 file in the download is reference data.
- OAuth2 connections refuse internal network addresses unless `allow_internal_network=true`; basic-auth connections allow them, because an SAP Gateway is usually inside the corporate network.

This connector has not been run against a live SAP system.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `A_OutbDeliveryHeader` | odata_entity_set | shipments | `DeliveryDocument` | 24 | 8 |
| `A_OutbDeliveryItem` | odata_entity_set | shipments | `DeliveryDocument`, `DeliveryDocumentItem` | 47 | 6 |
| `DELVRY07` | idoc | shipments | `E1EDL20.VBELN` | 47 | 5 |

Declared foreign keys:

- `API_OUTBOUND_DELIVERY_SRV.A_OutbDeliveryItem` (DeliveryDocument) references `API_OUTBOUND_DELIVERY_SRV.A_OutbDeliveryHeader` (DeliveryDocument)

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 5 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| customer | `A_OutbDeliveryHeader.ShipToParty` | **files**, **kafka**, **oms**, **postgres**, **redshift**, **salesforce**, **snowflake** |
| order | `A_OutbDeliveryItem.ReferenceSDDocument`, `DELVRY07.E1EDL24.VGBEL` | **document**, **files**, **kafka**, **oms**, **postgres**, **shopify**, **snowflake** |
| sap_delivery | `A_OutbDeliveryHeader.DeliveryDocument`, `A_OutbDeliveryItem.DeliveryDocument`, `DELVRY07.E1EDL20.VBELN` | only here |
| shipment | `A_OutbDeliveryHeader.DeliveryDocumentBySupplier`, `DELVRY07.E1EDL20.BOLNR` | **bigquery**, **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **salesforce**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |
| sku | `A_OutbDeliveryItem.Material`, `DELVRY07.E1EDL24.MATNR` | **ims**, **inventory**, **logisticsapi**, **objectstore**, **oms**, **postgres**, **shopify**, **snowflake** |

This source holds no evidence for the planted anomalies. It is context: it makes the shared keys resolve.

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `sap.zip`: 4 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `sap/A_OutbDeliveryHeader.json`
- `sap/A_OutbDeliveryItem.json`
- `sap/idoc_DELVRY07_DESADV.xml`
- `sap/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
