---
type: Quickstart
title: "Files connector (type files)"
description: "Connect a folder of files (type files): S3-compatible storage, GCS, SFTP or SharePoint; settings, credentials, the Console steps, which formats are read as tables or as text, and the limits"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/files/files/"
---

# Files connector (type files)

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `files` (`file` and `sftp` resolve to it). One connection reads many files under a bucket and prefix, or under an SFTP directory or a SharePoint folder. It asks where the files are first, because where decides the credentials. What the files are is read from the files.

The connection only reads. It does not write, and it does not index documents itself: turning documents into knowledge is done by the knowledge service, which lists and reads through the connection.

## Providers

`provider` picks the backing store. Only these are read:

| `provider` | Reads | Settings it uses | Credentials |
| --- | --- | --- | --- |
| `s3` (also `minio`, `objectd` and other S3-compatible spellings) | the S3 API | `bucket`, `prefix`, `region`, `endpoint`, `use_tls` | `access_key`, `secret_key` (`session_token` optional) |
| `gcs` | the GCS API | `bucket`, `prefix` | `service_account_json`, or GCS HMAC `access_key` and `secret_key` (read through Google's S3-compatible endpoint, always TLS) |
| `sftp` | an SFTP server | `host`, `port` (22), `username`, `host_key`, `prefix` (the directory the connection may read) | `password`, or `private_key` with an optional `private_key_passphrase` |
| `sharepoint` | one SharePoint Online site's default document library, through Microsoft Graph | `site_url`, `tenant_id`, `client_id`, `prefix` (the folder) | `client_secret` |

`azure` and `host` (a path on the runner) are refused when you test, with a sentence saying so, before anything is dialled. A path on the runner is refused on purpose: reading the runner's own filesystem from a form field would let anyone who can edit a connection read it.

Other settings in the catalogue for this type: `file_path`, `has_header`, `delimiter` (for delimited text), and `account`.

### SFTP needs a pinned host key

Without `host_key` the connection is refused before anything is dialled. Give the server's public key as a `known_hosts` line, a public key line, or its `SHA256:` fingerprint (what `ssh-keygen -lf` prints); several may be given, one per line. There is no "accept any key" mode and no trust on first use. `host_key` is a property, not a catalogue column.

### SharePoint limits

- Only the site's default document library is read, and the site is named by its URL.
- It signs in as an app registration with a client secret (application permissions). The app needs admin-consented `Sites.Read.All` or `Files.Read.All`, or `Sites.Selected` granted on the site.
- National clouds are not configurable. Certificate credentials and delegated (user) sign-in are not supported.

## Transport security

- A `site_url` must be `https`.
- On S3, an `endpoint` with no scheme needs `use_tls` on, or write it as `https://...`. An `http://` address anywhere in the settings is refused.
- A private CA for an S3 or GCS endpoint goes in the `ssl_ca_pem` property and must hold only the CA's public certificate. A private key in it is refused.
- SFTP is encrypted by construction. It needs `host_key`, a username and a password or private key.

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Files, documents & media**, select **Files**.
3. **Details:** give it a **Connection name** and **Environment**, choose the **Provider**, and fill in that provider's fields (the form narrows to them). Set **First row is a header** and **Delimiter** if the files are delimited text. For SFTP also enter the **SFTP host key**. Enter the credentials the provider needs.
4. **Runner:** keep the Runink managed runner, or choose a registered runner that can reach the store.
5. **Review:** keep **Test after saving** ticked and select **Test & save**.

The test proves the bucket (or the SharePoint site, or the SFTP directory) is reachable with these credentials. It does not read a file.

## What FACE reads

**Scope.** The `prefix` is a boundary. A connection scoped to `contracts/` cannot be made to read `payroll/`; a key outside the prefix, or with a `..` segment, is refused.

**Tables.** A file with one of these extensions is read as a table:

| Extension | Format |
| --- | --- |
| `.csv` | comma-delimited |
| `.tsv`, `.tab` | tab-delimited |
| `.xlsx`, `.xlsm` | workbook, one dataset per sheet, named `<key>#<sheet>` |
| `.parquet` | Parquet |

EDI interchanges (`.edi`, `.x12`, `.edifact`, and others recognised by content) are read as tables of orders, ship notices or invoices; fetch the key, or `<key>#lines`, to read one table.

A spreadsheet or CSV declares no column types, so none are shown.

**Documents.** For knowledge indexing the text of Markdown (`.md`, `.markdown`, `.mdx`), plain text (`.txt`, `.text`, `.log`), HTML and `.docx` is read. PDF text extraction is not available for this path in this build: the file is listed and reported as left out, with that reason. A file with no extension, or any other extension, is listed and left out rather than guessed at.

**Limits.**

- A listing returns at most 1000 objects.
- Discovery reads the columns of the first 25 table files. A delimited file's header is read from its first 64 KiB; a workbook or Parquet file is read whole for its columns, up to 32 MiB.
- A table read is capped at 10,000 rows and 64 MiB read. A workbook is a zip read whole, so one over the byte cap is refused rather than cut.
- A document read is refused over 20 MiB by default.

## See also

**Object store** (one object read as a table), **Excel** (one workbook), and **BIM / CAD plans**, which uses the same location settings for site-plan drawings.
