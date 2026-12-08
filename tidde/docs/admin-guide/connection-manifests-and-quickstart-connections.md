---
type: Guide
title: "Connection manifests and first connections"
description: "Describe a tenant's data-source connections in a reviewable TOML manifest and apply it with the CLI or the console's own reconcile, without a credential ever entering the file."
tags: [tidde, admin, administration, connections, cli]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 80
resource: "https://docs.runink.org/tidde/docs/admin-guide/connection-manifests-and-quickstart-connections/"
---

# Connection manifests and first connections

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A **connection record** says which external system a tenant's apps talk to, where it lives, and which credential reference unlocks it. A **manifest** is a committed, reviewable TOML description of such records. You apply it with the `tidde` command line or let the console reconcile it from a ConfigMap (`connections/README.md`).

> **Go, being ported to Rust.** The CLI and the console's manifest reconcile are Go today. The Rust console mounts `/api/connection-manifests` but answers 503 until a TOML decoder is available in the Rust tree, and the reconcile loop does not run there (`rust/crates/tidde-console/src/s02_connections_store/manifests.rs`). Records that already exist are served and managed through `/api/connections` as usual.

## What a manifest is, and is not

- **It is the record, not the estate.** The database, warehouse or service is created and operated elsewhere. A manifest only supplies the record that tells the console where it is.
- **It is not a seed.** Nothing loads a manifest by itself. The path is a required argument, and so is the console address: there is no default, so nothing can be applied to an instance nobody named.
- **It carries settings and credential references, never a credential.**

A real estate's manifest belongs in the repository that owns that estate, or in the installation's private overlay, and is applied from there by path. The platform repository holds only a template, `connections/TEMPLATE.toml`, which describes nothing that exists: every coordinate in it is a `${VAR}` reference, and applying it unedited writes nothing.

## Write a manifest

Copy the template and replace every identifier. The shape:

```toml
apiVersion = "runink.org/partner-connections/v1"
partner = "my-estate"
description = "What this file describes."

[[connections]]
id = "orders-db"
name = "Orders database"
type = "postgres"
environment = "production"

[connections.settings]
host = "${ORDERS_DB_HOST}"
port = 5432
database = "${ORDERS_DB_NAME}"
username = "${ORDERS_DB_USER}"
ssl_mode = "require"

[connections.properties]
owner = "${ORDERS_DB_OWNER}"

[[connections.credentials]]
key = "username"
fromEnv = "ORDERS_DB_USER"

[[connections.credentials]]
key = "password"
fromEnv = "ORDERS_DB_PASSWORD"
```

Rules:

1. **`type` must be a type the target console describes.** The CLI checks against the console you are writing to, not a copy compiled into it. List them with `curl -s "$TIDDE_CONSOLE_URL/api/connection-types"` and use the exact `settings` and `credentials` key names it reports.
2. **`id` is a plain identifier** (no path separator, no traversal): it is also a file name in the console's credential store.
3. **Declare an owner.** Put one of `owner`, `owner_email`, `steward`, `data_steward` or `team` in `properties`. The data-governance agent evaluates an owner-declared control against exactly those keys, and a record without one is a finding.
4. **Mind the TLS mode.** `prefer` and `allow` fall back to plaintext silently, so only `require`, `verify-ca` and `verify-full` count as transport encryption.
5. **`${VAR}` goes in `settings` and `properties` only**, and not in a numeric setting such as `port`: the catalog names the settings a connector reads, not their types, so a placeholder there is sent as a string and refused.
6. Several connectors read their identity out of the credential bundle, so `username` may appear under both `settings` and `credentials`.

### Where a credential comes from

A credential entry has `key` and exactly one of `fromEnv` or `fromSecret`.

- **`fromEnv`** names an environment variable read **at apply time** from the process that runs the command. A variable that is unset or empty **blocks** that connection: nothing is written for it, and the output names the variable, never a value. How the variable gets there (a secret manager, a protected environment file, a projected Secret) is outside this tooling. What must not happen is a file in a repository holding one.
- **`fromSecret`** names a Kubernetes Secret (`namespace`, `name`, `key`) that the **console** reads in-cluster each time a connector needs the credential. It is for the console's own reconcile, not for the CLI: the CLI cannot read a Secret, so it blocks a connection that uses one, and the console has no environment for a manifest, so it blocks a `fromEnv` entry. Only namespaces listed in `TIDDE_CREDENTIAL_SECRET_NAMESPACES` (default `data-systems`) may be referenced; `tidde-system`, `kube-system`, `kube-public` and `kube-node-lease` are refused even if listed. A missing Secret or key blocks the connection.

