---
type: Guide
title: "TIDDE data model"
description: "Every table TIDDE keeps on Barn: name, key, columns, who writes and reads it, what is sealed, and how the app-metadata tables are seeded, published and read."
tags: [tidde, developer, barn]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Barn & Data Access"
x-runink-order: 25
resource: "https://docs.runink.org/tidde/docs/developer-guide/data-model/"
---

# TIDDE data model

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE has no database of its own. Its application data lives on Barn, the platform's application metastore, as tables in two sealed application roots: the console's root and the Build studio's root. This page lists those tables, then explains the part that stores the console's own text and settings (application metadata). For the publish and read API of application metadata, see [Application metadata in Barn](../application-metadata-appmeta/).

**Status (verified against `main`, 2026-12-06):**

| Part | State |
| --- | --- |
| Tables, console routes, seed files, `tidde-appmeta` library and CLI, hardcode ratchet | merged |
| Dart read (`AppMeta`) and the screens of the agents and session, core REST, data exchange and audits, and developer-experience areas reading their wording from Barn | merged |
| Remaining screens still carrying literals | not switched yet; the ratchet baseline counts them |
| Ordered migration steps (a `Migrator` with a marker table) for TIDDE's own tables | **not written yet**. TIDDE pins a store revision that has no migrator, and no TIDDE code defines a step |

## How storage works

- The console owns one application root. A table is a directory `var/lib/<table>/` in that root. Sessions, the audit chain and credential bundles are areas of the same root, not tables (last section).
- The root is on the platform object store when its endpoint and credentials are set, and the console fails closed if that store is configured but cannot be opened. Otherwise it is an encrypted local directory (`rust/crates/tidde-console-core/src/appfs_root.rs`).
- Everything is sealed at rest, file by file, under a key derived from TIDDE's own secret. There is no per-column sealing and no unencrypted mode: inside a sealed file the rows are plain JSON. So in every table below, "sealed" means all of it and "clear" means none of it.
- The Build studio has a second root with its own key (`rust/crates/tidde-forge-store/src/store.rs`).
- Several tables change together through a **table group**: one commit covers every table of the group or none.
- A Barn row is a key and a payload with a version. A reader sees `key`, `op`, `ts`, `ver`, `ord` and the payload.

## Table of tables

102 live tables, counted from the code.

| Family | Tables | Root and group | Kind | Written by | Detail |
| --- | --- | --- | --- | --- | --- |
| App metadata | 40 `meta_<area>_<name>` | console root, group `appmeta-tidde` | keyed rows (versioned JSON) | `tidde-appmeta`, console publish route | below |
| App metadata, old layout | 1 `appmeta-tidde` | console root | keyed rows | nothing; read and retired by `tidde-appmeta migrate` | below |
| Build studio | 2: `forge_chats`, `forge_audit` | studio root, group `forge` | keyed rows | `tidde-forge-store` | Build studio |
| Console documents | 41, plus one `estate-desc-<16 hex>` per estate source | console root | document tables | console slices | Console documents |
| Console row tables | 17 | console root | keyed rows | console slices, some read-only | Console row tables |
| Knowledge texts | 1: `knowledge-docs` | tenant sub-root `tenants/ci.<ns>.<name>/` | keyed rows | read-only in the console | Console row tables |
| Gateway audit | 1: `audit` | tenant `barnsql` | append-only rows | `tidde-barnsql` with its own write credential | Gateway audit |

The counts add up to 40 + 2 + 41 + 17 + 1 + 1 = 102 live tables. The retired single-table layout (`appmeta-tidde`) is not counted.

## Application metadata

Application metadata is the text, catalogs and settings the console shows, stored as rows instead of code, so a label, a limit or a menu changes without a release.

| Item | Value |
| --- | --- |
| Scope | one: `tidde` |
| Group | `appmeta-tidde` (`appmeta-<scope>`); each logical table is a member table at `var/lib/meta_<area>_<name>/` and joins the group on its first write |
| Table name | `meta_<area>_<name>`, lowercase `a-z`, `0-9`, `_`, 6 to 64 characters; the area is the text between `meta_` and the next `_` |
| Row key | 1 to 256 characters, no control characters, may contain `/` |
| Row value | any JSON, at most 256 KiB |
| One publish | at most 2000 writes, no table and key twice |
| Row columns | `table`, `key`, `value`, `version`, `effective_from`, `updated_by`, `updated_at` |
| Sealed or clear | the whole file is sealed; inside it every column is clear JSON |

