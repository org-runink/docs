---
type: Guide
title: "Verification profiles"
description: "The web and pipeline verification profiles, how a profile is chosen, and the forgecheck subcommands."
tags: [tidde, user, tidde-studio]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "TIDDE Studio"
x-runink-order: 50
resource: "https://docs.runink.org/tidde/docs/user-guide/forge/builders-reference/"
---

# Verification profiles

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Verification chooses one **profile** per target. It derives the profile from the repository's own topics, never from the request (`.github/workflows/tidde-verify.yml`).

| Profile | Chosen when |
| --- | --- |
| `pipeline` | a forged repository with topic `forge-pipeline` |
| `web` | a forged repository with topic `forge-web`, **or with no kind topic at all** |

There is no longer a profile for the FORGE repository itself: it folded into TIDDE and its code is verified by TIDDE's own CI.

When a `web` or `pipeline` repository carries `forge.yaml` at its root, its profile is skipped and each lane is verified by its own kind. See [Project manifest](/tidde/user-guide/studio-pipeline-syntax). A symlinked `forge.yaml` counts as present, so `forgecheck` refuses it as invalid and the profile does not quietly run instead.

Go 1.26 comes from `actions/setup-go` with caching off. Node is whatever is on the runner's `PATH`, else the runner's bundled Node at `$HOME/externals/node24/bin`. A missing toolchain is an `error`, never a green build. The job's timeout is 45 minutes.

## web

At the repository root, then in `web/`:

```sh
go build ./...
go vet ./...
go test ./...

cd web
npm ci
npm run build
npm run lint     # only when package.json declares a lint script
```

A forged web app is expected to have its Go backend module at the root (`go.mod`) and its frontend in `web/` (`web/package.json`). A missing one is a `failure`.

## pipeline

Verification runs TIDDE's own checker, `forgecheck`, over the target, then `go build ./...`, `go vet ./...` and `go test ./...` when it counted Go packages.

`forgecheck` TOML-parses every `.dsl`/`.herd` file and counts the Go packages of the root module. Exit code `1` (bad TOML, or nothing to verify) maps to `failure`. Exit code `2` (it could not run) maps to `error`.

## forgecheck reference

`forgecheck` is TIDDE-owned (`grpc/cmd/forgecheck`), so no forged repository carries a copy. It has a default mode and three sub-modes for `forge.yaml`.

| Invocation | Flags | Does | Exit |
| --- | --- | --- | --- |
| `forgecheck` | `-root` (default `.`), `-github-output` | TOML-parses every `.dsl`/`.herd` under the root and counts Go packages when the root has `go.mod`. Writes `toml=`, `gopkgs=`, `reason=` | `0` verified · `1` checks failed · `2` could not run |
| `forgecheck manifest` | `-file` (default `forge.yaml`), `-github-output` | Validates the manifest. Writes `present=`, `valid=`, `reason=`, `lanes=` (JSON), `ids=` (JSON), `has_web=` | `0` absent or valid · `1` invalid · `2` could not read |
| `forgecheck lanes` | `-root` (default `.`), `-lanes` (the JSON from `manifest`), `-results` | Verifies each lane in its folder by kind. Rewrites the results file after every lane, so a cut-off run keeps what finished | `0` every lane passed or had nothing to verify · `1` a lane failed or errored · `2` could not run |
| `forgecheck aggregate` | `-lanes`, `-results`, `-github-output` | Turns the results into `core/ci/<id>` statuses plus the aggregate `core/ci`. Writes `state=`, `description=`, `statuses=`. A missing results file means no lane finished, so every lane is an error | `0`, or `2` for bad arguments |

`-lanes` is re-validated on every use. The lanes are never trusted just because they were valid once, and they are never re-read from a file that a lane's tests could have rewritten.
