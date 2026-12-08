---
type: Guide
title: "Logistics systems of record"
description: "How FACE reads order, transport, warehouse, yard and inventory systems over REST: system and provider settings, auth modes, paging and read limits, what Test checks, and how Explore reads an OpenAPI description you declare."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/logistics-systems/"
---

# Logistics systems of record

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Order, transport, warehouse, yard, inventory and related systems are read by **one REST
connector**, parameterised by system. What differs between systems is the default resource
and the vendor's paging and changed-since dialect. Those differences are data, not separate
connectors. FACE only reads: it sends `GET` requests and writes nothing to the system.

Add one in **Settings > Integrations > Data sources** with **New connection**. The wizard
has an **Inventory system (IMS)** card and a card for each other system type in the
server's catalogue (OMS, WHS, TMS, YMS and **Logistics API**, among others). See
**Connections and credentials** for the wizard, credentials and the security rules.

## Systems and type spellings

| System | Type spellings | Default resource | Changed-since parameter | Default lookback |
| --- | --- | --- | --- | --- |
| OMS (orders) | `oms`, `ordermanagement` | `orders` | `updatedSince` | 1,440 min |
| WMS (warehouse) | `wms`, `warehousemanagement` | `inventory` | `modifiedAfter` | 240 min |
| WHS (warehouse receipts) | `whs`, `warehouse` | `receipts` | `modifiedAfter` | 1,440 min |
| YMS (yard) | `yms`, `yardmanagement` | `appointments` | `updatedSince` | 720 min |
| TMS (transport) | `tms`, `transportmanagement` | `shipments` | `updatedSince` | 1,440 min |
| IMS (inventory) | `ims`, `inventory`, `inventorymanagement` | `inventory` | `modifiedAfter` | 240 min |
| FMS (fleet) | `fms`, `fleetmanagement` | `assets` | `modifiedAfter` | 1,440 min |
| DPS (demand planning) | `dps`, `demandplanning` | `forecasts` | `updatedSince` | 10,080 min |
| RPS (route planning) | `rps`, `routeplanning`, `routeoptimization` | `routeplans` | `updatedSince` | 1,440 min |
| UAS | `uas`, `drone`, `dronefleet` | `missions` | `updatedSince` | 240 min |
| Generic | `logisticsapi`, `logistics` | none: set `resource` | `updatedSince` | none, unless `lookback_minutes` is set |

With the generic `logisticsapi` type, the system comes from the `system` setting. A system
with no default resource needs `resource` set, or the read is refused. The default paging
parameters are `limit`, `offset` and `cursor`.

## Provider dialects

Setting `provider` changes the paging and changed-since parameters. In the wizard it is a
list; blank means the system's own defaults.

| `provider` | Changed-since | Page size | Offset / cursor |
| --- | --- | --- | --- |
| `project44` | `updatedAfter` | `perPage` | `offset` |
| `fourkites` | `since` | `page_size` | `page_token` |
| `manhattan` | `lastUpdatedSince` | `size` | `page` |
| `blue_yonder` | `modifiedSince` | `pageSize` | none |
| `ibm_sterling` | `modifyTsFrom` | `maximumRecords` | none |
| `netsuite` | `lastModifiedDate` | `limit` | `offset` |
| `oracle` | `LastUpdateDate` | `limit` | `offset` |
| `generic` or empty | the system's defaults | | |

## Settings

Every setting can also be given as a connection property of the same name.

