---
type: Guide
title: "Enterprise SaaS and ERP"
description: "How FACE reads SAP (OData), Salesforce, Guidewire, ServiceNow, Dynamics 365 and Shopify: the settings and credentials each takes, what Test checks, what Explore and a read return, and the row limits."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/enterprise-saas/"
---

# Enterprise SaaS and ERP

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

These connectors call each vendor's REST, OData or GraphQL API directly. They only read:
nothing is written back to the vendor. Add one in **Settings > Integrations > Data sources**
with **New connection**. The cards are **SAP**, **Salesforce**, **ServiceNow**,
**Guidewire**, **Dynamics 365** and **Shopify**. SharePoint is a document library, read
through the **Files** card: see [Files and object storage](/face/admin-guide/data-sources-files-object-storage).

## Summary

| Connector | Type spellings | Test | Explore | What a read returns |
| --- | --- | --- | --- | --- |
| SAP (OData) | `sap` | Live: reads the service root (and gets an OAuth token first when that sign-in is chosen). No live probe when the connection lists a Gateway's service catalogue. | Yes (`$metadata`) | One entity set, 1,000 rows by default, 50,000 at most |
| Salesforce | `salesforce` | Live: the OAuth token request | Yes | One SOQL statement, 5,000 rows by default, 50,000 at most |
| Guidewire | `guidewire` | Live: `/rest/apis` | Yes | One Cloud API resource, 5,000 rows by default, 50,000 at most |
| ServiceNow | `servicenow` | Live: a Table API request | Yes | Three fixed tables |
| Dynamics 365 | `d365`, `dynamics365`, `dynamics` | Live: `WhoAmI` | Yes | One table, 1,000 rows |
| Shopify | `shopify`, `shopifyorders` | Live: a one-order query | No catalogue | Orders, line items or fulfillments, 1,000 rows |

SAP, Salesforce, Guidewire, ServiceNow and Dynamics 365 can also sample rows of a dataset
that Explore found. Shopify has no catalogue to sample from. For a type with no live probe, **Test** returns
`success: true` with `live_check_performed: false`, which means the configuration was
saved and nothing was verified. See [Connections and credentials](/face/admin-guide/data-sources-connections).

On a trial, none of these types can be connected. See [Access and trial](/face/admin-guide/access-and-trial).

## How a fetch reads these connections

A fetch calls the connector with no query, so each connection must say what to read. Set
these non-secret properties in the wizard under **Advanced > Properties (JSON object)**,
or, for SAP, in the **Entity set** field:

| Connector | What the connection names | Without it |
| --- | --- | --- |
| SAP | `entity_set` | The read is refused |
| Salesforce | `soql` | The read is refused |
| Guidewire | `resource` | The read is refused |
| Dynamics 365 | `entity` | The read is refused |
| ServiceNow | Nothing: it reads its three fixed tables | |
| Shopify | Nothing: it reads `orders` | |

## Addresses, redirects and internal networks

Every address must be encrypted. `http://` is refused, and so is a bare host that the
connector would dial as `http` (SAP's OData service URL and Guidewire's `base_url`). A
bare ServiceNow instance name, a bare Dynamics 365 `base_url` and a Shopify store domain are
dialled as `https`. Salesforce's `login_url` has no default: write the full
`https://…` address. See [Connections and credentials](/face/admin-guide/data-sources-connections).

All of these connectors dial through FACE's hardened HTTP client. It uses no proxy,
applies the address policy and follows at most 5 redirects, all to the same host. A redirect
to a different host is refused, so a credential never travels to a host the connection did
not name. A next-page link that leaves the service is refused too.

Internal and private addresses are:

- **Refused by default** for Salesforce, ServiceNow, Dynamics 365, Shopify and SAP with the OAuth sign-in.
- **Allowed by default** for Guidewire and SAP with the user-and-password sign-in, because those systems usually sit on a private network.

Set the property `allow_internal_network` to `true` or `false` on a connection to decide
either way.

## SAP (OData)

