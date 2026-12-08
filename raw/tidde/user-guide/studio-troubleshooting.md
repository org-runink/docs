---
type: Troubleshooting
title: "Troubleshooting TIDDE Studio"
description: "Capability notices and core/ci descriptions, quoted as the console and TIDDE show them, with cause and fix."
tags: [tidde, user, tidde-studio]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "TIDDE Studio"
x-runink-order: 50
resource: "https://docs.runink.org/tidde/docs/user-guide/forge/troubleshooting/"
---

# Troubleshooting TIDDE Studio

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Every message below is quoted as the studio and TIDDE show it.

## A notice above the Studio canvas

The studio runs inside the TIDDE console, so the Studio is always there; there is no "studio is not running" state. What can be missing is a capability. The page reads `GET /api/forge-studio` and shows one notice per missing capability, with the console's own sentence and a **Check again**. The canvas stays usable for everything else (`grpc/operators/tidde/internal/console/forge_studio_status.go`).

| Notice | Cause | Fix |
| --- | --- | --- |
| "FORGE will not write to GitHub — … does not name you" | the studio owner setting is not set on this console, or it does not name you. The sentence names the setting that decided | Set `FORGE_OWNER_EMAIL` in the console's secret to the comma-separated emails (or `@domains`) allowed to create and change apps, and roll the console. With it unset, only the platform admin (`TIDDE_PLATFORM_ADMIN`) may write; with both unset, nobody. This is deliberately different from the other admin lists |
| "FORGE cannot create repositories — this console has no GitHub App credentials" | The console's GitHub App is not configured | Ask your installer to configure the console's GitHub App |
| "FORGE cannot plan changes — the model router is not answering" | `INFERENCE_REMOTE_URL` is unset, or the model router it names does not answer `GET /v1/models` | Check the model router (Clusters, serving tiers shows the same endpoint probe) |

The same refusals come back from the RPCs themselves: a GitHub write without the owner list answers `PermissionDenied` with a sentence naming the setting, and on a console with no sign-in configured every studio call is refused, because the studio acts as a named person.

## The chat history shows as unreadable

The chat history comes from the studio's chat service in the console itself. An unreadable list shows the reason and a retry. Outside a browser, the console's gRPC-web channel cannot be built at all, so the list and the Studio are only available in the web console.

## core/ci descriptions

### "Nothing to verify yet…"

| Description | Cause | Fix |
| --- | --- | --- |
| `Nothing to verify yet: no .dsl or .herd file and no Go package` | A `pipeline` repository with no pipeline files and no Go package | Write the pipeline. This is a deliberate **failure**, not a skip |
| `Nothing to verify yet: <path> does not exist` (per lane) | The lane is declared in `forge.yaml` but its folder is not written yet | Expected for a new lane |
| `Nothing to verify yet: no .dsl or .herd file and no Go package in <path>` | An empty `pipeline` lane | Add `.dsl`/`.herd` files or Go code |
| `Nothing to verify yet: no go.mod or package.json in <path>` | An empty `web` lane | Add a `go.mod` or a `package.json` (in the folder or its `web/`) |
| `Nothing to verify yet: no component has code yet` (aggregate) | Every lane is empty | As above |

### forge.yaml is invalid

`core/ci` = `failure`, with **no** per-lane status. The description is `forge.yaml is invalid: <first reason>`. Reasons:

- `the file is empty` · `not valid YAML: …` · `more than one YAML document`
- `no version (want version: 1)` · `version … is not supported (want 1)`
- `no lanes` · `N lanes, more than the 50 TIDDE verifies`
- `lane N: id "…" must match ^[a-z0-9][a-z0-9-]{0,38}$` · `lane N: id "…" repeats lane M`
- `lane <id>: kind "…" is not pipeline or web` · `lane <id>: name is longer than 80 characters`
- `lane <id>: path "…" is empty | is absolute | has a trailing / | contains a backslash or NUL | contains a control character | leaves the repository (..) | is not clean (no ./, // or trailing .)`
- `lane <id>: path "." is allowed only when there is exactly one lane` · `lane <id>: path "…" repeats lane M` · `lane <id>: path "…" is inside lane <id> ("…")`
- `forge.yaml is a symlink; it must be a regular file` · `forge.yaml is not a regular file` · `forge.yaml is larger than 1 MiB`

### Failures (the checks ran and said no)

| Description | Where |
| --- | --- |
| `N of M pipeline file(s) not valid TOML, first: <file>` | `pipeline` profile or lane |
| `go build / vet / test failed (or no go.mod at the root)` | `web` profile |
| `npm ci failed in web/ (or no web/package.json)` | `web` profile |
| `npm run build / lint failed in web/` | `web` profile |
| `go build / vet / test failed` · `pipeline files failed the TOML check` | `pipeline` profile |
| `go <build\|vet\|test> failed in <path>` · `npm … failed in <path>` · `<path>/package.json is not valid JSON` · `<path> is not a folder` · `<path> points outside the repository` | a `forge.yaml` lane |
| `N/M components failed — <id>: <why>` | the aggregate |

Open the `target_url` (the verification run) for the log. The run's step summary has a per-component table.

### Errors (the checks could not run)

| Description | Cause |
| --- | --- |
| `TIDDE refused or could not read the target (public, not forged, or unreadable) — see the run` | The target is public, is not tagged `forged`, or could not be read |
| `could not check out the commit` | Checkout failed |
| `Go 1.26 is not in the runner toolcache` | Runner image problem |
| `no Node/npm on the runner — the frontend could not be verified` (or `… the web components could not be verified`) | No Node on PATH and none at `$HOME/externals/node24/bin` |
| `could not check out TIDDE's forgecheck` · `could not build forgecheck` | Token scope or checkout failure |
| `forgecheck could not read forge.yaml` · `forgecheck could not read the checkout` | `forgecheck` exited 2 |
| `verification did not complete (<step>: <outcome>) — cancelled or timed out` | Cancelled or timed-out run (45-minute job timeout) |
| `verification did not complete — cancelled or timed out` (per lane) | The lane never recorded a result |
| `N/M components could not be verified — <id>: <why>` | The aggregate over lane errors |
| `could not aggregate the component results (agg: <outcome>)` | The aggregate step did not succeed |

## core/ci stays at "queued for TIDDE verification"

The sweep claimed the commit and dispatched it, but no run picked it up, or the run died. Nothing to do: a `pending` status older than 90 minutes is re-dispatched by the next sweep, which runs hourly. If the sweep itself fails with `N dispatch(es) to … failed — see the warnings`, starting the verification failed, and the stale rule retries it.

Commits that are **never** dispatched: anything in a public repository, fork PRs, archived or disabled repositories, and a repository with no default-branch head yet (an empty repo).

## A brief sits in the queue and nothing builds it

The forger is **disarmed by default**. Its step summary says "Forger is DISARMED" and names who decided (`env`, `console` or `default`). Arm it with the `TIDDE_FORGE_ENABLED` Actions variable or the console's agent control. Outcomes on the issue:

- `forge:done` and "Forger opened a draft PR: …"
- `forge:failed` and "Forger produced nothing for this brief — …", where the reason is one of: *the session never started (the sibling clone or the `core` CLI build failed before it)*, *the session finished but produced no pull request (no changes, or it ran out of turns)*, or *the session exited N*. A failed issue is not retried. Re-add the `forge` label to requeue it.
