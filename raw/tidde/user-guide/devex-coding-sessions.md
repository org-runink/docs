---
type: Guide
title: "Coding sessions"
description: "tidde session is TIDDE's own coding agent: it clones a repository, drives the platform's coder model through a small tool set, and lands the result as a branch plus a draft pull request."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/coding-sessions/"
---

# Coding sessions

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

`tidde session` is **Runink TIDDE's own agentic coding agent**. It clones a repository the org's GitHub App can reach, drives the platform's sovereign coder model turn by turn through a small tool set, and lands the result as a branch plus a draft pull request.

It is a background worker, not an interactive assistant. The defaults (`--timeout 2h`, `--turn-timeout 15m`, `--max-turns 40`) are sized for a CPU coder tier; the help text puts 40 turns at roughly an hour (`grpc/internal/cli/session.go`).

> **Note:** There is no REST call that starts a session, and no `tidde session stop`. Sessions start from the CLI (or from a workflow that runs the CLI). The console receives **reports** about them and can **queue instructions** for your own machine, as described below.

## Commands

| Command | Purpose |
| --- | --- |
| `tidde session start` | Start a new session. Needs `--repo owner/name` and one of `--prompt` or `--issue` |
| `tidde session resume <id>` | Resume a persisted session with a new instruction |
| `tidde session list` | List persisted sessions |
| `tidde session serve` | Run instructions queued for you in the console, on this machine |
| `tidde session sync` | Re-send reports that could not be delivered |

### Flags for start and resume

| Flag | Default | Meaning |
| --- | --- | --- |
| `--repo` | required | `owner/name` of the repo to work in |
| `--prompt` / `--issue` | none | the goal; with both, the prompt is placed before the issue |
| `--base` | the default branch | branch to start from and target the draft PR at. An open PR's head branch lands the fix on that PR |
| `--branch` | `tidde-session/<id>` | branch name |
| `--ready` | `false` | open the pull request ready for review instead of as a draft. The reviewer runs on it and a person merges it; the session never merges |
| `--model` | `coder` | inference model tier |
| `--inference-url` | auto-discovered | chat-completions-compatible endpoint (or `TIDDE_SESSION_INFERENCE_URL`) |
| `--max-turns` | `40` | hard cap on model turns before ending as partial |
| `--timeout` | `2h0m0s` | wall-clock cap on the whole run |
| `--turn-timeout` | `15m0s` | cap on a single generation; a runaway turn ends the run as partial |
| `--shell-timeout` | `2m0s` | per-command timeout for `run_shell` |
| `--verify` | `off` | self-verification tier: `off`, `build` or `test` (or `TIDDE_SESSION_VERIFY`) |
| `--dry-run` | `false` | run the full loop but never push or open a PR; print the diff |
| `--interactive` | `false` | drop into a REPL after the instruction completes (`/exit` to stop) |
| `--think` | `false` | let the model emit its `<think>` trace (suppressed with `/no_think` by default) |
| `--browser` | `false` | enable the `browser_*` tools (needs Chrome/Chromium) |
| `--browser-allow-remote`, `--browser-exec`, `--browser-timeout`, `--headed` |  | browser options; navigation is limited to localhost unless `--browser-allow-remote` |
| `--no-browser` | `false` | print the GitHub sign-in code and URL instead of opening a browser |

When `--inference-url` is empty the CLI probes, in order, `http://127.0.0.1:35536`, `http://127.0.0.1:8081` and `http://127.0.0.1:8080` for `/v1/models`, and logs which one answered. `--model` names a tier, which only resolves through the model router; pointed straight at an engine, the run falls back to that engine's own model and logs it.

## The tool loop

Each turn the model returns one action, parsed as TOON with JSON fallbacks. There is **no native tool or function calling** on this inference plane. After three malformed replies in a row the run fails with `consecutive malformed replies, giving up`.

| Tool | What it does | Gated? |
| --- | --- | --- |
| `read_file` | read a file in the workspace | no |
| `list_dir` | list a directory | no |
| `write_file` | write a file | no |
| `git_diff` | show the working diff | no |
| `run_shell` | run a shell command | **yes**: human `y/N` on every call |
| `file_issue` | file a GitHub issue for something it found | **yes** |
| `browser_navigate`, `browser_click`, `browser_type`, `browser_read`, `browser_screenshot`, `browser_console` | drive a browser, only with `--browser` | **yes** |
| `done` | finish the run | lands only after `done` |

### Workspace confinement

