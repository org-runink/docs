---
type: Guide
title: "Integrations › Connections"
description: "A connection is a record in Runink TIDDE's console registry. It says which external system a tenant's data lives in, where it is, and which credential bundle unlocks it. The regist."
tags: [tidde, admin, administration]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/admin-guide/integrations/"
---


# Integrations › Connections

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A **connection** is a record in Runink TIDDE's console registry. It says which external system a tenant's data lives in, where it is, and which credential bundle unlocks it. The registry is the `store/connections` package, opened by the console (`rust/crates/tidde-console/src/s02_connections_store/mod.rs`).

> **Note:** **TIDDE's records are TIDDE's own.** TIDDE and the apps share the `store/connections` *package*, but each holds *separate records*. Nothing syncs, mirrors or reconciles TIDDE's registry with an app's (`grpc/internal/cli/connection.go`).

## Create a connection in the console

**Integrations › Connections** is the place to create, edit, test and rotate connections. It is the shared datasources wizard (`ConnectionsService`, `flutter/lib/features/dataex/datasources_view.dart`): Source, Details, Credentials, Runner, Review.

1. Pick a source card. Cards map to types in the connector catalog.
2. Fill the settings the type reads. Enter credentials in their own step. **Credentials are write-only**: a credential goes in and never comes back out; no response type has a field that can carry one.
3. Choose the runner that will reach the source. A self-hosted runner is stored by name. See [Data-access runners](/tidde/admin-guide/runners).
4. Save, then **Test**. Test dials the source from the console, on the connection's bound runner.

Changing, deleting or testing a connection is checked against the console's allowlists: `TIDDE_CONNECTION_ADMINS` restricts who may create, change or delete a connection (unset: any signed-in console identity), and `TIDDE_INTELLIGENCE_ADMINS` covers Test and Verify, because those dial the source. A console with no sign-in configured refuses connection changes, because they would be unattributable. Every attempt is written to the audit chain. See [Access and roles](/tidde/admin-guide/access-and-roles).

Resolve's **Add credentials** and the onboarding wizard's **Add source** open this same wizard.

Every credential bundle is sealed with the envelope key (`TIDDE_ENVELOPE_KEK`); with no key there is no registry.

## Source types

The types a console accepts are the ones in its catalog, which `GET /api/connection-types` serves, with the settings and credential keys each type reads (`store/connections/catalog.go`). The shared catalog includes PostgreSQL, MySQL, Redshift, Snowflake, Databricks, BigQuery, Salesforce, ServiceNow, SAP, Guidewire, Dynamics 365, Kafka, MQTT, RFID, GPS, sensor gateways, document and file sources, object stores and several REST systems (OMS, TMS, WMS, YMS, IMS, WHS). Which cards the console shows is decided by the console's catalog, so check the endpoint rather than a list in a document.

**Test SQL access** appears on the row of a SQL source (PostgreSQL, Redshift, MySQL, MariaDB). It runs the read-only check through the SQL gateway (`flutter/lib/features/barn/barn_source.dart`).

A connection can also carry **listeners**.

## Knowledge ingest

Documents are a data source too. A document or file connection has **Index documents** (and **Re-index**) and **Search documents**: TIDDE indexes the text for search (BM25, grep, read; no model) (`flutter/lib/features/dataex/datasources_view.dart`).

## The JSON registry API

| Route | Method | Auth |
| --- | --- | --- |
| `/api/connection-types` | GET | session. The connector catalog |
| `/api/connections` | GET | session. Lists records |
| `/api/connections` | POST | the connection-admin allowlist |
| `/api/connections/{id}` | GET | session |
| `/api/connections/{id}` | PUT, DELETE | the connection-admin allowlist |

The body is capped at 256 KiB (`CONNECTION_BODY_LIMIT`). The write body carries `id`, `name`, `type`, `environment`, `runner`, `config`, `properties`, `credentialRef` and `credentials`. A nested id such as `a/b` is refused, because the id names a file in the credential store (`rust/crates/tidde-console/src/s02_connections_store/tests.rs`).

## Register connections from a manifest

`tidde connection register <manifest>` applies a committed TOML manifest through the console's own `/api/connections`. The command is Go today (`grpc/internal/cli/connection.go`); it is being ported to Rust with the rest of the CLI, so check `tidde connection register --help` on your build.

```sh
export TIDDE_CONSOLE_URL=https://<your-console>
export TIDDE_CONSOLE_SESSION=<cookie>      # or TIDDE_CONSOLE_USER + TIDDE_CONSOLE_PASSWORD
export MY_POSTGRES_HOST=… MY_POSTGRES_PASSWORD=…   # from your secret store
tidde connection register my-estate.toml --dry-run
```

| Flag | Effect |
| --- | --- |
| `--dry-run` | validate and report what would happen, writing nothing |
| `--adopt-drift` | overwrite a console connection whose settings differ from the manifest (off by default: an edited connection is a decision) |
| `--rotate-credentials` | replace the credential bundle of a connection that already exists (off by default, because saving REPLACES) |
| `--console-url` | the console to write to; or `TIDDE_CONSOLE_URL`. There is no default |

The manifest path is required and has no default. The console session is read **from the environment only**, never from `tidde.yaml` or `~/.tidde.yaml`.

### Manifest format

A host or an account locator is a fact about one installation's estate, so keep a real manifest in the repository that owns that estate. The repository ships only a template (`connections/TEMPLATE.toml`) that writes nothing when applied unedited.

