---
type: Guide
title: "What is BARN"
description: "BARN is the application metastore engine: apps keep their data in sealed BARN tables, no app owns a database."
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Start here"
x-runink-order: 10
resource: "https://docs.runink.org/barn/docs/user-guide/what-is-barn/"
---

# What is BARN

BARN is the **application metastore engine** of the Runink platform. It is where an application keeps its own data: settings, catalogs, business content, logs and state. The data is kept in BARN tables on an object server, and every object is sealed (encrypted) before it is stored.

## In plain words

- **No app owns a database.** An app does not run Postgres or SQLite for its own state. It writes rows to BARN tables. The platform's storage rule is that an app gets no transactional database of its own (the store repository's engineering guide, section 1).
- **Sealed at rest.** There is no switch that turns encryption off. A store without a key refuses to open (`store/rust/appfs/src/lib.rs`).
- **SQL is a view, not the way in.** You can look at BARN with a SQL client, read-only. You cannot write to it through SQL. Writes go through the app that owns the data.
- **History is kept.** A table is versioned. You can read it as it was at an earlier version, until that history is vacuumed.

## Who it is for

| You are | BARN gives you |
| --- | --- |
| An **app developer** | A place for app state that needs no database server, with per-app and per-tenant isolation. See the [concepts](../concepts/) and the developer guide pages. |
| An **operator** | One storage layer to back up, rotate keys on and watch, instead of one database per app. See the admin guide pages. |

## The two layers

| Layer | What it is | Where it is described |
| --- | --- | --- |
| **Storage** | An S3-compatible **object server** (`objectd`). It holds the sealed objects. It supports an atomic "create only if absent" write, and BARN relies on that for all coordination. | Developer guide: tables and groups API |
| **Tables and groups** | A **table** is a versioned key/value table made of immutable data files and a commit log. A **group** commits several tables atomically. Both are sealed. | [Concepts](../concepts/); developer guide: tables and groups API |

There is no database process between the layers. A table is plain objects: `tables/<tenant>/<table>/` holds `data/` files (Avro), a `_log/` of JSON commit entries, and `_checkpoint/` files (`river-rs/crates/runi-barn/src/lib.rs`).

## What BARN is not

- Not a general SQL database: no joins, no multi-table transactions outside a group, no secondary indexes. See [FAQ and limits](../faq-and-limits/).
- Not a data warehouse. It is built for application metadata, not for scanning terabytes.
- Not a place for plaintext. Nothing is stored unsealed.

## Where to go next

1. [Concepts](../concepts/): the words used everywhere else.
3. [FAQ and limits](../faq-and-limits/): what BARN does not do.

BARN is also what TIDDE keeps its own metadata in. The TIDDE pages describe the console features on top of the engine: [Barn in the console](../../../../tidde/docs/user-guide/barn-console/), [Data sources and Test SQL access](../../../../tidde/docs/user-guide/data-sources-and-test-sql-access/) and [Application metadata in BARN](../../../../tidde/docs/developer-guide/application-metadata-appmeta/).
