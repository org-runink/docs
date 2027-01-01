---
type: Guide
title: "Quickstart seeder reference"
description: "tidde-demo-seed loads FACE's committed Quillmere quickstart into the quickstart BARN. It writes only what the sources hold; a statement or file it does not understand is an error, never skipped."
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Reference"
x-runink-order: 250
resource: "https://docs.runink.org/barn/developer-guide/quickstart-seeder-reference"
---

# Quickstart seeder reference

`tidde-demo-seed` loads FACE's committed Quillmere quickstart into the quickstart BARN. It writes only what the sources hold; a statement or file it does not understand is an error, never skipped.

## Commands

| Command | Does |
| --- | --- |
| `objects --source DIR [--dry-run]` | places the files of DIR in the `quillmere-*` buckets, one to one. A file name is `<bucket>.<key with / as __>`. An object already present is left as is |
| `configmap --face DIR --pin SHA [--name N] [--namespace NS]` | renders the ConfigMap of the object files (default name `quillmere-seed`) |
| `sqlmap --face DIR --pin SHA [--name N] [--namespace NS]` | renders the ConfigMap of the quickstart SQL, gzipped and byte-for-byte reproducible (default `quillmere-sql`) |
| `tables (--sql DIR \| --sql-gz FILE) [--tenant T] [--dry-run]` | loads the tables. `--dry-run` prints the table count, the row count and the rows per table, and writes nothing |

Exit 0 is done, 1 is a failure, 2 is bad usage. Output is one JSON event per line with a code, names and counts, never a secret.

## What `tables` writes

- one BARN table per `schema.table` of the SQL, in tenant `quillmere` (or `--tenant`);
- one row per `INSERT` row, keyed by the primary-key values joined by `|`, payload the row as JSON;
- `meta.columns` (every column, its exact declared type and primary-key position) and `meta.relationships` (every foreign key);
- nothing for a table that already has a commit.

The reader understands `CREATE TABLE` (columns, primary and foreign keys) and `INSERT ... VALUES` with strings, numbers, booleans and NULL. Anything else it meets (a function call, a row for a table the schema does not define) is `BARN-DEMO-007`.

## Environment

| Variable | Use |
| --- | --- |
| `OBJECTSTORE_ENDPOINT` | the object server |
| `OBJECTSTORE_BUCKET` | for `tables`: the bucket the tables live in (created when missing) |
| `SECRET_BACKEND=file`, `SECRETS_DIR` | where the keys and the sealing key are read from |
| `SSL_CERT_FILE` | the private CA of the store |

## Error codes

| Code | Meaning |
| --- | --- |
| `BARN-DEMO-001` | a source directory or file could not be read |
| `BARN-DEMO-002` | a source file name is refused, or a required variable is unset |
| `BARN-DEMO-003` | the object store could not be opened or listed |
| `BARN-DEMO-004` | a put was refused or failed |
| `BARN-DEMO-005` | the source holds nothing |
| `BARN-DEMO-006` | the sources are too large for one ConfigMap (1 MiB) |
| `BARN-DEMO-007` | the quickstart SQL holds something the reader does not understand |

## Tested

Unit tests cover the SQL reader, the ConfigMap renderers and the gzip round trip. Integration tests run against a real object server on a workstation, including signature verification with a wrong-secret control, and a load of all of FACE's tables compared table by table. Not run: the container image, the private-CA connection and any in-cluster Job.
