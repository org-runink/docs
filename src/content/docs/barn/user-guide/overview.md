---
type: Guide
title: "Runink BARN Documentation"
description: "Runink BARN documentation: the application metastore engine, with the User, Developer and Admin guides."
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 10
resource: "https://docs.runink.org/barn/user-guide/overview"
---


# Runink BARN Documentation

*Runink BARN documentation: the application metastore engine, with the User, Developer and Admin guides.*

The Runink BARN documentation home page.

**Runink BARN** is the application metastore engine of the Runink platform: apps keep their data in sealed, versioned BARN tables on an object server, no app owns a database, and SQL is a read-only view. TIDDE is built on it; its console pages are in the TIDDE documentation.

- **User guide**: What BARN is, its concepts, the quickstart and the limits.
- **Developer guide**: Tables and groups, sealing, migrations, error codes, SQL, MCP, the graph language and vectors.
- **Admin guide**: Topology, operations, backup and rotation, and the security model.

---

*BARN is proprietary software. © 2026 Runink. All rights reserved.*

---

## Documentation

### User guide

1. **[What is BARN](/barn/user-guide/what-is-barn)**: the engine in plain words, who it is for, the three layers.
2. **[Concepts](/barn/user-guide/concepts)**: tables, tenants, groups, sealing, tombstones, versions, retention.
3. **[Quickstart](/barn/user-guide/quickstart)**: the one-replica demo BARN (next release, not for production).
4. **[The quickstart data](/barn/user-guide/quickstart-data)**: the Quillmere tables and files, with real row counts.
5. **[Query the quickstart data](/barn/user-guide/query-the-quickstart-data)**: read-only SQL with typed columns.
6. **[Troubleshooting](/barn/user-guide/troubleshooting)**: symptoms, causes, fixes.
7. **[FAQ and limits](/barn/user-guide/faq-and-limits)**: what BARN does not do.

### Admin guide

1. **[Topology and objectd HA](/barn/admin-guide/topology-and-objectd-ha)**
2. **[Operating BARN](/barn/admin-guide/operating-barn)**
3. **[Backup, restore and rotation](/barn/admin-guide/backup-restore-and-rotation)**
4. **[Security model](/barn/admin-guide/security-model)**
5. **[Deploy the quickstart BARN](/barn/admin-guide/deploy-the-quickstart-barn)**
6. **[Access and credentials](/barn/admin-guide/access-and-credentials)**

### Developer guide

1. **[Tables and groups API](/barn/developer-guide/tables-and-groups-api)**
2. **[Sealing and keys](/barn/developer-guide/sealing-and-keys)**
3. **[Migrations on BARN](/barn/developer-guide/migrations-on-barn)**
4. **[SQL gateway reference](/barn/developer-guide/sql-gateway-reference)**
5. **[MCP reference](/barn/developer-guide/mcp-reference)**
6. **[Graph language reference](/barn/developer-guide/graph-language-reference)**
7. **[Vectors reference](/barn/developer-guide/vectors-reference)**
8. **[Quickstart seeder reference](/barn/developer-guide/quickstart-seeder-reference)**
9. **[Error codes](/barn/developer-guide/error-codes)**
