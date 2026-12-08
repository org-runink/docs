---
type: Quickstart
title: "Logistics API"
description: "Connect a logistics REST API (type logisticsapi): choose the system, resource, site, auth mode, paging and lookback; credentials by auth mode; limits and the https rule"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/logistics/logisticsapi/"
---

# Logistics API

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `logisticsapi` (`logistics` resolves to it). The shared shape for a logistics system of record. New OMS, WHS, TMS, YMS and inventory connections can use it, and it is the type to use when you need a resource, authentication or paging that the single-purpose types do not expose.

The system comes from the connection's `system` setting, not from a default: an empty `system` is a configuration error, because guessing a resource would return a clean, confident, wrong extract.

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `system`, `provider`, `base_url`, `resource`, `site_id`, `auth_mode`, `auth_header`, `auth_url`, `scope`, `page_size`, `max_records`, `lookback_minutes` |
| Credentials | `api_key`, `token`, `password`, `client_secret` (which one is read depends on `auth_mode`) |

| Setting | Meaning |
| --- | --- |
| `system` | `oms`, `wms`, `whs`, `yms`, `tms` or `ims`. It picks the default resource, change parameter and lookback |
| `provider` | vendor dialect: `project44`, `fourkites`, `manhattan`, `blue_yonder`, `ibm_sterling`, `netsuite`, `oracle`, or empty. It changes the change-since and paging parameter names |
| `resource` | the path read under `base_url`. Empty uses the system's default |
| `site_id` | warehouse id, yard id or DC code. Stamped on records that carry none |
| `auth_header` | the header the API key is sent in. Empty means `X-API-Key` |
| `auth_url`, `scope` | the OAuth2 token endpoint and scope, for `oauth2_client_credentials` |
| `page_size`, `max_records`, `lookback_minutes` | see the limits below; 0 or empty means the default |

The non-secret halves of a login (the basic-auth `username`, the OAuth `client_id`) are read from the same credential bundle by the connector; they are not catalogue settings.

Per-system defaults when `system` is set:

| `system` | Default resource | Change-since parameter | Default lookback |
| --- | --- | --- | --- |
| `oms` | `orders` | `updatedSince` | 24 h |
| `wms` | `inventory` | `modifiedAfter` | 4 h |
| `whs` | `receipts` | `modifiedAfter` | 24 h |
| `yms` | `appointments` | `updatedSince` | 12 h |
| `tms` | `shipments` | `updatedSince` | 24 h |
| `ims` | `inventory` | `modifiedAfter` | 4 h |

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** choose the card for the type under **More in the server's catalog** (it is named after the type, or the label the server sends for it).
3. **Details:** give it a **Connection name** and **Environment**, enter the settings above and the `api_key` credential. The **API description URL** field enables discovery.
4. **Runner**, then **Review**: keep **Test after saving** ticked and select **Test & save**.

## Transport security

The base URL (and the OAuth token URL, if any) must be `https`. An `http://` address is refused, and so is a bare host with no scheme, because FACE would dial it unencrypted. Redirects stay on the original host, and FACE applies its shared address policy to the dial. Internal addresses are allowed by default, since a customer's own system on a plant network is ordinary; set the connection property `allow_internal_network` to `false` to tighten that.

## Authentication

`auth_mode` is one of:

| `auth_mode` | Credential read |
| --- | --- |
| `api_key` (default) | `api_key`, sent in the header named by `auth_header` (default `X-API-Key`) |
| `bearer` | `token` |
| `basic` | `username` and `password` |
| `oauth2_client_credentials` | `client_id` and `client_secret`, exchanged at the token URL (`auth_url`, with `scope`); tokens are cached per connection |
| `none` | nothing; only if written down on the connection |

The connection record never holds a secret: credentials are sealed when you save and no call returns them.

## What FACE reads

FACE sends read-only `GET` requests to the vendor's REST API with the stored credential, follows its pages, and returns the vendor's own records. It does not translate them into a canonical schema, rename fields or coerce values: a normaliser that decided what a record looks like would be inventing data. The one field FACE may add is `site_id`, when the connection states a site and the record carries none under any of its usual names.

| Limit | Value |
| --- | --- |
| Page size | 200 by default, at most 1000 (`page_size`) |
| Records per fetch | 5000 by default, at most 50000 (`max_records`); reaching it is reported as truncated |
| Pages followed | at most 200; reaching it is reported as truncated |
| One page | at most 16 MiB; each request times out at 30 seconds; a whole paginated read stops after 3 minutes |
| Lookback | `lookback_minutes`, at most 90 days, sent as the vendor change parameter named above |

A system that answers with no records is reported as such, not as an empty table that reads as success.

**The test** sends one `GET` for one record. It shows that the base URL is reachable, TLS completes, the credential is accepted for this resource and the resource path exists. It does not show that the credential may read any other resource, that a site id is right (FACE only stamps it on records and does not send it to the vendor), or that any records exist in the window.

**The defaults are FACE's, not vendor-verified.** The default resource path, the change-since parameter and the paging parameters are conventional spellings for this kind of system. If a vendor spells its filter differently the server ignores it and answers with its own window, so a fetch may return more than asked for (bounded by `max_records`). A wrong resource path is a 404 whose message names the path FACE tried.

**Discovery.** These systems publish no catalogue, and FACE does not guess where a vendor publishes its API description. Declare it in the `openapi_url` property (the **API description URL** field in the wizard): an `http(s)` URL on the same host as the base URL, or a path under it. FACE then reads that OpenAPI 3.x or Swagger 2.0 document and lists each collection `GET` as a dataset. Remote `$ref`s and other hosts are never followed. Without it, discovery says there is no catalogue. This has been exercised only against generated API descriptions, not a real vendor API.
