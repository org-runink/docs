---
type: Guide
title: "Project manifest (tidde-studio.yaml) & pipeline files"
description: "The forge.yaml project manifest (spec v1) and what TIDDE checks in RIVER pipeline files."
tags: [tidde, user, tidde-studio]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "TIDDE Studio"
x-runink-order: 50
resource: "https://docs.runink.org/tidde/docs/user-guide/forge/pipeline-syntax/"
---

# Project manifest (tidde-studio.yaml) & pipeline files

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The studio writes a project's layout into a manifest at the repository root. In the current code that file is named **`forge.yaml`** (`grpc/cmd/forgecheck/manifest.go`, `ManifestFile`); this guide's earlier name for it, `tidde-studio.yaml`, is not read by any workflow. Runink TIDDE only **reads** the manifest, to verify each component separately. This page gives the manifest spec exactly as TIDDE's validator enforces it, and describes the narrow check TIDDE applies to RIVER pipeline files.

## forge.yaml, spec v1

A studio project is **one repository with several lanes**. Each lane is a component folder. When a forged repository (web or pipeline) carries a `forge.yaml`, central verification ignores the repository's topic profile and verifies every lane in its own folder. See [Central verification](/tidde/user-guide/studio-deployment-guide).

```yaml
version: 1
project: social-ops                  # the repo name (informational)
lanes:
  - id: source-mapping               # ^[a-z0-9][a-z0-9-]{0,38}$, unique
    name: Source mapping             # free text, <= 80 characters
    kind: pipeline                   # pipeline | web
    path: pipelines/source-mapping   # relative + clean, unique, never nested
    components: [source.postgres]    # catalog ids: informational, ignored
```

### Fields

| Field | Rule |
| --- | --- |
| `version` | Must be the integer `1`. A missing version is refused with "no version (want version: 1)". A quoted `"1"` or a `1.5` is refused with "version … is not supported (want 1)" |
| `project` | Informational. Not checked |
| `lanes` | At least one lane, at most **50** |
| `lanes[].id` | Must match `^[a-z0-9][a-z0-9-]{0,38}$`, and must be unique. It becomes the status context `core/ci/<id>` |
| `lanes[].name` | Free text, at most 80 characters |
| `lanes[].kind` | `pipeline` or `web` |
| `lanes[].path` | A relative, clean folder inside the repo. Not empty, not absolute, no trailing `/`, no backslash, NUL or control character, no `..` segment, and unchanged by path cleaning (no `./`, `//` or trailing `.`). Paths must be unique, and no lane may sit inside another lane's folder. `"."` is allowed only when there is exactly one lane |
| `lanes[].components` | Catalog ids. Informational, ignored by the verifier |

**Unknown keys are ignored**, at the top level and per lane, so the studio can add fields before TIDDE learns about them. Anything else that is wrong makes the **whole** manifest invalid. Verification then posts `core/ci` = `failure` with the description `forge.yaml is invalid: <first reason>` and **no** per-lane status, because a half-read manifest could report on components the studio did not mean.

The file itself must be:

- a regular file. A symlink is refused as "forge.yaml is a symlink; it must be a regular file";
- no larger than 1 MiB;
- a single YAML document. A second document is refused as "more than one YAML document".

### A two-lane example

This manifest is valid under the rules above:

```yaml
version: 1
project: social-ops
lanes:
  - id: source-mapping
    name: Source mapping
    kind: pipeline
    path: pipelines/source-mapping
    components: [source.postgres]
  - id: dashboard
    name: Operations dashboard
    kind: web
    path: apps/dashboard
```

Checked with `forgecheck manifest -file forge.yaml`, it prints:

```text
lane source-mapping                           pipeline pipelines/source-mapping
lane dashboard                                web      apps/dashboard
forgecheck: forge.yaml is valid, 2 lane(s)
```

If neither folder exists yet, the manifest is still valid, and both lanes report "Nothing to verify yet". The studio declares a lane before its agent writes it.

### What each lane kind must contain

| Kind | Verified when the folder has… | Otherwise |
| --- | --- | --- |
| `pipeline` | `.dsl` / `.herd` files (TOML-parsed) and/or Go packages of a module, meaning its own `go.mod` or the repo's root `go.mod` above it (`go build`, `go vet`, `go test ./...`) | `Nothing to verify yet: no .dsl or .herd file and no Go package in <path>` |
| `web` | a `go.mod` in the folder (`go build`/`vet`/`test ./...`) and/or a `package.json` in the folder, or else in its `web/` subfolder (`npm ci`, `npm run build`, and `npm run lint` when the package declares a `lint` script) | `Nothing to verify yet: no go.mod or package.json in <path>` |

## Pipeline files (.dsl, .herd)

RIVER pipeline definitions are TOML files, `features/*.dsl` and `herd/*.herd`. TIDDE's check on them is **syntax only**:

- every `*.dsl` and `*.herd` file under the tree must parse as TOML 1.0;
- the check is syntax only: the meaning of the keys (`[metadata]`, `[dag]`, `[[dag.step]]`, `[golden]`) and `.contract` files are outside it;
- the scan never enters `.git`, `.github`, `node_modules`, `vendor`, `testdata`, or any directory whose name starts with `.` or `_`.

This documentation gives no pipeline grammar beyond "valid TOML", because TIDDE does not define one. A file that fails to parse is reported by file with its position:

```text
::error file=bad.dsl::not valid TOML: line 1, column 5: toml: array is incomplete
ok  ok.herd
forgecheck: 2 pipeline file(s), 1 invalid; 0 Go package(s)
::error::1 of 2 pipeline file(s) not valid TOML, first: bad.dsl
```

An empty pipeline (no `.dsl`/`.herd` file and no Go package) is a **failure** with the description `Nothing to verify yet: no .dsl or .herd file and no Go package`. It is deliberately not a skip: a skipped check concludes success in GitHub Actions, and the studio would show a pipeline with nothing in it as green.

See [Verification profiles](/tidde/user-guide/studio-builders-reference) for the exact commands.
