---
type: Quickstart
title: "Excel"
description: "Connect one Excel workbook (type excel) from gs://, s3://, sftp:// or an Ask attachment: the location, sheet and header settings, credentials, the Console steps, and the limits"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/files/excel/"
---

# Excel

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `excel` (`xlsx` and `spreadsheet` resolve to it). FACE reads one workbook, `.xlsx` or `.xlsm`, from a location. It used to read a path on the server's own disk; that mode is gone, because nothing could put a workbook there and a form field that names a server path lets someone read the server's files.

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `location`, `sheet`, `has_header` |
| Properties for the transport | `endpoint`, `region`, `use_tls` (S3); `host_key`, `username` (SFTP) |
| Credentials | `service_account_json` (`gs://`); `access_key`, `secret_key`, `session_token` optional (`s3://`); `password` or `private_key` with `private_key_passphrase` optional (`sftp://`) |

`location` is one of:

| Form | Transport |
| --- | --- |
| `gs://bucket/key.xlsx` | Google Cloud Storage. The `endpoint` property is optional |
| `s3://bucket/key.xlsx` | S3 or an S3-compatible store. Set `endpoint`, `region` and `use_tls` for a non-AWS store |
| `sftp://[user@]host[:port]/path/book.xlsx` | SFTP. The `host_key` property is **required**; the username comes from the URL or the `username` property |
| `attached://<id>` | a workbook you attached in Ask and saved as a data source, kept in FACE's own per-tenant store |

The location's scheme picks the transport. The read goes through the same clients as **Files**, so the address policy, TLS and credential handling are the same.

`sheet` is the sheet read when a fetch names none. Empty means the first sheet. `has_header` says whether the first row is a header.

## Transport security

The location's transport is judged like any other: an S3 endpoint with no TLS is refused, an SFTP location needs a pinned `host_key`, a username, and a password or private key. An `http://` address anywhere is refused.

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Files, documents & media**, select **Excel workbook**.
3. **Details:** give it a **Connection name** and **Environment**, enter the **Workbook location**, optionally the **Sheet**, and set **First row is a header**. Enter the credentials for the location's transport.
4. **Runner**, then **Review**: keep **Test after saving** ticked and select **Test & save**.

## What FACE reads

Each sheet is a dataset, and its first non-blank row is its header. Discovery reads that row and nothing below it. A read or sample takes one sheet: the one named in the request, else the `sheet` setting, else the first.

A workbook is a zip whose directory is at the end, so it is read whole, bounded by the byte ceiling (64 MiB by default), and a workbook over it is refused rather than cut. Rows are decoded one at a time and decoding stops at the row cap (10,000 rows by default).
