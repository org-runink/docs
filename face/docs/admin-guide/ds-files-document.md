---
type: Quickstart
title: "Document (legacy type)"
description: "The legacy document type (a bare storage bucket): it has no connector, cannot be tested or read, and is not offered in the Console; use Files instead"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/files/document/"
---

# Document (legacy type)

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `document`. This is an older connection type that FACE still recognises in stored records but cannot read.

## What it holds

| | Names |
| --- | --- |
| Settings | `storage_bucket`, `document_type` (for example `Invoices`, `BOLs`), `filter_prefix` |
| Credentials | none |

That is enough to name a bucket and never enough to open one: there is no provider, region, endpoint or credential field.

## What FACE does with it

- **No connector.** FACE has no connector registered for `document`. Testing it answers that the type is unknown, and a fetch cannot read it.
- **Not offered.** The new-connection wizard only offers types that have a connector, so you cannot create one in the Console.
- **Not removed.** Existing connections keep their stored type.

## What to use instead

Use **Files** (`files`) for a folder of documents and tables in S3, GCS, SFTP or SharePoint, **Excel** for one workbook, or **Object store** for one object. The Files connection asks where the files are, which is what decides the credentials, and reads what the files are from the files.

Files you attach or upload in the Console, for example in Ask, are a separate path and do not need a connection of this type.
