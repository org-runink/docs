---
type: Quickstart
title: "File connectors"
description: "The file connectors: Files, Excel workbook and Object store, and the legacy Document type that has no connector"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/files/"
---

# File connectors

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

| Connection | Type | What it reads |
| --- | --- | --- |
| **Files** | `files` | many files under a bucket and prefix, an SFTP directory or a SharePoint folder; tables and text documents |
| **Excel** | `excel` | one workbook (`.xlsx` or `.xlsm`) from `gs://`, `s3://`, `sftp://` or an Ask attachment |
| **Object store** | `objectstore` | one object of a customer's S3-compatible or GCS bucket, read as a table; Azure Blob is reachable but not read |
| **Document (legacy type)** | `document` | nothing: the type has no connector |

In the Console these are under **Files, documents & media** (Files, Excel workbook, BIM / CAD plans, Video Stream, Webpage) and **Warehouses & databases** (Object Store), in **Settings › Integrations › Data sources**. The legacy Document type is not offered there.

All of them only read, and all of them refuse an unencrypted address. See each page for its settings.