`version` is 1 on the first write and rises by one on every change; a delete is a tombstone that keeps counting. A row whose `effective_from` is in the future is invisible until then (`BARN-META-001`). Rows are written in the stored shape `{v, value, effective_from, updated_by, updated_at, deleted}` (`rust/crates/tidde-appmeta/src/types.rs`).

**Writers.** `PUT /api/meta-admin/publish` (platform administrators only, audited as `appmeta.publish` with table names and counts, never values), `tidde-appmeta seed` (actor `seed`) and `tidde-appmeta migrate`.

**Readers.** `GET /api/meta`, `/api/meta/{table}`, `/api/meta/{table}/{key}` and `GET /api/meta-admin/export`; the console's own SQL-reader settings are read from `meta_sqlreader_config`, key `limits` (`rust/crates/tidde-console/src/s32_barn/source.rs`); the Flutter app reads through the console (below).

**Retention.** Nothing in `tidde-appmeta` or the console runs maintenance or vacuum on the group; whether the platform runs it is not verified in code.

### The tables

Counted from `appmeta/seed/*.toml`: 18 files, 657 rows. The files are named by area, so two areas can share a file.

| Seed file | Rows | Tables (rows) |
| --- | ---: | --- |
| `agents-session.toml` | 306 | `meta_agents_session_ui` (306) |
| `agents.toml` | 6 | `meta_agents_content` (3), `meta_agents_reference` (2), `meta_assistant_config` (1) |
| `build.toml` | 22 | `meta_build_content` (19), `meta_build_pages` (3) |
| `core-rest.toml` | 21 | `meta_corerest_copy` (21) |
| `dataex-audits.toml` | 8 | `meta_audits_labels` (4), `meta_dataex_labels` (4) |
| `dataex.toml` | 11 | `meta_dataex_config` (7), `meta_dataex_reference` (4) |
| `devex.toml` | 9 | `meta_devex_labels` (9) |
| `fleet.toml` | 11 | `meta_fleet_labels` (2), `meta_fleet_pages` (9) |
| `forge.toml` | 132 | `meta_forge_catalog` (87), `meta_forge_config` (5), `meta_forge_content` (22), `meta_forge_reference` (18) |
| `govern.toml` | 4 | `meta_govern_labels` (1), `meta_govern_reference` (3) |
| `intelligence.toml` | 10 | `meta_intelligence_config` (2), `meta_intelligence_pages` (8) |
| `nav.toml` | 28 | `meta_improve_loop` (1), `meta_improve_pages` (14), `meta_nav_config` (5), `meta_nav_groups` (8) |
| `observe.toml` | 6 | `meta_observe_content` (5), `meta_observe_frame` (1) |
| `ops.toml` | 10 | `meta_ops_config` (6), `meta_ops_reference` (4) |
| `rest.toml` | 46 | `meta_brand_console` (1), `meta_brand_third_party_notices` (2), `meta_connections_family_by_type` (37), `meta_session_config` (1), `meta_settings_languages` (5) |
| `settings.toml` | 7 | `meta_settings_content` (6), `meta_settings_frame` (1) |
| `sqlreader.toml` | 15 | `meta_sqlreader_config` (1), `meta_sqlreader_strings` (14) |
| `swarm.toml` | 5 | `meta_swarm_pages` (5) |

Key shapes: `meta_forge_catalog` keys are `<family>.<id>` (families `trigger`, `source`, `ai`, `data`, `deliver`, `gov`, `hitl`, `kg`, `ml`, `notify`, `river`, `web`); `meta_forge_reference` uses `role.*` and `category.*`; `meta_nav_groups` uses the rail group names (`overview`, `fleet`, `intelligence`, `swarm`, `improve`, `build`, `govern`, `observe`); other tables use short names. The fields inside each `value` are free JSON per row; read the seed file for the shape. No seed row sets `effective_from`.

### Seeds

A seed file holds only `[[row]]` entries, each with `table`, `key`, `value` (any TOML value) and optionally `effective_from` (RFC 3339). Any other field or top-level key is refused (`BARN-META-009`), as is a table and key listed twice (`rust/crates/tidde-appmeta/src/seed.rs`).

```sh
tidde-appmeta check  appmeta/seed             # validate only
tidde-appmeta seed   appmeta/seed --dry-run   # show what would change
tidde-appmeta seed   appmeta/seed             # one atomic publish
tidde-appmeta seed   appmeta/seed --prune     # also tombstone rows no file lists
tidde-appmeta export <dir>                    # live rows back to seed files
```

`seed` is idempotent: equal rows are skipped, changed rows get version +1, and a second run makes no commit. `export` then `seed` changes nothing.