| Setting | Meaning |
| --- | --- |
| `system` | `oms`, `wms`, `whs`, `yms`, `tms`, `ims` or one of the other systems above. For the generic type only. |
| `provider` | The vendor dialect (see above) |
| `base_url` | An `https://` URL. **Required.** `http://` is refused, and so is a value with no scheme. |
| `resource` | The path to read, relative to `base_url`. It may carry a query string. Empty uses the system default. A value that names a host or steps outside `base_url` with `..` is refused. |
| `site_id` | Warehouse, yard or DC scope. FACE adds it as `site_id` to rows that carry no site of their own. |
| `auth_mode` | `api_key` (default), `bearer`, `basic` or `oauth2_client_credentials` |
| `auth_header` | The header the API key is sent in. Default `X-API-Key`. The property `api_key_header` is read too. |
| `auth_url`, `scope` | For `oauth2_client_credentials`: the token URL, which must be `https://`, and an optional scope. The property `token_url` is read too. |
| `page_size` | Default 200, maximum 1,000 |
| `max_records` | Default 5,000, maximum 50,000 |
| `lookback_minutes` | Only records changed in this window. Default is per system, maximum 90 days. |
| `openapi_url` | The system's API description, for Explore. See below. In the wizard, **API description URL**. |

The wizard shows settings it has no special label for in readable form, for example **Auth
header** and **Max records**.

Connections stored with the older per-system settings are still read: their `base_url` is
used, `system_type` or `provider` becomes the provider, and `warehouse_id` or `yard_id`
becomes the site.

Internal and private addresses are allowed by default, because these systems often run on
your own network. Set the property `allow_internal_network` to `false` to refuse them.

## Credentials by auth_mode

| `auth_mode` | Credential keys |
| --- | --- |
| `api_key` | `api_key` (also `apikey`, `token`, `access_token`), sent in the `auth_header` header |
| `bearer` | `token` (also `bearer_token`, `access_token`, `api_key`) |
| `basic` | `username` **and** `password` |
| `oauth2_client_credentials` | `client_id` and `client_secret`. The token is cached until shortly before it expires. |

An API that needs no sign-in can be read with the property `auth_mode` set to `none`. The
wizard's list does not offer it.

## Behaviour

- **Test** requests the target resource with a page size of 1, within 15 seconds. A pass means the API answered and accepted the credential.
- **Read** pages through the resource.
  - By default only records changed in the lookback window are asked for: FACE sets the changed-since parameter to the current time minus the window, unless the resource already sets it.
  - It follows the API's own paging: a `Link: rel="next"` header, a cursor or next link in the response (under `next`, `nextCursor`, `endCursor` and similar names, also inside `meta`, `paging` or `links`), or the offset parameter. A next link that leaves the connection's host is refused.
  - Records are read from a bare list, or from `data`, `results`, `items`, `records`, `content`, `elements` or `value`. A response of one object is read as one record.
  - It stops at `max_records` or after 200 pages, within a 3-minute budget. A read that stopped early says `TRUNCATED` and which cap it hit.
  - Each page is capped at 16 MiB. Redirects are followed on the same host only, up to 5.
  - Rows are the records as the API returns them. The columns are the union of the fields seen across the rows.
  - An empty result is reported as `Success=false`: `<system> connector reached … and received no records`.
- **Explore** needs an API description. Without one it says that these systems share no catalogue API and that FACE does not guess where a vendor publishes one.
- **Sample** reads the first rows of a collection that Explore listed, when the API description declares a limit parameter for it. Default 10 rows, at most 1,000. A sample above the maximum the description declares is refused, not cut.

## Explore from an API description

Declare where the system publishes its API description in `openapi_url` (also read as
`openapiUrl` and `api_description_url`). It must be an OpenAPI 3.x or Swagger 2.0 document,
in JSON or YAML, at most 8 MiB.

- The address is an `https://` URL **on the same host as `base_url`**, or a path relative to `base_url`. The request carries the connection's credential, so it goes only to the host the connection names. An `http://` address with an `https://` base is refused.
- Explore lists each `GET` path that returns a collection, up to 500, as an endpoint dataset. Paths that take a path parameter (one record) or return a single object are not listed, and the message counts them.
- Columns are the properties of the response schema: what the API declares, not observed data. Nothing was read or counted.
- Properties marked `writeOnly` or with a password format are treated as masked and left out of a sample.