FACE reads an SAP system over **OData V2 or V4**, one service at a time. It does not speak
RFC. In the wizard the **SAP** card has these fields:

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| **OData service URL** | `base_url` | The service root, for example `https://gateway.example.com/sap/opu/odata/sap/API_SALES_ORDER_SRV`. It must be `https://`, and must not contain `user:pass@`. Older connections carry it as the `odata_url` property, which is still read. |
| **Entity set** | property `entity_set` | The entity set a fetch reads, exactly as the service names it, for example `A_SalesOrder`. |
| **Sign-in method** | `auth_mode` | `basic` (the default) or `oauth2_client_credentials` |
| **User**, **Password** | `username`, `password` | For `basic`. The password is a credential. |
| **OAuth token URL** | `auth_url` | For `oauth2_client_credentials`. It must be `https://`. |
| **Client ID**, **Client secret** | `client_id`, `client_secret` | For `oauth2_client_credentials`. The client secret is a credential. Use the OAuth 2.0 client of an SAP BTP or S/4HANA Cloud communication arrangement. |
| **Client** | `client` | The SAP client (MANDT). Sent as the `sap-client` query parameter. |
| **Host**, **System ID**, **System number** | `host`, `system_id`, `system_number` | An RFC destination. FACE does not use them to read. |

Optional properties: `odata_service_path` (appended to the service root), `max_rows`
(default 1,000, at most 50,000), `page_size` (rows per request, default 500, at most
5,000), `odata_filter` (an OData `$filter`, at most 2,048 characters) and `select` (a
comma-separated list of properties to read).

- **Test.** Gets the OAuth token when that sign-in is chosen, then requests the service root. A pass means the service answered and accepted the credential.
- **Read.** The query is the entity set name, or else the connection's `entity_set`. With neither, the read is refused: FACE does not guess which entity set to read.
  - FACE reads `$metadata` first. A name the service does not declare is refused before any row is requested, and the message lists the names it does declare.
  - It requests the declared properties of the entity type, in `$top` batches, and follows the service's own next-page links only while they stay on the same service.
  - Every value is typed by its declared type. A date becomes an RFC 3339 timestamp, `Edm.Decimal` stays a decimal string so no digits are rounded, and a value that does not parse as its type is an error that names the row and property.
  - The read stops at `max_rows` or after 400 requests. A read that stopped early says `TRUNCATED` and how many rows were kept.
- **Explore.** One `GET` of the service's `$metadata`, capped at 16 MiB.
  - Entity sets become datasets of kind `entityset`, qualified by the CSDL namespace.
  - Properties keep their document order and the service's own type spelling, for example `Edm.Decimal(13,3)`.
  - OData V4 services also give literal units (`Measures.Unit`, `ISOCurrency`) and personal-data flags (`PersonalData.IsPotentiallyPersonal`). `Validation.AllowedValues` becomes a vocabulary of up to 128 values, always reported as incomplete because CSDL does not enforce it.
  - For an OData V2 service only the structure is reported. V2 states its labels, units and personal-data markers in `sap:*` attributes that FACE does not read, and the result says so.
  - Nullability is reported only where the document states it. No row counts are requested.
- **Gateway catalogue.** To enumerate a whole system's OData V2 services instead of one service, set the property `sap_gateway_url` to the Gateway origin. Explore then lists the system's published services. Test does not dial that path, and a read or sample is refused, because a catalogue entry does not carry its service's root. Make a connection with that service's root to read its rows.

## Salesforce

| | |
| --- | --- |
| Settings | `login_url` (required: `https://login.salesforce.com`, `https://test.salesforce.com` or your My Domain address), `username`, `client_id` |
| Credentials | `password`, `security_token` (appended to the password), `client_secret` |
| Auth | OAuth 2.0 username-password flow against `<login_url>/services/oauth2/token` |
| Properties | `soql` (the query a fetch runs), `api_version` (default `v60.0`; must look like `vNN.N`), `max_records` or `max_rows`, `include_deleted` (uses `queryAll`) |

- **Test** posts the token request to the login host. A pass means the credentials were accepted. Explore and reads then dial the `instance_url` that the token response names.
- **Read** runs one SOQL statement: the query you pass, or the connection's `soql` property. With neither, the read is refused. The connector does not choose objects for you. It follows `nextRecordsUrl` on the same host only.
  - Rows: default 5,000, at most 50,000.
  - Paging: at most 200 pages within a 3-minute budget.
  - A response that contradicts itself (`done` with a next page, or not done without one) is refused rather than returned short.
