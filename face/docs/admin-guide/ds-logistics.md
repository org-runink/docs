---
type: Quickstart
title: "Logistics systems"
description: "The logistics system-of-record connections (OMS, TMS, WHS, YMS, IMS, Inventory and the generic Logistics API): one shared REST connector, how they differ, and where to start"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/logistics/"
---

# Logistics systems

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

All of these are read by one REST connector. They differ only in their default resource, the name of the change-since parameter and how they page, which is data and not seven connectors.

| Connection | Type | Default resource | Scoped by |
| --- | --- | --- | --- |
| **Order management (OMS)** | `oms` | `orders` | |
| **Transport management (TMS)** | `tms` | `shipments` | |
| **Warehouse (WHS)** | `whs` | `receipts` | `warehouse_id` |
| **Yard management (YMS)** | `yms` | `appointments` | `yard_id` |
| **Inventory management (IMS)** | `ims` | `inventory` | |
| **Inventory** | `inventory` | `inventory` | |
| **Logistics API** | `logisticsapi` | chosen by its `system` setting | `site_id` |

Where to start:

- For inventory, use the **Inventory system (IMS)** card under **Logistics systems** in **Settings › Integrations › Data sources**. It writes `ims` or `inventory`, which are one source.
- For the others, the new-connection wizard shows a card named after the type under **More in the server's catalog**.
- For a custom resource, OAuth, basic or bearer authentication, or paging options, use **Logistics API**.

What they share:

- They only read, with `GET` requests.
- The base URL must be `https`.
- The credential is sealed when you save and never returned.
- Records come back with the vendor's own field names and values.
- The default paths and parameter names are FACE's conventions, not verified against a named vendor, and are overridable.
- Discovery needs an `openapi_url` declared on the connection.

Details are on each page.
