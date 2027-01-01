---
type: Guide
title: "Query the quickstart data"
description: "You query BARN tables with any PostgreSQL client. The gateway is read-only: every write is refused. See the SQL gateway reference for the protocol, tokens and limits."
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Start here"
x-runink-order: 70
resource: "https://docs.runink.org/barn/user-guide/query-the-quickstart-data"
---

# Query the quickstart data

> **Next release.** This page describes what the SQL gateway does with the quickstart tables. It is tested in-memory and against a workstation object server, not against a deployed quickstart BARN: no gateway for it exists in a cluster yet.

You query BARN tables with any PostgreSQL client. The gateway is **read-only**: every write is refused. See the [SQL gateway reference](/barn/developer-guide/sql-gateway-reference) for the protocol, tokens and limits.

## Connect

The database is `barn`, the schema is the tenant, `quillmere`, and the user and password are a short-lived token (see [Access and credentials](/barn/admin-guide/access-and-credentials)). TLS is required.

## Two kinds of column

A BARN table is served as a relation with seven **fixed columns**: `key`, `op`, `ts`, `ver`, `ord`, `payload` (jsonb) and `payload_raw` (bytea).

A table that has rows in the tenant's `meta.columns` table is also served with its **declared columns**, after the fixed ones, read out of the JSON payload with the declared type:

| Declared type | Served as |
| --- | --- |
| `text`, `date` | text |
| `integer` | 64-bit integer |
| `numeric(p,s)`, `double precision` | double precision (a float: exact decimal precision is not kept at SQL level) |
| `boolean` | boolean |
| `timestamptz` | timestamp with time zone |
| `text[]` | jsonb |

A value that does not fit its declared type is NULL, never a guess. A declared column whose name equals a fixed column (`key`, `op`, `ts`, `ver`, `ord`, `payload`, `payload_raw`) is not added: the fixed column wins. A table with no descriptor keeps the seven fixed columns only.

## Examples

Table names contain a dot, so quote them.

```sql
-- the first shipments, with typed columns
SELECT shipment_id, status, transport_mode, planned_delivery_at, weight_kg, pallets, requires_reefer
FROM quillmere."ops.shipments"
LIMIT 10;

-- the same table through its JSON payload
SELECT key, payload->>'status' AS status
FROM quillmere."ops.shipments"
LIMIT 10;

-- claims by status
SELECT status, count(*), sum(claimed_amount)
FROM quillmere."ops.claims"
GROUP BY status;

-- how the tables join: every foreign key
SELECT payload->>'table' AS child, payload->>'ref_table' AS parent
FROM quillmere."meta.relationships"
ORDER BY child;
```

A statement reads one BARN table, so there are no joins between tables; `meta.relationships` tells you which columns relate so you can run one query per table. See the [SQL gateway reference](/barn/developer-guide/sql-gateway-reference) for what a statement may do.

## Limits

A scan stops at a row cap and refuses to read past a byte limit (defaults: 100,000 rows and 128 MiB, set by the operator). The largest quickstart table, `ops.asset_readings`, has 12,124 rows, well inside both.