```toml
apiVersion = "runink.org/partner-connections/v1"
partner = "template"               # groups the file; documentation only
description = "…"

[[connections]]
id = "template-replace-this-id"    # plain identifier: names a credential file
name = "TEMPLATE — replace this"
type = "postgres"                  # must be in the TARGET console's catalog
environment = "replace-me"

[connections.settings]
host = "${TEMPLATE_POSTGRES_HOST}"
port = 5432                        # never a ${VAR}: numeric settings are refused as strings
database = "${TEMPLATE_POSTGRES_DATABASE}"
username = "${TEMPLATE_POSTGRES_USERNAME}"
ssl_mode = "require"

[connections.properties]
owner = "${TEMPLATE_POSTGRES_OWNER}"

[[connections.credentials]]
key = "username"
fromEnv = "TEMPLATE_POSTGRES_USERNAME"

[[connections.credentials]]
key = "password"
fromEnv = "TEMPLATE_POSTGRES_PASSWORD"
```

- `${NAME}` resolves inside `settings` and `properties` only, from the environment, at apply time. An unresolved reference **blocks** the connection, which is why applying the template unedited writes nothing.
- A credential entry has `key` and exactly one of `fromEnv` or `fromSecret`. Unknown keys are refused when the TOML is decoded, so a `value` line is a parse error naming its key path, line and column.
- Declare an ownership property (`owner`, `owner_email`, `steward`, `data_steward` or `team`) so the data governance agent can name who owns the source; a record without one is a finding.
- Prefer an `ssl_mode` of `require`, `verify-ca` or `verify-full`: `prefer` and `allow` can fall back to plaintext.

### Manifests the console applies itself (`fromSecret`)

A credential can instead name a key of a Kubernetes Secret, which the console resolves in the cluster. This form is for the console's own reconcile, not for the CLI (the CLI blocks a connection with a `fromSecret` entry, and the console blocks a `fromEnv` entry).

```toml
[[connections.credentials]]
key = "password"

[connections.credentials.fromSecret]
namespace = "data-systems"
name = "data-db-credentials"
key = "pg-reader"
```

Put the manifest in a ConfigMap in the console's namespace labelled `tidde.runink.org/connection-manifest: "true"`, one manifest per data key, each key ending in `.toml`. Only namespaces listed in `TIDDE_CREDENTIAL_SECRET_NAMESPACES` (default `data-systems`) may be referenced; `tidde-system`, `kube-system`, `kube-public` and `kube-node-lease` are refused even when listed. The record stores the reference, never the value. A drifted record is adopted by an admin from the console (`POST /api/connection-manifests`), not by a flag (`connections/README.md`).

> **Go, being ported to Rust:** the Go console applies these ConfigMap manifests at startup and every three minutes. The Rust console does not yet: both methods of `/api/connection-manifests` pass the session and admin gates and then answer 503, because no TOML decoder is vendored in the Rust tree (`rust/crates/tidde-console/src/s02_connections_store/manifests.rs`).

### Keeping secrets out of the manifest

The CLI screens every manifest client-side before it writes:

1. **Structural.** Unknown fields are parse errors, and a settings key must be a setting that the console's catalog says the connector reads.
2. **Key and value screening.** Settings and property keys use the same secret-key rule as `store/connections`; values are screened for embedded authentication (a DSN with a password, a URL with credentials in its userinfo) before and after `${VAR}` expansion. What the screen looks for is deliberately not published.
3. **Names, not values.** The bundle is assembled from environment variable *names* at apply time. No error message echoes a value.

Every write is read back and compared against what was sent, because the console does not catch everything: a setting key the connector does not read would otherwise be dropped silently.

### The report

| State | Meaning |
| --- | --- |
| `CREATED` | nothing was there. The record is written, with its bundle if one was declared |
| `UNCHANGED` | the same connection exists. It is **not** rewritten |
| `DRIFTED` | a different connection exists. The differing fields are printed, **nothing is written**, and the exit code is 1. `--adopt-drift` overwrites |
| `ADOPTED` | a drifted connection was overwritten because `--adopt-drift` was given |
| `BLOCKED` | a declared credential or `${VAR}` is unset. Nothing is written, and the missing variable **names** are printed |
| `FAILED` | the write failed |

**Drift is decided before rotation.** The console's `PUT` writes the record and the bundle in one call, so rotating a drifted connection would adopt the drift.

Two columns are deliberately not answers:

- **NOT CHECKED**: registration establishes nothing about reachability, and there is **no `--verify`**. The CLI never dials. The connector runtime is the console's, on an admin's explicit, audited action, so use **Test**.
- **NOT REPORTED**: whether a bundle is present. Answering that writes a `GET_CREDENTIALS` audit record per connection.

## Connectors TIDDE publishes (not registry records)

The platform's own connectors are configured under `POST /api/providers` and are not registry records, so Test cannot reach them. `GET /api/connectors/status` returns the last cached probe and does not dial. Only `POST /api/connectors/status/refresh` dials, and it is restricted to the connection-admin allowlist (`rust/crates/tidde-console/src/s02_connections_store/mod.rs`). Probe types: `databricks`, `snowflake`, `mqtt`, `rfid`, `sensorgateway`, `gps`, `postgres`, `mysql` and the REST systems `oms`, `tms`, `wms`, `yms`, `ims` and `whs`; any other type has no probe.

In the Rust console the Databricks, Snowflake and REST probes run; the raw-socket probes (MQTT, RFID over LLRP, sensor gateway over Modbus, PostgreSQL, MySQL) are withheld and are reported as not measured, since the console has no socket-dial port yet (`rust/crates/tidde-console/src/s02_connections_store/connectors.rs`). RFID and sensor-gateway probe an http(s) endpoint when the host is a URL.