### Publish through the group

One publish is one group transaction across every table it touches. If another publisher changed one of those tables in the meantime, the publish is retried a few times and then refused with `BARN-META-012`, with nothing applied. The mechanics and the route body are in [Application metadata in Barn](../application-metadata-appmeta/).

### Read from Dart

Flutter never talks to Barn. It calls the console through one client (`flutter/lib/core/appmeta/app_meta.dart`):

```dart
final plans = await AppMeta.of(context)
    .list<Plan>('meta_billing_plans', Plan.fromJson);
```

`MetaBuilder<T>` wraps the same call for a widget. A missing key is an error with a `BARN-META` code, never a default value. Tables and rows carry an `ETag`, and the console answers `If-None-Match` with `304`.

### The hardcode ratchet

`tidde-hardcode-check` counts hardcoded values of the audited kinds (URLs, ports, model ids, timeouts, limits, tier names, content and UI strings, anything that looks like a secret) in the Dart and Rust sources and compares them with `appmeta/hardcode-baseline.json`. A file with more than its baseline fails; the baseline can only be tightened (`tighten` refuses if anything grew). Moving a literal into a seed row and deleting the constant is how the count goes down.

## Build studio tables

Group `forge` in the studio root. Sealed: all. Clear: none.

| Table | Key | Value | Writers | Readers | Retention |
| --- | --- | --- | --- | --- | --- |
| `forge_chats` | `<person key>/<chat id>`; the person key is 32 hex characters derived from the e-mail under TIDDE's key, never the address; chat id is `c-` plus 16 hex | a chat: `id`, `title`, `project`, `repo`, `repo_url`, `imported`, `created`, `updated`, `lanes[]` (`id`, `name`, `kind`, `path`, `components[]` of `id`, `connection`, `settings`), `messages[]` (`role`, `text`, `at`, `url`, `failed`), `trimmed` | the store can create, update and delete chats; the console studio does not call those yet | the console studio lists and opens chats | 400 messages per chat (older dropped, counted in `trimmed`), 8000 bytes per text, 500 chats per person |
| `forge_audit` | `<unix nanos, 20 digits>-<8 hex of the entry hash>` | `at`, `actor`, `action`, `app`, `kind`, `brief_sha256`, `plan_id`, `plan_sha256`, `plan_step`, `brief_edited`; only the hash of the brief is kept | append only; the store has no update or delete | no caller outside the crate yet | none |

## Console document tables

A document table holds immutable revision rows `rev/<random>` of `{parent, data (string map), at, origin}`. The first row is accepted; a later row only if its `parent` is the current head, so a lost race is ignored. When a table has more than 16 revision rows, all but the head are deleted, at most every 30 seconds per table (`rust/crates/tidde-console/src/s01_docstore_agents_core/metadoc.rs`). Sealed: all. Writers: the console slice that owns the table.

Tables marked "also a ConfigMap" are republished to a Kubernetes ConfigMap after every change because agents read it; Barn is the truth and the ConfigMap the copy.

| Tables | Notes |
| --- | --- |
| `agent-health`, `data-governance-findings`, `devex-runs`, `console-runs`, `cloud-providers`, `github-config`, `harness-guardrails`, `harness-actions`, `harness-seen`, `goals`, `skills` | `goals` keys: `goals`, `plans`, `next` |
| `agent-schedules`, `judgement-submissions`, `opsdoctor-repair-approvals`, `agent-loop-controls` | also a ConfigMap; `agent-loop-controls` keys `controls.json`, `trail.json` (trail capped at 500); approvals key `approvals.json` |
| `console-connections` | also a ConfigMap; key `connections.json` |
| `data-lineage`, `deploy-lineage` | keys `edges.json`, `lineage.json` |
| `session-commands`, `session-runs`, `session-admins` | keys `commands.json`, `audit.json`, `reports.json` |
| `hunter-runs`, `agent-run-grants` | keys `runs.json`, `grants.json` |
| `personas`, `briefs` | `personas` keys `org`, `user:<...>`; `briefs` keys `b/<id>` (a schedule) and `cap` (`day`, `count`) |
| `agent-lessons`, `agent-evals`, `agent-definitions`, `devloop`, `selfimprove-inform`, `ml-registry`, `ml-discoveries`, `modelling-proposals` | `agent-evals` keys `evals.json`, `replays.json`; `agent-definitions` keys prefixed `agent:`; other keys not documented yet |
| `river-enrolment`, `core-runners`, `managed-hosts` | keys `tokens`, `nodes` (refused past 1 MiB); `runners`, `tokens`, `next`, `nextToken`; `hosts`, `actions` |
| `playbooks`, `release-decisions`, `audit-runs` | `release-decisions` key `decisions.json` |
| `estate`, `estate-map`, `estate-desc-<16 hex>` | keys `sources`, `access`, `runs`, `next`, `map`, `desc`; one `estate-desc-` table per source, named from a hash of the source id |

