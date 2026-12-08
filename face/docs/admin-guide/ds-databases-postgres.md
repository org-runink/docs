---
type: Quickstart
title: "PostgreSQL"
description: "Connect a PostgreSQL database (type postgres): settings, the password credential, the Console steps, what discovery and a fetch read, and the TLS rule"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/databases/postgres/"
---

# PostgreSQL

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `postgres` (the spelling `postgresql` resolves to it). FACE reads a PostgreSQL database with a login you create for it. It only reads.

## Settings and credentials

Settings are ordinary fields on the connection. The password is a credential: it is sealed when you save and no call returns it.

| | Names |
| --- | --- |
| Settings | `host`, `port` (5432 when empty), `database`, `username`, `ssl_mode` |
| Credentials | `password` |

## Before you connect

Create a role that can log in and give it `SELECT` on the schemas FACE should see. The catalogue FACE reads is permission-filtered, so FACE lists only what this role can see.

```
CREATE ROLE face_reader LOGIN PASSWORD '<password>';
GRANT USAGE ON SCHEMA <schema> TO face_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA <schema> TO face_reader;
```

## Transport security

FACE does not save, or test, a database connection that can send data unencrypted.

- `ssl_mode` must be stated as `require`, `verify-ca` or `verify-full`. The Console offers only these three, with `require` selected.
- `disable`, `allow` and `prefer` are refused. `allow` and `prefer` fall back to cleartext without telling anyone.
- `require` encrypts but does not check the server certificate. Use `verify-ca` or `verify-full` when the server's certificate is from a CA your runner trusts.
- A username and the `password` credential are required.
- Turning certificate checks off (`insecure_skip_verify`) is refused.

If you save a connection with a problem, FACE answers "this connection cannot be saved without its security settings" and lists each one.

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Warehouses & databases**, select **PostgreSQL**.
3. **Details:** give it a **Connection name** (the **Id** follows the name), an **Environment** (for example `dev`, `staging` or `prod`), then **Host / endpoint**, **Port**, **Database name**, **User** and the **Ssl mode**. Enter the **Password** under **Credentials**.
4. **Runner:** keep the Runink managed runner, or choose a registered runner that can reach the database. Every test and read of the connection runs on the runner you pick; if that runner cannot run it, the action is refused and never run somewhere else.
5. **Review:** check the values. **Credentials** reads **none entered** until a password is typed. Keep **Test after saving** ticked and select **Test & save**.

The connection appears in the list with a **credential stored** chip. That chip means a bundle is stored. It does not mean the password works: the test does that. A passing test means the database answered; it does not mean data was read.

To change the password later, use the connection's rotate action. Leaving the credential fields blank on an edit keeps the stored password.

## What FACE reads

**Discovery** lists tables and views from `information_schema` (up to 500 datasets), with:

- declared primary and foreign keys, read from `pg_catalog` because `information_schema` returns no constraints to an ordinary SELECT-only role;
- every `COMMENT ON` text of a table, view or column, as the dataset's and field's description;
- each view's definition (`pg_get_viewdef`, cut to a fixed length, with the cut reported).

Partitions and relations that an extension owns are not listed as datasets, and discovery says how many it left out. A comment or definition that could not be read is reported as unknown, not as missing.

**A fetch** samples the database in a read-only session (`default_transaction_read_only=on`, set by the server). For each connection it samples at most 40 tables, in schema-then-name order, up to four at a time, with at most 385 rows per table. Views count among the tables. If a database holds more than 40 tables the rest are not sampled, so put what you want read in a schema the login can see and keep the rest out of it.

Row counts shown from the catalogue are the planner's estimate, stated as an estimate, because FACE does not count rows in your database.

## Data listener

A PostgreSQL connection can also feed a data listener through a change-event ledger table. See [Event listeners](/face/admin-guide/data-sources-event-listeners).

## Troubleshooting

| You see | Cause |
| --- | --- |
| `ssl_mode is not set: set it to require, verify-ca or verify-full` | the setting is empty or a cleartext mode |
| the test fails naming `ssl_mode` | the server has TLS off; turn it on at the server. FACE will not fall back to cleartext |
| fewer tables than you expect | the login lacks `USAGE` or `SELECT`; the catalogue is permission-filtered |
| "refused" on a runner | the runner is not registered, not connected or revoked; pick another on the **Runner** step |
