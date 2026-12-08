---
type: Quickstart
title: "Snowflake"
description: "Connect a Snowflake account (type snowflake): settings, password or programmatic access token, the Console steps, what discovery reads from INFORMATION_SCHEMA, and the role caveat"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/databases/snowflake/"
---

# Snowflake

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `snowflake`. FACE connects to one Snowflake account and one database, as one user and one role, over the account's own HTTPS endpoint. There is no host to enter: the driver derives `<account>.snowflakecomputing.com` from the account.

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `account`, `warehouse`, `database`, `schema`, `username`, `role` |
| Optional runner-deploy settings | `compute_pool`, `image_repository`, `runner_image`, `network_rule`, `external_access_integration` |
| Credentials | `password` |

The credential is a password, or a Snowflake programmatic access token entered in the password position (FACE also accepts it stored as `pat` or `token`). A connection with neither is refused with a sentence saying so. FACE never reads a secret from the connection record, only from the sealed credential bundle.

A connection with no `database` has nothing to enumerate: discovery reads the catalogue of the database the connection names.

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Warehouses & databases**, select **Snowflake**.
3. **Details:** fill in **Connection name**, **Environment**, **Account**, **Warehouse**, **Database**, **Schema**, **User** and **Role**. Enter **Password / PAT** under **Credentials**.
4. **Runner:** keep the Runink managed runner, or choose a registered runner that can reach Snowflake.
5. **Review:** keep **Test after saving** ticked and select **Test & save**.

The test opens a session and checks that Snowflake answers. It does not read your tables, and it does not prove the role can.

> **Note:** Set **Role** deliberately. Snowflake resolves `INFORMATION_SCHEMA` under the session role. Left blank, the user's default role is used, which may see fewer objects than the role you granted. A role that connects has not proved it can read your tables.

## What FACE reads

**Discovery** reads `INFORMATION_SCHEMA` of the configured database: tables and views with their columns, each column's declared type (including length, precision and scale), and the row count Snowflake keeps for tables. A view has no row count, and FACE reports that as not stated rather than as zero. It also reads:

- primary and foreign keys declared in `TABLE_CONSTRAINTS` and `REFERENTIAL_CONSTRAINTS`, and the constrained columns from `SHOW PRIMARY KEYS`. Snowflake records these constraints but does not enforce them;
- view definitions, and the schemas that exist whether or not this role can see inside them;
- object tags and masking and row access policies, from `SNOWFLAKE.ACCOUNT_USAGE` (`TAG_REFERENCES` and `POLICY_REFERENCES`). That needs access to the `SNOWFLAKE` database (imported privileges, or its database roles `OBJECT_VIEWER` and `GOVERNANCE_VIEWER`). These views lag by up to two hours, and FACE states that lag with the result. A tag is never turned into a personal-data finding.

An empty result is not a finding. It can mean the estate declares nothing, or that this role may not read the view, or that the query did not run. FACE keeps these apart and says which.

**Sampling** of a table reads a bounded sample (`SAMPLE (n ROWS)`), with the table name checked against an identifier allowlist first.

**A fetch** does not use the business-table sweep that PostgreSQL and MySQL use. It runs FACE's built-in Snowflake query template.

## Transport

All traffic goes over HTTPS to Snowflake. FACE applies its shared address policy to every call the driver makes. The cleartext-address and certificate-check rules for other connector types do not apply here, because the connection has no address setting that could say otherwise.

## Running a FACE runner inside Snowflake

The optional `compute_pool`, `image_repository`, `runner_image`, `network_rule` and `external_access_integration` settings are used only when you deploy a runner into Snowflake container services. For a deploy, the password must be a programmatic access token (or the bundle may also hold a `private_key`). See [Runners](/face/admin-guide/data-sources-runners) under data sources.
