---
type: Guide
title: "Application metadata in Barn"
description: "Business content, catalogs and config values live in Barn, not in code: typed reads with a cache and ETags, atomic multi-table publish, a seed importer and an export."
tags: [tidde, developer, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Barn & Data Access"
x-runink-order: 24
resource: "https://docs.runink.org/tidde/docs/developer-guide/application-metadata-appmeta/"
---

# Application metadata in Barn

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE keeps its business content, catalogs and configuration values in Barn, the application metastore, instead of in source code. A label, a limit, a refresh interval, a list of tiers or the navigation of the console is a **row** you can read, change and audit without a release. The library is `tidde-appmeta` (`rust/crates/tidde-appmeta`); the console serves it to the apps (`rust/crates/tidde-console/src/s33_appmeta/mod.rs`); the Flutter apps read it through one client (`flutter/lib/core/appmeta/app_meta.dart`).

**The rule that shapes everything: there is no default.** A missing key, an unknown table or a failed read is an error with a stable `BARN-META-NNN` code, never a silent fallback value. If a screen cannot find its text, it says so.

## The data model

- **Scope.** Every row lives under one Barn tenant, `tidde`.
- **Logical tables** are named `meta_<area>_<name>`, lowercase, for example `meta_ops_config`. Each one is its own real Barn table, so SQL (see Barn SQL gateway) and compaction see every table as itself.
- **A row** has a key, a JSON value, a `version`, an `effective_from` time, `updated_by` and `updated_at`. The value is any JSON.
- **`effective_from`** lets you publish a row in advance: until that time the row is treated as missing.
- **Deletes** are tombstones written in the same commit as everything else.

## Reading

From Dart:

```dart
final plans = await AppMeta.of(context)
    .list<Plan>('meta_billing_plans', Plan.fromJson);
final url = await AppMeta.of(context)
    .get<String>('meta_config_urls', 'docs', (j) => j as String);
```

`MetaBuilder<T>` wraps the same call for a widget. Flutter never talks to Barn itself.

From any client, the console serves reads to every signed-in session:

| Route | Answers |
| --- | --- |
| `GET /api/meta` | `{"scope", "tables": [...]}`: the tables that have live rows |
| `GET /api/meta/{table}` | `{"table", "etag", "rows": [{key, value, version, effective_from, updated_by, updated_at}]}` |
| `GET /api/meta/{table}/{key}` | one row with the same fields plus `table`; the key may contain `/` |

Table and row answers carry an `ETag` and honour `If-None-Match` with `304`. A missing key or table is `404`; a store that cannot be read is `503`. Every error body is `{"error_code", "message", "hint", "error"}`.

In Rust, `Meta` offers `get`, `list`, `tables`, and typed `get_as`, `get_string`, `get_i64`, `get_bool` and `list_as`. A value of the wrong shape is `BARN-META-004`. Reads are served from an in-process snapshot that is trusted for 5 seconds; after that the Barn head is checked, and the data is reloaded only if the head moved. A store failure is an error, **never a stale answer** (`rust/crates/tidde-appmeta/src/lib.rs`). An ETag changes exactly when a row's version (or, for a table, any row's key or version) changes.

## Publishing

Authoring is one **atomic multi-table publish**: every write of a release, across any number of tables, lands in a single commit, or none does.

```json
PUT /api/meta-admin/publish
{"writes": [
  {"op": "put", "table": "meta_ops_config", "key": "dashboard_refresh",
   "value": {"every_seconds": 5}, "effective_from": "2026-12-20T00:00:00Z"},
  {"op": "delete", "table": "meta_ops_config", "key": "old_key"}
]}
```

`effective_from` is optional. The route is for platform administrators only, and every call is audited as `appmeta.publish`, with the table list, counts and commit, never the values (`s33_appmeta/mod.rs`).

How the atomicity is built (`rust/crates/tidde-appmeta/src/store.rs`, `ERRORS.md`):