The session refuses any path that escapes the workspace, is inside `.git`, or resolves through a symlink to outside the workspace or into `.git`. `run_shell` also screens commands as defence in depth. What that screen looks for is deliberately not published: a published list tells a reader exactly what it does not catch. The approval gate is the primary control.

### The conscience

Before the approval gate, every `write_file` and `run_shell` call is checked against TIDDE's conscience rules. A call the conscience blocks is never offered to a person and never runs, whatever the answer would have been; the model sees `blocked by the conscience, rule <id>: <reason>`. A warning is logged and the call goes on to the usual gate (`grpc/internal/session/conscience.go`).

### The approval gate

Every `run_shell`, `browser_*` and `file_issue` call prints the exact action and waits for `approve? [y/N]`. It fails closed: no terminal, EOF or anything but an explicit `y` declines, and the model sees `declined: the human operator did not approve this command` as an observation. In `--interactive` mode you are asked once more before landing: `commit, push, and open a PR? [y/N]`.

### Verify tiers

`--verify` lets the agent check its own work **without** a human `y`, for unattended runs such as the resolver and the forger.

- `off` (default): every command goes to the approval gate.
- `build`: a fixed set of Go build, vet, list and mod commands, `gofmt -l` and `flutter analyze` runs unattended. It compiles but does not run workspace code.
- `test`: adds `go test` and `flutter test`, which do run workspace code, so they run **only inside a sandbox** (`TIDDE_SESSION_SANDBOX=auto|bwrap|off`).

Anything off the allowlist is still gated (`grpc/internal/session/verify.go`).

## Persistence and resume

Sessions live under `~/.core/sessions/<id>/` (directories `0700`, files `0600`):

- `transcript.jsonl` is the full message history, replayed verbatim on resume, so it holds every prompt and completion.
- `session.json` holds the metadata: id, repo, branch, issue, status, PR URL, turns, timestamps.
- `report.json` holds the run report.

Statuses are `running`, `done` (the model called `done`), `partial` (hit max-turns or a timeout with uncommitted work preserved) and `failed` (`grpc/internal/session/store.go`).

## Reporting to the console

At the end of every session, including declined, dry-run and failed ones, the CLI POSTs a report to **`/api/session-runs`** on the configured console (`--console-url`, `TIDDE_CONSOLE_URL` or `console_url`). The bearer is the session's own GitHub credential. The console accepts it only if the token carries the GitHub App's rights for the console's org.

If no console is configured, the report stays local and the CLI says so. If delivery fails, the report is kept pending and `tidde session sync` re-sends it. The console lists these runs on Agent runs › Runs.

## Remote-control queue (tidde session serve)

The console can queue an instruction **for your own machine**. The laptop pulls; the console never dials a workstation.

| Endpoint | Who calls it | What it does |
| --- | --- | --- |
| `POST /api/session-commands` | CLI, bearer token | enqueue an instruction for yourself |
| `GET /api/session-commands?wait=25s` | `tidde session serve` | long-poll: claim your next instruction |
| `POST /api/session-commands/{id}/result` | `tidde session serve` | post the outcome |
| `GET /api/session-queue` | browser, session cookie | view your queue |
| `POST /api/session-queue` | browser, session cookie | enqueue from the console |

The rules:

- Only a **user-to-server** token (`tidde auth login`) with a verified GitHub login is accepted. Installation tokens are refused.
- The target is set by the server from the verified login. There is no field in which to name someone else's machine.
- Every enqueue, claim, result and refusal is audited with the verified actor.

`tidde session serve` itself is deliberately narrow (`grpc/internal/cli/sessionserve.go`):

- `--repo` (repeatable) is required. There is no default and no wildcard. `--owner` qualifies bare repo names.
- It works in a throwaway clone, never your working checkout.
- `run_shell` and `browser_*` are always denied, because nobody is at that terminal. Denied calls are reported back, so a turn that could not run the tests does not read as clean. To let a session execute anything, resume it locally with `tidde session resume <id>`.
- It lands a commit and a draft PR only with `--allow-land`.
- Defaults: `--max-turns 12`, `--timeout 45m`, `--turn-timeout 12m`, `--poll-wait 25s`. It keeps a local audit trail (`--audit-file`, default under `~/.core/`).
- `--once` runs a single queued instruction and exits.

## Where sessions run unattended

- The resolver runs `tidde session start --base <PR head>` (see [Reviews](/tidde/user-guide/devex-reviews)).
- The forger (the Build agent, workflow `tidde-forge-run.yml`) runs a session against the oldest open `forge` brief. It is disarmed until the Actions variable `TIDDE_FORGE_ENABLED=true` is set or the console's agent controls arm the `forger` agent.
