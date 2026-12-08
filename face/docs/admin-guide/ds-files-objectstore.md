---
type: Quickstart
title: "Object store"
description: "Connect a customer's own S3-compatible or Google Cloud Storage bucket (type objectstore): settings, credentials, the Console steps, what is read as a table, and why Azure Blob is not read"
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/files/objectstore/"
---

# Object store

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Type `objectstore`. A customer's own bucket: Amazon S3 or any S3-compatible endpoint (`s3`; `aws`, `minio`, `ceph` and `objectd` resolve to it), Google Cloud Storage (`gcs`), or Azure Blob (`azure`). `provider` decides which client is used, so these are one connector and not three.

For a whole folder of mixed files, use **Files** instead. Object store addresses one object at a time.

## Settings and credentials

| | Names |
| --- | --- |
| Settings | `provider`, `bucket` (the container, for Azure), `prefix`, `region` (S3 only), `endpoint`, `account` (Azure only), `use_tls` |
| Credentials | S3: `access_key`, `secret_key`, `session_token` (optional). GCS: `service_account_json`. Azure: `account_key` or `sas_token` |

- `endpoint` empty means AWS S3 proper. Set it for a private S3-compatible store.
- `use_tls` says whether a bare `host:port` endpoint speaks TLS. A URL's own scheme decides when you write one. Public S3 needs it on.
- For a private certificate authority, put the CA's public certificate in the `ssl_ca_pem` property. A private key there is refused.
- The GCS client is given a read-only scope. Every call FACE makes against a bucket is a read.

## Transport security

An endpoint must not be cleartext. On S3, an `endpoint` with no scheme needs `use_tls` on, or write `https://...`. An `http://` endpoint is refused for every provider.

## What works for which provider

| | S3 and S3-compatible | GCS | Azure Blob |
| --- | --- | --- | --- |
| Test | yes: the bucket exists and the credentials can see it | yes | yes: the container is reachable |
| Discovery, sampling, reading | yes | yes | **not available** |

For Azure the test reaches the container, but listing and reading Azure objects is not wired, and FACE says so rather than pretending: discovery returns no catalogue for it and a read is refused with that sentence.

## Create it in the Console

1. Open **Settings › Integrations › Data sources** and select **New connection**.
2. **Source:** under **Warehouses & databases**, select **Object Store**.
3. **Details:** give it a **Connection name** and **Environment**, then **Provider**, **Bucket**, **Prefix**, **Region**, **Endpoint**, **Account** and **Use TLS** as the provider needs, and the **Access key** and **Secret key** under **Credentials**.
4. **Runner:** keep the Runink managed runner, or choose a registered runner.
5. **Review:** keep **Test after saving** ticked and select **Test & save**.

## What FACE reads

**Discovery** lists the bucket under the prefix. Every object is a dataset. For up to 25 table files the columns are read as well.

**Reading** takes the object key as the query. A relative key has the connection's prefix applied. The format comes from the extension: `csv`, `tsv`, `json`, `jsonl`, `txt`, `html`, `parquet`, or a workbook (`xlsx`, `xlsm`; `<key>#<sheet>` picks a sheet). EDI is also recognised by content, and `<key>#<table>` picks one of its tables.

The read is streamed, not loaded whole: only the part that fits the row and byte ceilings (10,000 rows, 64 MiB read by default) is held. Parquet is read with ranged requests. A workbook is a zip that must be read whole, so one over the byte ceiling is refused rather than cut.
