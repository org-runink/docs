---
type: Troubleshooting
title: "Troubleshooting DevEx and the tidde CLI"
description: "CLI and DevEx page errors for tidde dev, tidde session, the agents and the console, each quoted from the code that emits it, with cause and fix."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/troubleshooting/"
---

# Troubleshooting DevEx and the tidde CLI

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Each entry quotes the message as the code emits it (`%s`, `%v` and `%d` are filled in at run time), then gives the cause and the fix.

## tidde dev

### mistralrs-server binary or model not found under %s — apps spawn their own if configured.

**Cause:** there is no shared inference binary or GGUF weights under the PULSE repo.

**Fix:** place the `mistralrs-server` binary and weights under `../pulse/grpc/agents`, or accept that there is no local model (`grpc/internal/devstack/devstack.go`).

### [face] backend build failed — see .dev/face-build.log, or the log is empty

**Cause:** `tidde dev` could not find or build the app. It resolves the repo from `--face-repo`, then `FACE_REPO`, then `face_repo` in `tidde.yaml`, then the `face/` sibling of the checkout; a wrong path fails before the compiler writes anything.

**Fix:** pass `--face-repo /path/to/face` or `export FACE_REPO=/path/to/face` (and the same for PULSE), then `tidde dev up face`.

### %s was not ready within %s (still running, pid %d — see %s) / %s exited before it was ready (%s)

**Cause:** a supervised child failed its readiness check.

**Fix:** read the log file the message names under `.dev/`, then run `tidde dev down` before retrying.

### TIDDE dev is NOT up: %d process(es) above died during bring-up. Fix those first; `tidde dev down` to clean up.

**Fix:** scroll up for the `❌` lines, fix those, and run `tidde dev down`.

### STALE BINARY: the rebuild did not land (%v).

**Cause:** the dev gateway source changed but the gateway that is running is the previous build. A rebuild drops the `:443` capability and sudo is not available non-interactively, so it is not done silently.

**Fix:** `tidde dev hosts` rebuilds it and re-grants the capability. On failure it reports `could not re-grant cap_net_bind_service to the new binary`.

## tidde session

### no inference endpoint found — start one (or pass --inference-url / TIDDE_SESSION_INFERENCE_URL); probed …

**Cause:** nothing answered `/v1/models` on the local candidates.

**Fix:** start the dev stack or a model, or pass `--inference-url`.

### inference endpoint %s not reachable: %v

**Fix:** check the URL you passed. The session expects an chat-completions-compatible endpoint.

### --repo must be owner/name, got %q / one of --issue or --prompt is required

**Fix:** pass `--repo org/name` and a goal.

### expected exactly one App installation, found %d — set TIDDE_GH_APP_INSTALLATION_ID

**Cause:** the session is using GitHub App credentials, and the App is installed in several places.

**Fix:** set `TIDDE_GH_APP_INSTALLATION_ID`, or sign in with `tidde auth login` and use your own token.

### declined: the human operator did not approve this command / declined: no confirmation channel available for this command

**Cause:** the approval gate. The second form means there is no terminal (for example under Actions), so every gated call is declined.

**Fix:** answer `y` at the prompt. For unattended runs, use `--verify build` or `--verify test` to admit build and test commands.

### blocked: command matches a disallowed pattern (%s)

**Cause:** the `run_shell` command screen. What it looks for is deliberately not published.

**Fix:** none; this is intended. The model sees the refusal and adapts.

### blocked by the conscience, rule %s: %s

**Cause:** the conscience rejected a `write_file` or `run_shell` call before the approval gate. It is never offered for approval.

**Fix:** none; this is intended. The rule and reason are in the message.

### path %q escapes the workspace / path %q is inside .git, which tools may not touch

**Cause:** the session's workspace confinement. This is intended.

### verification tier %q needs the sandbox, … — model-written tests are never run unsandboxed; …

**Cause:** `--verify test` needs the sandbox, and it is switched off (`TIDDE_SESSION_SANDBOX=off`) or cannot run on this machine.

**Fix:** use `--verify build`, drop the opt-out, or run on a machine where the sandbox works.

### unknown verification policy %q — use off, build, or test

**Fix:** correct `--verify`.