A `value` beside them is a parse error naming the line you typed it on, so a pasted secret cannot be silently ignored and left in version control. Four layers enforce it: structural decoding with unknown keys refused, key screening, value screening (a DSN with a password, or a URL with a password in it, is refused before and after `${VAR}` expansion), and credential bundles built from variable names at apply time.

## Apply it with the CLI

```sh
export TIDDE_CONSOLE_URL=https://console.example.com
export TIDDE_CONSOLE_USER=<user> TIDDE_CONSOLE_PASSWORD=<from-your-secret-store>   # or TIDDE_CONSOLE_SESSION=<cookie>
export ORDERS_DB_HOST=db.example.com ORDERS_DB_NAME=orders ORDERS_DB_USER=<user> \
       ORDERS_DB_PASSWORD=<from-your-secret-store> ORDERS_DB_OWNER=data-platform

tidde connection register ./my-estate.toml --dry-run
tidde connection register ./my-estate.toml
```

| Flag | Meaning |
| --- | --- |
| `--dry-run` | validate and report what would happen, writing nothing |
| `--adopt-drift` | overwrite a console connection whose settings differ from the manifest (off by default: an edited connection is a decision) |
| `--rotate-credentials` | replace the credential bundle of a connection that already exists (off by default: saving replaces) |

The console is named with `--console-url` or `TIDDE_CONSOLE_URL`. The session comes from `TIDDE_CONSOLE_SESSION` (an existing console session cookie) or from `TIDDE_CONSOLE_USER` with `TIDDE_CONSOLE_PASSWORD`. They are read from the environment only, never from `tidde.yaml`, so they cannot be committed by accident (`grpc/internal/cli/connection.go`).

### Re-running is safe

| What is there | What happens |
| --- | --- |
| nothing | `CREATED`, with its credential bundle if one was declared |
| the same connection | `UNCHANGED`: the record is not rewritten |
| a different connection | `DRIFTED`: the differing fields are printed, nothing is written, and the exit code is 1. `--adopt-drift` overwrites and says what it overwrote |
| a declared credential is unset | `BLOCKED`: nothing is written, and the missing variable names are printed |

Credentials on an existing connection are never touched without `--rotate-credentials`. A drifted connection is never rotated: drift is decided first, so rotating cannot adopt it as a side effect. Every write is read back and compared with what was sent.

## Apply it from the console

Put the manifest in a ConfigMap in the console's namespace, labelled `tidde.runink.org/connection-manifest: "true"`, **one manifest per data key, each key ending in `.toml`** (a key that does not is reported as blocked, and there is no multi-document splitting). The console applies it at startup and every three minutes with the same semantics as above, except that a drifted connection is adopted by an administrator from the console (`POST /api/connection-manifests {"adopt": "<id>"}`), not by a flag. `GET /api/connection-manifests` (administrators only) reports the state. The console stores only the Secret reference on the record, never the value.

## What registering does not establish

- That the source is **reachable**, that the credential is valid, or that the role has a grant. A record is settings plus a credential reference.
- That a credential bundle is present. The connections list deliberately does not say, because answering would write a credential-read audit record per connection.

There is no `--verify`, and there must not be one: nothing in the CLI dials a data source. The one connector runtime is the console's estate service (or a runner, see [Data runners](/tidde/admin-guide/data-runners)), which dials a registered source only when an intelligence administrator asks (Test, Explore, Access patterns, Map estate), read-only, budgeted and audited. The CLI report says **NOT CHECKED** and points there. Test the connection from the console after you register it.

These records are the console's own. TIDDE and the apps share the connection package but hold separate records; nothing here syncs with an app's registry.

## First run: build the CLI

The quickstart builds the command line from the repository's `grpc` module (`docs/quickstart.md`):

```sh
cd grpc
go build -o tidde ./cmd/tidde
./tidde --help
```

Go 1.26 or newer is required (`grpc/go.mod`). There is no Makefile: the CLI replaced the Makefile. Configuration resolves from `./tidde.yaml` or `~/.tidde.yaml`, then `TIDDE_*` environment variables, then flags. Do not put console credentials in those files.

After the build, a first connection is the loop above: write a manifest, `--dry-run`, apply, then run **Test** on it in the console.
