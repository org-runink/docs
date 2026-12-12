---
type: Guide
title: "The quickstart data"
description: "The quickstart BARN holds Quillmere Freight Lines, a made-up freight company, as BARN tables. The data is the committed quickstart of the FACE product: customers, warehouses, orders, shipments, vehicles, claims, and a second"
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Start here"
x-runink-order: 60
resource: "https://docs.runink.org/barn/user-guide/quickstart-data"
---

# The quickstart data

> **Next release.** Everything on this page is what the seeder loads. It has been checked against a real object server on a workstation, not in a cluster.

The quickstart BARN holds **Quillmere Freight Lines**, a made-up freight company, as BARN tables. The data is the committed quickstart of the FACE product: customers, warehouses, orders, shipments, vehicles, claims, and a second schema for returns and cross-border trade. All names and contacts are fictional (`.invalid` domains).

## Layout

| Part | Value |
| --- | --- |
| Barn tenant | `quillmere` (the SQL schema) |
| Table name | `schema.table`, for example `ops.shipments`. The name contains a dot, so a SQL client must quote it |
| Row key | the primary-key values joined by `|`, for example `SHP-1|2` for a composite key |
| Row payload | the row as JSON: column names as in the source, numbers as numbers, NULL as null |
| Bucket | `quillmere-tables` |

A table that already has a commit is left alone, so loading twice writes nothing the second time.

## The `ops` schema (35 tables, 45,276 rows)

| Area | Tables (rows) |
| --- | --- |
| Customers and sites | customers (7), customer_sites (18) |
| Network | warehouses (4), yards (4), docks (9), transfer_hubs (9) |
| Catalogue and suppliers | items (38), suppliers (8), supplier_items (26) |
| Orders | orders (4,764), order_lines (7,824) |
| Fleet | vehicles (49), vehicle_shifts (270), vehicle_positions (1,728) |
| Sites and equipment | site_assets (51), asset_channels (183), asset_readings (12,124), maintenance_work_orders (391) |
| Shipments | shipments (3,351), shipment_legs (3,663), reefer_readings (2,632), temperature_excursions (31) |
| Inventory | inventory_positions (64), reorder_policies (54), replenishment_orders (1,066) |
| Routing | route_plans (172), route_stops (757), route_plan_revisions (20) |
| Finance and claims | freight_invoices (3,308), claims (235), claim_evidence (822), claim_messages (712), remediation_orders (56) |
| Yard | yard_moves (418), gate_events (408) |

## The `recovery` schema (19 tables, 625 rows)

goods (16), mode_rules (20), facilities (9), consignments (28), consignment_items (95), legs (56), sensor_readings (159), incidents (14), declarations (71), loss_claims (4), reverse_orders (12), custody_events (61), disposal_certificates (9), environmental_report (8), trade_measures (7), trade_suppliers (9), trade_providers (8), trade_lanes (30), trade_responses (9).

## Descriptor tables

Two tables describe the data itself, so a client does not have to parse SQL:

- **`meta.columns`** (568 rows): for every column of every table its ordinal, name, exact declared type (for example `numeric(12,2)`, `timestamptz`) and primary-key position. The gateway uses it to serve typed columns: see [Query the quickstart data](/barn/user-guide/query-the-quickstart-data).
- **`meta.relationships`** (56 rows): every foreign key: the table, its columns, the table it points to and that table's columns. Joins are not done by BARN; this is how a tool or a person finds which tables join.

## Objects

Three buckets hold files, loaded one to one from the same sources:

| Bucket | Files | What |
| --- | --- | --- |
| `quillmere-claims` | 10 | claim documents |
| `quillmere-edi` | 191 | EDI messages |
| `quillmere-exports` | 1 | the finance export |

## What it is not

It is demo data. Do not build on its values, and do not mix it with real data: the quickstart BARN is a separate store from TIDDE's application metastore.
