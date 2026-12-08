---
type: Guide
title: "Files and object storage"
description: "How FACE reads files and your own cloud buckets: the Object Store, Files and Excel workbook cards, the S3, GCS, SFTP and SharePoint locations, supported formats including EDI, read bounds, and what Test, Explore and a read do."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/files-object-storage/"
---

# Files and object storage

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE reads files in your own storage. Every read is streamed and bounded, and a clipped
read is always marked as truncated. Add a source in **Settings > Integrations > Data
sources** with **New connection**. Three cards cover this area:

| Card | Type | What it is for |
| --- | --- | --- |
| **Object Store** | `objectstore` | One bucket or container. A read takes **one object**, named by its key. |
| **Files** | `files` | Many files under a bucket, folder or library, listed and read one by one. The location is a **Provider**: Amazon S3 / S3-compatible, Google Cloud Storage, SFTP or SharePoint. |
| **Excel workbook** | `excel` | One `.xlsx` workbook, read from an address. |

See [Connections and credentials](/face/admin-guide/data-sources-connections) for the wizard, the credential bundle and the security
rules. A BIM / CAD plans connection uses the same locations as **Files**.

## Summary

| Source | Test | Explore | Read |
| --- | --- | --- | --- |
| Object Store (S3, GCS) | Live: bucket exists and is visible | Yes: lists files and the columns of table files | One object, by key |
| Object Store (Azure) | Live: container properties | No catalogue | Not available: no Azure listing or read path is wired |
| Files (S3, GCS, SFTP) | Live | Yes | List files, read a table or a document |
| Files (SharePoint) | Live | No catalogue: a library is documents, not tables | List files, read documents |
| Excel workbook | Live: opens the workbook | Yes: sheets and header rows | One sheet |

A fetch (**Ask**, **Briefs**) does not read an Object Store, Files or BIM / CAD connection:
the message says so, for example `an object-store connection reads one object by key and a
fetch names no key, so there is nothing for it to read`. A Files connection's documents are
indexed for search with **Index documents** instead (`KnowledgeService.IngestConnection`,
which lists up to 200 objects by default and at most 5,000). An **Excel workbook**
connection is read by a fetch, as the sheet it names.

On a trial, Google Cloud Storage (Object Store or Files with provider Google Cloud Storage)
can be connected, up to 3 data sources in all. See [Access and trial](/face/admin-guide/access-and-trial).

## Formats and read bounds

| Bound | Default | Meaning |
| --- | --- | --- |
| Bytes read | 64 MiB | A ceiling on what is read from the source, including a single pathological line |
| Rows kept | 10,000 | A ceiling on what is returned |

When a bound is reached the message ends with `TRUNCATED: <reason>`, for example `row limit
10000 reached`. A `.xlsx` workbook is a zip file that must be read whole, so one larger
than the byte ceiling is refused, not cut.

FACE takes the format from the file name's extension.

| Format | Extension | Read as |
| --- | --- | --- |
| Delimited text | `.csv`, `.tsv`, `.tab` | A table. The first row is the header unless `has_header` is `false`. The `delimiter` property overrides the comma (`\t` or `tab` for a tab). |
| Workbook | `.xlsx`, `.xlsm` | A table per sheet. Name a sheet with `<book>.xlsx#<sheet>`; without one, the first sheet. |
| Parquet | `.parquet` | A table, read from its footer in batches of 256 rows. A file larger than the byte ceiling is refused with `parquet file is … bytes, beyond the …-byte ceiling`. |
| EDI | `.edi`, `.x12`, `.edifact`, or any file that starts with an X12 `ISA` or an EDIFACT `UNA` or `UNB` segment | Tables. X12 850 purchase orders, 856 ship notices, 810 invoices and 997 acknowledgements; EDIFACT ORDERS, DESADV and INVOIC. The key alone reads the `headers` table; `<key>#lines` (or `#parties`, and the other table names) reads that table. A file larger than 64 MiB is refused, not cut. |
| Documents | `.md`, `.markdown`, `.txt`, `.html`, `.htm`, `.docx` | Text. A read returns the first 64 KiB of text and says when it was cut. |

A PDF is listed but not read: this build has no PDF text extraction, and the message says
so. A file with no extension that is not EDI is listed and left out, not guessed at.

## Object Store (S3, GCS, Azure Blob)

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| **Provider** | `provider` | `s3`, `gcs` or `azure`. Aliases such as `minio`, `ceph`, `aws`, `gcp` and `azblob` are normalised. It is required, and an unknown provider is refused. |
| **Bucket** | `bucket` | The bucket, or the container for Azure. Required. |
| **Prefix** | `prefix` | An optional key prefix that scopes the connection. A key outside it is refused. |
| **Region** | `region` | S3 region |
| **Endpoint** | `endpoint` | An S3-compatible endpoint (MinIO, Ceph, your own object store). Empty means AWS S3 over TLS. For GCS or Azure, a custom service endpoint. It must be `https://`. |
| **Account** | `account` | The Azure storage account name. Required for Azure. |
| **Use TLS** | `use_tls` | Whether an S3-compatible `endpoint` written without a scheme uses TLS. A scheme on `endpoint` wins. A bare `host:port` with `use_tls` off is refused. |

The property `ssl_ca_pem` takes the public certificate of a private CA, so a store with a
certificate from your own CA can be verified. It is not a secret, and a private key in it
is refused.

Credentials:

| Provider | Keys |
| --- | --- |
| S3 | `access_key` and `secret_key` (also `aws_access_key_id` and `aws_secret_access_key`), optional `session_token` |
| GCS | `service_account_json` (also `credentials_json`, `google_credentials`). It may be left out only when a custom `endpoint` is set. |
| Azure | `account_key`, or `sas_token`, or `connection_string` |

