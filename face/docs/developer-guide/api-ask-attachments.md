---
type: API Reference
title: "Ask attachments"
description: "AskAttachmentService uploads a file attached on the Ask input (spreadsheet, image, video or document) in chunks, and can save a workbook as an Excel data source."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 26
resource: "https://docs.runink.org/face/docs/developer-guide/api/ask-attachments/"
---

# Ask attachments

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

`AskAttachmentService` uploads a file attached on the Ask input into FACE's own per-tenant
documents store. The Ask run then names it in `RunFetchRequest.documents` as
`attached:<attachment_id>`. A spreadsheet is read with the Excel connection's reader (every sheet
a typed table); an image, a video or a document is read as an inline attachment was. The tenant is
the verified session's, never a request field. All five RPCs need a writer, admin or service
account.

Uploads are **chunked unary calls**, not a client stream, because gRPC-web cannot stream from a
browser and one call is bounded by the server's 4 MiB receive limit.

## Summary

| Service | RPC | Kind | Purpose |
| --- | --- | --- | --- |
| AskAttachmentService | **BeginAskAttachment** | Unary | Declare the file: name, size, SHA-256 |
| AskAttachmentService | **PutAskAttachmentChunk** | Unary | Send the next bytes, in order |
| AskAttachmentService | **CommitAskAttachment** | Unary | Check, open and store the file; returns its sheets |
| AskAttachmentService | **DeleteAskAttachment** | Unary | Remove one of the caller's own attachments |
| AskAttachmentService | **SaveAskAttachmentAsSource** | Unary | Save a workbook as an Excel connection |

## The upload sequence

1. `BeginAskAttachment` with `file_name` (the extension decides the format), `size_bytes`, the file's `sha256_hex` and, optionally, `content_type`. The response gives an `upload_id`, `chunk_bytes` (the largest chunk accepted; 2 MiB) and `max_bytes` (the cap in force).
2. `PutAskAttachmentChunk` for each part, with `upload_id`, `offset` (it must equal the bytes received so far) and `data`. The response gives `received_bytes`.
3. `CommitAskAttachment` with `upload_id`. The server checks the size and the digest, re-checks the bytes with a content sniffer (an `.xlsx` is a zip holding `[Content_Types].xml`; a CSV is text), opens the file with the reader the run will use, stores it and returns an `AskAttachment`.

An upload that is not committed within an hour is dropped, and at most four uploads are pending on an
instance at once (`RESOURCE_EXHAUSTED` beyond that).

**Limits.** A spreadsheet (`.xlsx`, `.xlsm`, `.csv`, `.tsv`) may be at most 25 MiB. A video clip may be at most 50 MiB. A file that is not a spreadsheet, an image, a video or a PDF, DOCX or PPTX document is refused with `INVALID_ARGUMENT`, as is an empty file or a malformed `sha256_hex`.

## Messages

### AskAttachment

| Field | Type | Description |
| --- | --- | --- |
| `attachment_id` | `string` | `ask-` followed by 32 hex characters. |
| `file_name` | `string` | The base name the client sent. |
| `format` | `string` | `xlsx`, `csv` or `tsv`. |
| `size_bytes` | `int64` | The stored size. |
| `sheets` | `repeated string` | A workbook's sheet names. The file name for CSV and TSV. |
| `uploaded_at` | `google.protobuf.Timestamp` | When it was committed. |

### DeleteAskAttachment

Request: `attachment_id`. Response: `deleted`, `false` when there was nothing of the caller's to
delete. Only the person who attached a spreadsheet can remove it (`PERMISSION_DENIED`), and a
spreadsheet that has been saved as a data source cannot be removed until that connection is
removed (`FAILED_PRECONDITION`).

### SaveAskAttachmentAsSource

Creates an Excel connection whose location is `attached://<attachment_id>`, through
`ConfigService/CreateConnection`, so every gate a new connection passes applies. Workbooks
(`.xlsx`, `.xlsm`) only: an image, a video or a document is refused with `FAILED_PRECONDITION`.

Request: `attachment_id` and `name` (the connection's name; empty means the file's name). Response:
`connection_id` and `message`. Saving an attachment that is already a source returns the existing
connection id.

## Retention

The file and its record are kept until the uploader removes it (the app calls `DeleteAskAttachment`
when the chip is removed before sending) or deletes their account
(`IdentityService/DeleteAccount` deletes every attachment the account uploaded). A run that read
the file keeps what it read on the run's attachment readings, not the file.