- Each scope is one commit group named `appmeta-<scope>`, and each logical table is a member table of it.
- A publish is one group transaction: the rows of every table, an expected version for each table it touches, and an idempotency key that is a hash of the release. The group's commit record is the only moment anything becomes visible.
- Reads go through one consistent view of the group, so a reader never sees half of a release.
- If another process published to a table of your release in the meantime, the stale one is refused with nothing applied; the store re-reads and retries up to 5 times, then answers `BARN-META-012`.
- If a commit may or may not have landed, it is repeated up to 3 times; a transaction that did land is recognised and never applied twice.
- Any other failure mid-commit applies nothing (`BARN-META-008` for a publish, `BARN-META-003` for a read).

An older layout stored every logical table as keys of one physical table. `tidde-appmeta migrate` copies those rows into the member tables in one group commit and retires the old table.

## Seed, check and export

The values that used to be literals in the code come in through **seed files**: `appmeta/seed/<area>.toml`, one file per area, so parallel work cannot collide. A file holds `[[row]]` entries:

```toml
[[row]]
table = "meta_ops_config"
key = "dashboard_refresh"
value = { every_seconds = 5, slow_every_ticks = 12 }
```

`value` is any TOML value, so `[row.value]` sub-tables work; `effective_from` is optional (RFC 3339). Every table must be named `meta_<area>_<name>`, and a table and key listed in two files is refused (`BARN-META-009`).

```sh
tidde-appmeta check  appmeta/seed             # parse and validate only; no store is touched
tidde-appmeta seed   appmeta/seed --dry-run   # show what would change
tidde-appmeta seed   appmeta/seed             # write new and changed rows in one atomic publish
tidde-appmeta seed   appmeta/seed --prune     # also tombstone rows of the seeded tables that no file lists
tidde-appmeta export <dir>                    # write the live rows back as seed files
tidde-appmeta migrate                         # one-off move from the older single-table layout
```

`seed` is idempotent and diff-aware: rows equal to what Barn holds are skipped, a changed row gets version +1, unchanged rows keep their version, and a second run makes no commit. Nothing is deleted unless you pass `--prune`. `export` then `seed` is a no-op, which makes them the backup and restore pair. The store is the console's own sealed root, given by `CONSOLE_APPFS_DIR`; the summary is JSON on stdout and events go to stderr (`rust/crates/tidde-appmeta/src/seed.rs`).

The seed directory in the repository currently holds `agents.toml`, `dataex.toml`, `forge.toml`, `ops.toml` and `rest.toml`.

## Keeping literals out: the ratchet

`tidde-hardcode-check` counts the hardcoded values of the audited kinds in the Dart and Rust sources (URLs, host and port pairs, environment defaults, model ids, timeouts, limits, theme tokens, catalogue items, tier names, legal text, content and UI strings, contacts and anything that looks like a secret) and compares them with `appmeta/hardcode-baseline.json`.

```sh
tidde-hardcode-check [--root DIR] [--baseline FILE] [--strict] (check | init | tighten | report)
```

It fails when a file has more of a kind than its baseline, or a file or kind not in the baseline has any, and always when a value looks like a secret (it names the file and line, never the value). The baseline only shrinks: a file with fewer than its baseline is reported, and `tighten` rewrites the baseline down to the current counts and refuses if anything grew. Generated, vendored and test code is excluded (`rust/crates/tidde-hardcode-check/src/lib.rs`).

## Error codes

| Code | Meaning |
| --- | --- |
| `BARN-META-001` | key not found, or not yet effective |
| `BARN-META-002` | table unknown, or has no live rows |
| `BARN-META-003` | the Barn store could not be read or written |
| `BARN-META-004` | a stored row is not a valid metadata envelope |
| `BARN-META-005` | invalid table or key name |
| `BARN-META-006` | invalid authoring request: not JSON, no writes, a duplicate table and key, value too large |
| `BARN-META-007` | not allowed: the caller is not a platform administrator |
| `BARN-META-008` | a publish failed or was refused as a whole; nothing was applied |
| `BARN-META-009` | a seed file is invalid |
| `BARN-META-010`, `BARN-META-011` | Dart client only: the console API could not be reached; a row does not decode to the shape the app expects |
| `BARN-META-012` | the publish conflicted with another publisher after the retries |

(`rust/crates/tidde-appmeta/ERRORS.md`.)

## Where it is going

More of the console's own text and behaviour moves into application metadata: the navigation of the new console rail and the SQL reader's limits and labels are already stored as seed files, in the same tables and with the same rules.
