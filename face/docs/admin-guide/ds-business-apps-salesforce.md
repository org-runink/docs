---
type: Quickstart
title: "Salesforce"
description: "Connect FACE to a Salesforce org: settings, the connected-app credentials, what FACE reads, and the Quillmere service-cloud test payloads (grade B)."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/business-apps/salesforce/"
---

# Salesforce

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

> **Warning:** **Stand the test estate up only beside a test instance, never beside a production deployment.** Its systems are throwaway test services and every test credential is the published value `change-me`. FACE still refuses to save a connection that sends data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)), so use a scratch machine or a scratch cluster.

**Grade B** · dataset: API (the vendor's response payloads) · type `salesforce`

## What it is

A Salesforce org. In the test estate it is the service cloud: customer accounts and the cases raised against shipments and claims.

## Grade

**B.** The download holds the model and the payloads. The platform itself needs a vendor account or trial. A free Developer Edition org is enough.

## Settings and credentials

Settings are ordinary fields on the connection record. Credentials are kept in a sealed bundle and never returned.

|  | Names |
| --- | --- |
| Type | `salesforce` |
| Settings | `login_url`, `username`, `client_id` |
| Credentials | `password`, `security_token`, `client_secret` |
| Properties (optional) | `soql`, `api_version`, `max_records`, `include_deleted`, `allow_internal_network` |

FACE signs in with the OAuth username-password flow: the connected app's `client_id` and `client_secret`, and the user's password. An empty `login_url` means `login.salesforce.com`. The login URL must be https.

### The test connection

**Quillmere service cloud**

| Setting | Test value |
| --- | --- |
| `login_url` | `https://login.quillmere-sf.invalid` |
| `username` | `face-integration@quillmere.invalid` |
| `client_id` | `demo-connected-app` |

Credentials: `password`, `security_token`, `client_secret`. In the test estate, every credential is `change-me`. Credentials are write-only: they go into the sealed credential bundle and are never returned.

## Stand up the test system

1. Download `salesforce.zip` and unzip it. It holds SOQL query responses for `Account` and `Case`, and `expected.json`.
2. For a live org, sign up for a free Developer Edition, create a connected app that allows the username-password flow, and create the `Account` and `Case` records the responses hold.
3. Add the connection with the settings above, pointed at your org's login URL.

## Create it in the Console

1. Open **Settings › Integrations**, choose the **Data sources** section and select **New connection**. A Reader or a service account cannot change data sources.
2. **Source:** under **Business applications**, select **Salesforce**, then **Next**.
3. **Details:** fill in the connection's name and environment, then the settings:

   | Field | Value |
   | --- | --- |
   | **Connection name** | for example `Quillmere service cloud` |
   | **Login URL** | your org's login URL (leave empty for `login.salesforce.com`) |
   | **User** | the integration user's name |
   | **Client ID** | the connected app's consumer key |
   | **Password**, **Security token**, **Client secret** | entered under credentials |

4. Enter the credentials the card asks for. They are sealed when you save and never shown again.
5. **Runner:** keep **Runink managed**, or pick a registered runner that can reach the system, then **Next**.
6. **Review:** check the values and select **Test & save** (keep **Test after saving** ticked to test straight away).

The new connection appears in the list with a **Credential stored** chip and the test's result, and it becomes a source on Ask. To read it, see [Ask](/face/user-guide/ask).

## What FACE reads

- **Test** performs the sign-in.
- **Explore** reads the org's catalogue: Describe Global, then Describe for each object (up to 200 described), with picklist values as vocabularies.
- **Queries** run SOQL. Pass the statement as the query, or set `soql` on the connection: a fetch sends no query of its own, so a Salesforce connection used on Ask needs `soql`, for example `SELECT Id, Name FROM Account`. Without one the read stops with `no SOQL to run`. A result holds 5,000 rows by default; `max_records` raises that to at most 50,000. `api_version` must look like `v60.0`.
- Internal network addresses are refused unless the connection sets `allow_internal_network=true`.


The dataset's expected model:

| Dataset | Kind | Domain | Primary key | Rows | Fields |
| --- | --- | --- | --- | --- | --- |
| `Account` | sobject | customers | `Id` | 6 | 6 |
| `Case` | sobject | claims | `Id` | 10 | 10 |

Declared foreign keys:

- `Case` (AccountId) references `Account` (Id)

`expected.json` in the download has the full model: every field with its logical type, the source's native type and nullability.

## How it joins the Quillmere universe

This source carries 3 of the universe's shared keys. The same ID means the same thing in every source.

| Universe entity | Fields here | Also in |
| --- | --- | --- |
| claim | `Case.Claim_Number__c` | **files**, **guidewire**, **postgres**, **sharepoint** |
| customer | `Account.Customer_Number__c` | **files**, **kafka**, **oms**, **postgres**, **redshift**, **sap**, **snowflake** |
| shipment | `Case.Shipment_Number__c` | **bigquery**, **d365**, **databricks**, **document**, **excel**, **files**, **flipper**, **github**, **guidewire**, **iot**, **kafka**, **logisticsapi**, **mqtt**, **mysql**, **objectstore**, **pineapple**, **postgres**, **redshift**, **sap**, **servicenow**, **sharepoint**, **tms**, **whs**, **yms** |

**Evidence it holds for the planted anomalies:**

- **ANOM-2, claim near filing deadline**: `salesforce/query_Case.json` in `salesforce.zip`, look for `"Claim_Number__c": "CLM-2026-0101"` (escalated case).

See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the walkthrough across every source.

## Download

- `salesforce.zip`: 3 files, `expected.json` included.

There is one zip per connection type that is not a stream; streaming types ship as replay recordings instead.

What is in the zip:

- `salesforce/query_Account.json`
- `salesforce/query_Case.json`
- `salesforce/expected.json`

The whole universe is `universe.json`. `manifest.json` lists every download with its size and SHA-256, and `SHA256SUMS` is the same list for `sha256sum -c`.
