---
type: Guide
title: "Local Development Setup"
description: "Set up a workstation to build and run FACE: the variables the backend refuses to start without, the tidde dev stack, Go and protobuf codegen, and the Flutter cockpit."
tags: [face, development, setup, local]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "Developer Setup"
x-runink-order: 90
---
# Local Development Setup

## Development & Setup

How to set up a workstation to build and run FACE by Runink. The short path is the
[Quickstart](/face/user-guide/overview); the full recipe (inference plane, app, driving it in a
browser) follows below.

## Configuration

No repository may require a secret, so nothing here asks for GitHub
repository secrets. Local runs read `.env` at the repo root; copy it from
`.env.example`. On the cluster the same names come from the CR, the
overlay and the secret backend (`SECRET_BACKEND=env|file|gcp`); see the
[Admin Guide](/face/admin-guide/deployment) for the full reference.

The backend **refuses to start** without these, each with a fatal naming the variable:

| Variable | What it is |
|---|---|
| `AUTH_JWT_SECRET` | The session JWT HMAC key. |
| `TIDE_ENVELOPE_KEK` | The at-rest key (base64, 32 bytes). Tests that touch the metadata store or appfs need it too. |
| `INFERENCE_REMOTE_URL` | The shared inference plane. Any URL boots; a dead port gives the honest no-model state. |
| `MESH_CA_CERT` | The mesh CA certificate (the trust anchor). Always required. On a cluster it comes from a mounted secret. |
| `MESH_CA_KEY` | The mesh CA signing key. Required only when no mesh issuer (`MESH_ISSUER_URL`) is configured, or the configured one is unreachable. |

`AUTH_JWT_SECRET` and `ADMIN_PASSWORD` can come from a 0600 file backend
(`SECRET_BACKEND=file SECRETS_DIR=<dir>`) instead of the environment. `tidde dev up face`
supplies all of them for you.

Other knobs a local run commonly sets:

- **Compliance.** `ENFORCE_AUDIT_LOGGING=true`, `REQUIRE_HITL=true`,
  `DATABASE_ENGINE=<engine>`, `PRIMARY_SERVER_URL=<url>`. The compliance parser reads
  each one and reports its actual value into every compliance analysis. It does not
  refuse to start without them: an unset variable is reported as a control not in place.
  They are not in `.env.example`.
- **Google Workspace connector.** `GOOGLE_CREDENTIALS_JSON`, a raw JSON service-account
  key read by `grpc/cmd/serve.go`. When it is empty, the server uses the Google
  credentials saved in the integration config; with neither, the Workspace features
  (Gmail, Drive) are off. `GOOGLE_APPLICATION_CREDENTIALS` is not consulted.
- **Local instance.** `FACE_LOCAL_INSTANCE=true` gives the instance picker one local row
  when there is no in-cluster ServiceAccount token (`grpc/cmd/instance_discovery.go`).
- **A fetch needs a runner.** Run a second backend with `SERVICE_ROLE=runner` and point
  the control plane at it with `MANAGED_RUNNER_ENDPOINT`; both must share one
  `FACE_APPFS_DIR`. `tidde dev up face` does this for you.
- `ENV` is printed into the compliance and domain-analysis state as the environment
  name; nothing else reads it.

Connector credentials (Snowflake, Salesforce and the rest) and integration keys are
entered in the app and sealed in FACE's credential store. They are never environment
variables, and a connection record cannot hold a secret.

## Prerequisites & startup

```bash
## The full local stack is the tidde dev stack, run from a tidde checkout.
cd <tidde checkout>/grpc
FACE_REPO=/absolute/path/to/face go run ./cmd/tidde dev up face
```

`FACE_REPO` must be absolute. There is no Makefile and no docker-compose file in this
repo.

## Backend (Go / gRPC)

- **Go 1.26** (`grpc/go.mod`). There is no `go.work`; the sibling libraries resolve
  through `replace` directives and must sit beside the repo.
- **Protobuf:** the Go stubs (`grpc/api/v1`) are gitignored. Run
  `cd grpc && buf generate api/proto` before building or testing.
- **Testing:** scope tests to the package you touch. The full `go test ./...` is heavy;
  CI runs it on self-hosted runners with a random `TIDE_ENVELOPE_KEK`.

## Frontend (Flutter)

- **State:** `flutter_riverpod`.
- **Design system:** `flutter/lib/core/theme/runink_theme.dart`. Read colours from
  `RuninkColors`, never a literal hex. The palette is the brand deck's: the
  light ramp (`#F4F1EA` canvas, `#2C180C` ink, `#AC3D00` accent) and the dark ramp
  (`#1E120A` background, `#F4F1EA` text, `#EE8F66` accent) differ token by token, and
  `onAccent` flips between them. Severity colour comes from the `severity*` ramp via `RuninkSeverity` and always
  needs the band's glyph or word beside it; chips use `chipWashed`/`chipInk` at
  `chipWashAlpha` = 0.15; `onAccent` is the ink on an accent fill. Figtree is the body
  font and JetBrains Mono, bundled, the machine-data font.
- **Accessibility:** custom interactive widgets and icon-only buttons need explicit
  `Semantics` and `Tooltip`; dynamic announcements such as error messages use
  `Semantics(liveRegion: true)`.
- **Formatting:** `dart format` (`flutter format` is gone).

The working rules are in `flutter/AGENTS.md`.