Internal addresses are allowed by default, because an S3-compatible store often runs on your
own network. Set the property `allow_internal_network` to `false` to refuse them.

- **Test** has a 10-second budget and runs one live call: S3 bucket exists, GCS bucket attributes, or Azure container properties. The messages tell `does not exist, or these credentials cannot see it` apart from `cannot reach`.
- **Read** takes **one object**. The query is the object key, and `prefix` is prepended when the key does not already start with it. S3 and GCS are read. Azure is not: the message says `listing and reading Azure Blob objects is not wired`.
- **Explore** lists the files under the prefix, up to 500, as datasets named by their key, with size and last-modified time. For the first 25 table files (CSV, TSV, workbook, Parquet) it also reads the column names: from the header row, or for Parquet and workbooks from the file. A CSV and a spreadsheet declare no types, so no column carries one. A workbook is one dataset per sheet, named `<key>#<sheet>`. For Azure, Explore says no catalogue is available.

## Files

The **Files** card has one **Provider** choice, and the form shows only that provider's
fields. The first row of delimited files is a header by default (**First row is a
header**); the **Delimiter** field sets a separator other than the comma.

| Provider | Settings | Credentials |
| --- | --- | --- |
| Amazon S3 / S3-compatible | `bucket`, `prefix`, `region`, `endpoint`, `use_tls` | `access_key`, `secret_key` |
| Google Cloud Storage | `bucket`, `prefix` | `access_key`, `secret_key`: a GCS HMAC key pair, read over Google's S3-compatible endpoint. A connection written with `service_account_json` is read natively too. |
| SFTP | `host`, `port` (default `22`), `username`, `prefix` (the directory the connection may read), `host_key` | `password` or `private_key` (with `private_key_passphrase` when the key is encrypted) |
| SharePoint | `site_url`, `tenant_id`, `client_id`, `prefix` (a folder in the library) | `client_secret` |

Azure and a path on the FACE host are not providers of a Files connection: the connector
refuses them with `Nothing was dialled`.

- **Test** is live for every provider: S3 or GCS bucket check, an SFTP login and a directory read, or a SharePoint sign-in and a read of the site's library.
- **Read.** An empty query lists the files, up to 1,000, and says when the list was cut. A key that names a table file (`.csv`, `.tsv`, `.xlsx`, `.xlsm`, `.parquet`) is read as a table. EDI is read as tables. A document is read as text. A read refuses a key outside the connection's `prefix` and a file over the 20 MiB read limit.
- **Explore** (S3, GCS, SFTP) lists up to 500 files as datasets, and reads the columns of the first 25 table files, as for an Object Store. For SharePoint, Explore says no catalogue is available: a library is documents, not tables. Run **Index documents** as a dry run to list what would be indexed.
- **Index documents** reads the supported document formats into FACE's search index. A re-run skips files whose ETag has not changed.

### SFTP

- **A pinned host key is required.** `host_key` is a property, and FACE refuses to log in without it, so the login never goes to an impostor. Give a `known_hosts` line, a public key line (`ssh-ed25519 AAAA…`) or the `SHA256:` fingerprint as `ssh-keygen -l` prints it. A host that presents any other key is refused with its fingerprint in the message.
- A username and one of `password` or `private_key` are required.
- Connections time out after 15 seconds.
- A path that steps outside the connection's directory (`..`) is refused. Only regular files are read.

### SharePoint

FACE signs in as an Entra ID app registration (client-credentials flow) and reads the
default document library of one site through Microsoft Graph.

- `site_url` must be `https://` and name the site itself, for example `https://contoso.sharepoint.com/sites/Finance`. A URL that points at a page inside a site is refused.
- `tenant_id` is the directory's GUID or its domain. `client_id` is the app's application (client) ID. The secret goes in `client_secret`.
- Put a folder in `prefix` to read only part of the library. A path that steps outside it is refused.
- A listing stops at 50,000 files and says so. A library is read as documents, not as tables.
- Internal addresses are refused by default.

## Excel workbook

| Wizard label | Setting | Meaning |
| --- | --- | --- |
| **Workbook location** | `location` | Where the `.xlsx` file is: `gs://bucket/path/book.xlsx`, `s3://bucket/path/book.xlsx`, `sftp://user@host/path/book.xlsx`, or `attached://<id>` for a workbook attached on the **Ask** input and saved as a data source |
| **Sheet** | `sheet` | The sheet a read takes when none is named. Empty means the first sheet. |
| **First row is a header** | `has_header` | Default on. When off, columns are named `col_1`, `col_2`, … by position. |

A path on the FACE server's own disk is no longer a location: the old `file_path` setting
was removed. A location that carries a password in the address is refused: keep it in the
credential.

The form shows the fields of the transport the address names:

| Scheme | Settings (properties) | Credentials |
| --- | --- | --- |
| `gs://` | `endpoint` (optional) | `service_account_json` |
| `s3://` | `endpoint`, `region`, `use_tls` | `access_key`, `secret_key`, optional `session_token` |
| `sftp://` | `host_key` (required), `username` when not in the address | `password` or `private_key` (and `private_key_passphrase`) |

- **Test** opens the workbook at its location and checks that it exists. The file must end in `.xlsx` or `.xlsm`. For a delimited or Parquet file, use a **Files** connection.
- **Read** takes one sheet. The query names the sheet. An empty query uses the connection's `sheet`, then the first sheet. Rows are decoded one at a time and stop at the 10,000-row cap, and a workbook over 64 MiB is refused.
- **Explore** lists each sheet as a dataset, with its first non-blank row as the column names. A spreadsheet declares no types.