### turn %d: %d consecutive malformed replies, giving up

**Cause:** the model returned three unparseable replies in a row. That is usually the wrong tier or an overloaded plane.

**Fix:** check `--model` (default `coder`), then `tidde session resume <id>`.

### refusing to navigate to non-local host %q …

**Fix:** pass `--browser-allow-remote` if you really mean it.

### session %s: no console configured — report kept locally (set console_url in ~/.tidde.yaml, then `tidde session sync`)

**Cause:** `--console-url` has no default. **Fix:** set it and run `tidde session sync`.

### session %s: report not delivered (kept pending for `tidde session sync`): %v

When `%v` is `console 403: …` with the body `token does not carry the App's rights for org "…"`:

**Cause:** the console accepts reports only from tokens carrying the GitHub App's rights for its org.

**Fix:** sign in with `tidde auth login` through the same App, then run `tidde session sync`.

## tidde session serve

| Message | Fix |
| --- | --- |
| `no repositories allowed — pass --repo for each repo a queued instruction may touch` | pass `--repo` at least once; there is no wildcard |
| `no console URL — set --console-url, TIDDE_CONSOLE_URL, or console_url in ~/.tidde.yaml` | set the console URL |
| ``session commands require a personal GitHub App token (`tidde auth login`) for org %q — installation tokens are not accepted`` | run `tidde auth login`; CI tokens cannot queue or claim |
| `could not resolve the GitHub login for this token; refusing to queue or claim a command without a verified identity` | re-run `tidde auth login --force` |
| `this console does not know its GitHub org: …` | the console has no readable App installation and the GitHub organisation setting is unset; fix it on the console side |
| `queue is full — drain it before adding more` (HTTP 429) | let `serve` claim or finish the queued items first |

## Agents

### A review says it did not run, or the triage or self-heal comment says the model was unreachable

The reviewer ends every run with one outcome and, when it could not run, a plain reason, for example:

- `the review could not reach the model router`;
- `the model router never admitted the review (its coder queue stayed full)`;
- `the coder model answered, but not in the review format, so nothing could be read from it`.

Triage and self-heal post ``the local fleet model was unreachable at `<url>`: <error>``.

**Cause:** a runtime model failure. It is posted as a degraded notice so a broken plane cannot look like "nothing found".

**Fix:** check the inference plane and the model router. Then re-comment `@tidde_check` or wait for the next sweep (`rust/crates/agent-reviewer/src/outcome.rs`).

### reviewer: INFERENCE_URL not set — … (same shape for every agent)

**Cause:** the workflow did not set the endpoint. This is a configuration failure, and it is loud by design.

### The curator runs green every day but publishes nothing

**Cause:** the curator is dry unless told otherwise. A scheduled run publishes only when the Actions variable `CURATOR_CRON_DRY_RUN` is the literal `false`; with the variable unset the run defers to the console's agent controls, and with neither the built-in default is dry (`.github/workflows/tidde-curate.yml`).

**Fix:** set the variable to `false`, or turn the dry run off for the curator in the console.

### 🔒 Forger is DISARMED in the run summary

**Fix:** set the Actions variable `TIDDE_FORGE_ENABLED=true`, or arm the `forger` agent in the console's agent controls.

### A PR keeps its review:findings-open label

The label clears only on a clean review. Check for a pending draft from `fixer/*` or `tidde-resolve/*`, since the resolver does not re-attempt a PR with one. The resolver has no schedule: push to the PR to start a new review, or re-run the resolver by hand with the repository and PR number. See [Reviews](/tidde/user-guide/devex-reviews).

### A dispatched review never finishes; core/review stays pending

A pending status older than 90 minutes is started again by the hourly review sweep. Nobody needs to comment.

## Console

### PUT /api/agent-schedules/{name} returns nothing to change: send at least one of enabled, dryRun, schedule

**Fix:** include at least one of those fields. A `404` reading `no scheduled agent named …` means the name is not a scheduled agent.

### GET /api/audit/verify answers 503

There is no persisted chain to check: the audit log could not be attached.

### The session-admins list cannot be changed

`PUT /api/session-admins` refuses an empty list and one that removes the caller with nobody left. If it fails with `not changed: the audit record could not be made durable first: …`, the audit log is not writable.
