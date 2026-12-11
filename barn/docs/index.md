---
type: Guide
title: "Runink BARN Documentation"
description: "Runink BARN documentation: the application metastore engine, with the User, Developer and Admin guides."
tags: [barn, overview]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/barn/"
---

![BARN: a puppy on a stack of three servers](../_brand/runink_BARN.png)

# Runink BARN Documentation

*Runink BARN documentation: the application metastore engine, with the User, Developer and Admin guides.*

The Runink BARN documentation home page.

**Runink BARN** is the application metastore engine of the Runink platform: apps keep their data in sealed, versioned BARN tables on an object server, no app owns a database. TIDDE is built on it; its console pages are in the [TIDDE documentation](../../tidde/docs/user-guide/overview/).

- **User guide**: What BARN is, its concepts and the limits.
- **Developer guide**: Tables and groups, and migrations.
- **Admin guide**: Running a node, backup and restore, upgrading and verifying a release, and securing it.
- **Migrating to BARN**: Moving data in from [PostgreSQL](user-guide/migrate-from-postgres/) (including pgvector), [DuckDB](user-guide/migrate-from-duckdb/) and [ClickHouse](user-guide/migrate-from-clickhouse/). Start with [Migrating to BARN](user-guide/migrating-to-barn/).

---

*BARN is open source, licensed under Apache-2.0. © 2026 Runink.*

---

## Documentation

### User guide

1. **[What is BARN](user-guide/what-is-barn/)**: the engine in plain words, who it is for, the two layers.
2. **[Quickstart](user-guide/quickstart/)**: a single-node BARN on one Linux machine, and your first query.
3. **[Concepts](user-guide/concepts/)**: tables, tenants, groups, sealing, tombstones, versions, retention.
4. **[FAQ and limits](user-guide/faq-and-limits/)**: what BARN does not do.

### Developer guide

1. **[Tables and groups API](developer-guide/tables-and-groups-api/)**
2. **[Migrations on BARN](developer-guide/migrations-on-barn/)**