Some commits (estate, lineage, findings, judgements, runs, goals, agent definitions, personas and others) also notify the knowledge graph.

## Console row tables

Sealed: all. Retention is "none found" where the code deletes nothing.

| Table | Key | Content | Writers | Readers | Retention |
| --- | --- | --- | --- | --- | --- |
| `signin-events` | `<day>/<app>/<rid>` | sign-in log line (`msg`, `v`, `ts`, `app`, `method`, `outcome`, `reason`, `subject`, `client`, `rid`, `sid`, `amr`); no e-mail, no IP | console, and signed batches from apps; append-only, de-duplicated by key | `GET /api/signins` (platform or session administrator) | successful sign-in 24 hours; break-glass, service-account and denied rows 30 days; deleted with the person's account |
| `signin-counts` | `c/<day>/<app>/<method>/<outcome>/<writer>`, `last/<app>` | `{"n"}` and `{"at"}` | same ingest | `GET /api/signins` | 13 months |
| `tenant-subscriptions` | `tenant/<person key>`, markers `_meta/...` | the subscription record | console billing | billing | kept on account deletion (billing record) |
| `subscription-seats` | `seat/<person key>` | `member`, `owner`, `addedBy`, `addedAt` | console billing | same | erased with the account |
| `brief-sends` | `s/<brief id>/<ms>/<send id>` | one send: `id`, `briefId`, `owner`, `persona`, `slot`, `at`, `outcome`, `reason`, `channel`, `runId`, `missed`, `delivered[]`, `undelivered[]`, `brief` | briefs scheduler | briefs API | none found; erased with the account |
| `brief-inbox` | `i/<person key>/<ms>/<send id>` | `sendId`, `briefId`, `owner`, `recipient`, `at`, `brief` | scheduler (in-app delivery) | inbox | none found; erased with the account |
| `managed-host-reports` | `<prefix>/<host>/<ms>/<nonce>` | host disk report or cleaning result | the host reporter | managed-hosts page | none found |
| `conscience-trace` | `a/<action>/...` | rule-check events: door ids, rule codes, counts; no actor or text | not written by the console | agents platform view (default 50, max 200) | none found |
| `selfimprove-actions` | `a/`, `n/`, `r/` per tenant | actions, notices, requests | not written by the console | self-improvement timeline | none found |
| `agent-loop-runs` | `r/<loop id>/...` | loop runs | not written by the console | loops view (7 days) | none found |
| `agent-loop-handoffs` | `h/...` cards, `x/<run id>` marks | marks: `resolved`, `resolved_by`, `resolved_at` | console writes the marks | loops view | none found |
| `ml-runs`, `ml-metrics`, `ml-artifacts`, `knowledge-tenants`, `kgraph`, `harness-proposals`, `knowledge-docs` | key shapes not documented yet | JSON | not written by the console | read-only views | none found |

`knowledge-docs` lives in the tenant sub-root `tenants/ci.<ns>.<name>/`; the others are in the console root.

## Gateway audit

The read-only SQL gateway keeps one table of its own, `audit` in tenant `barnsql`: append-only, written with its own write credential, never the read-only one. Key `<20-digit microseconds>-<replica>-<seq>`; payload `replica`, `at_micros`, `sub`, `peer`, `kind`, `statement`, `rows`, `error`. Sealed: all. Retention: none found. A caller can read back only its own rows. The console Barn page has no table of its own.

## Areas of the console root that are not tables

| Area | Content |
| --- | --- |
| `run/sessions` | server-side sessions |
| `var/log/audit`, `etc/audit/current` | the append-only audit hash chain and the pointer to the live stream |
| `etc/connections/credentials/` | sealed credential bundles for connections |
| `home/<person>` | per-person areas, removed with the account |

## What is not here

- Account deletion lists 18 further stores that the Rust console does not open. Their writers and columns are not verified in code.
- Per-field shapes of each app-metadata `value` and the document keys marked "not documented yet" are defined by the owning seed file or slice.
- The earlier design note describes a secret-shaped-value refusal on publish; the code has none (`BARN-META-012` is the publish conflict).