- **Explore** reads the org's version list, then Describe Global, then a describe per object.
  - Up to 200 objects get column detail. The rest are listed without columns, and the message says how many.
  - Picklists become vocabularies of up to 512 values. A vocabulary is marked complete only when the org flags the picklist as restricted.
  - Lookup targets appear in the declared type, for example `reference(Account)`.
  - No row counts are requested, to protect your metered API allocation.

## Guidewire

| | |
| --- | --- |
| Settings | `base_url` (the Cloud API root), `tenant_id`, `username` |
| Credentials | `password`. Username and password are sent as HTTP Basic, which is what self-managed installations use. |
| Properties | `resource` (also `route`, `path`): the route a fetch reads. `max_records` or `max_rows`. |

- **Test** calls `/rest/apis` and requires a non-empty API list.
- **Read** takes one resource (the query, or `resource`) inside the `base_url` path. A route that escapes the base path is refused.
  - Page size: 200 by default, 500 at most.
  - Rows: 5,000 by default, 50,000 at most.
  - Paging: at most 200 pages within 3 minutes. `links.next` is followed on the same host only.
  - A 200 response without Guidewire's `data` envelope is refused rather than read as empty.
- **Explore** enumerates `/rest/apis`, the per-API OpenAPI documents and the typelists. A typelist vocabulary is marked complete when the codes served match the count the index declares.

## ServiceNow

| | |
| --- | --- |
| Settings | `instance_url` (the instance address; a bare instance name is dialled as `https`; the property `systemUrl` is read too), `username` |
| Credentials | `password` (HTTP Basic), or an API token under `api_key` or `token`, which is sent as a bearer token and wins when both exist |
| Properties | `tables` (a comma-separated list that scopes Explore) |

- **Test** requests the first of the three fixed tables below.
- **Read** takes the Table API tables `syslog`, `sysevent` and `sys_audit`, each response capped at 8 MiB. A fetch does not take a table name. Other tables can be sampled after Explore, but a fetch reads only these three.
- **Explore** lists tables from `sys_db_object` and columns from `sys_dictionary`, including columns a table inherits from its parents, up to 500 tables. Only the first 100 tables are described; name more in `tables`. Password columns are marked masked. What comes back is what this user's ACLs allow, so a missing table may only be one this user cannot read. It is a declaration: no rows were counted or read.

## Dynamics 365

| | |
| --- | --- |
| Settings | `base_url` (the environment address, for example `https://org.crm.example.com`), `tenant_id`, `client_id` |
| Credentials | `client_secret` of an Entra ID app registered as an application user in the environment |
| Properties | `entity` (the table a fetch reads), `select` (comma-separated columns, at most 200), `entities` (limits Explore to named tables), `authority_url` (a sign-in authority other than the Microsoft one) |

FACE signs in with the client-credentials flow and reads the Dataverse Web API (v9.2).

- **Test** signs in, then calls `WhoAmI`.
- **Read** takes one table, by entity set name or logical name: the query, or the connection's `entity` property. With neither, the read is refused. It reads in pages of 100 and stops at 1,000 rows, saying so in the message and keeping Dataverse's default order. A next-page link that leaves the environment is refused.
- **Explore** lists the environment's tables (`EntityDefinitions`), skipping private ones, and describes the attributes of the first 50. Name tables in `entities` to describe a chosen set.

## Shopify

| | |
| --- | --- |
| Settings | `shop_domain` (a property, labelled **Store domain**): the permanent store domain, `<store>.myshopify.com`. A custom storefront domain is refused. |
| Credentials | `access_token` (labelled **Admin API access token**): the token of a custom app that has the `read_orders` permission |

FACE reads the store's orders through the Shopify GraphQL Admin API and changes nothing in
the store.

- **Test** runs a one-order query. A `401` means the token is wrong or belongs to another store. A `403` means it lacks `read_orders`.
- **Read** returns one of three tables, named by the query: `orders` (the default), `line_items` or `fulfillments`. Orders are read in creation order, 25 per request, up to 1,000 rows. The property `orders_query` passes a Shopify search filter. Only the first 25 line items of each order are read, and the message says when orders had more.
- **Explore** returns no catalogue: Shopify's Admin API is one GraphQL schema, not a list of tables.
